import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export type SafeUser = {
  id: string;
  fullName: string;
  companyName: string;
  industry: string;
  email: string;
};

type AuthCtx = {
  user: SafeUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    fullName: string;
    companyName: string;
    industry: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  updateProfile: (patch: Partial<Omit<SafeUser, "id">>) => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);
const SESSION_KEY = "safesphere_user";
const USERS_COL = "users";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setLoading(false);
  }, []);

  function persist(u: SafeUser | null) {
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    else localStorage.removeItem(SESSION_KEY);
    setUser(u);
  }

  async function findByEmail(email: string) {
    const q = query(collection(db, USERS_COL), where("email", "==", email));
    const snap = await getDocs(q);
    return snap.docs[0] ?? null;
  }

  async function login(email: string, password: string) {
    const e = email.toLowerCase().trim();
    const found = await findByEmail(e);
    if (!found) throw new Error("No account found with that email");
    const data = found.data() as { password: string; fullName: string; companyName: string; industry: string; email: string };
    if (data.password !== password) throw new Error("Incorrect password");
    persist({
      id: found.id,
      fullName: data.fullName,
      companyName: data.companyName,
      industry: data.industry,
      email: data.email,
    });
  }

  async function register(data: {
    fullName: string;
    companyName: string;
    industry: string;
    email: string;
    password: string;
  }) {
    const email = data.email.toLowerCase().trim();
    const existing = await findByEmail(email);
    if (existing) throw new Error("An account with that email already exists");
    const ref = await addDoc(collection(db, USERS_COL), {
      fullName: data.fullName,
      companyName: data.companyName,
      industry: data.industry,
      email,
      password: data.password,
      createdAt: serverTimestamp(),
    });
    persist({
      id: ref.id,
      fullName: data.fullName,
      companyName: data.companyName,
      industry: data.industry,
      email,
    });
  }

  async function updateProfile(patch: Partial<Omit<SafeUser, "id">>) {
    if (!user) throw new Error("Not signed in");
    await updateDoc(doc(db, USERS_COL, user.id), patch);
    persist({ ...user, ...patch });
  }

  async function deleteAccount() {
    if (!user) throw new Error("Not signed in");
    await deleteDoc(doc(db, USERS_COL, user.id));
    persist(null);
  }

  function logout() {
    persist(null);
  }

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
