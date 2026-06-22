import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutGrid, Calendar, Shield, Users, Search, Bell, ChevronDown, Clock, Globe, Upload, FileText, LogOut, PanelLeftClose, PanelLeftOpen, Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useFilters, DATE_RANGES, type Industry, type DateRange } from "@/lib/filters";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/dashboard", label: "Overview", icon: LayoutGrid },
  { to: "/rota-risk", label: "Rota Risk", icon: Calendar },
  { to: "/compliance", label: "Compliance", icon: Shield },
  { to: "/workforce-intelligence", label: "Workforce Intelligence", icon: Users },
  { to: "/upload", label: "Upload Data", icon: Upload },
  { to: "/reports", label: "Reports", icon: FileText },
] as const;

function Pill({ children, tone }: { children: ReactNode; tone: "teal" | "blue" | "green" }) {
  const tones = {
    teal: "border-teal-200 text-teal-700 bg-teal-50",
    blue: "border-blue-200 text-blue-700 bg-blue-50",
    green: "border-green-200 text-green-700 bg-green-50",
  };
  return <span className={`px-3 py-1.5 rounded-full text-xs border whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

function FilterChip({ icon: Icon, label, options, onSelect }: { icon: any; label: string; options: string[]; onSelect: (v: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 max-w-[180px]">
          <Icon className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="truncate">{label}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[200px]">
        {options.map((o) => (
          <DropdownMenuItem key={o} onSelect={() => onSelect(o)}>{o}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const INDUSTRY_VALUES: Industry[] = ["Security", "Social Care", "Facilities Management"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { industry, setIndustry, site, setSite, dateRange, setDateRange, availableSites } = useFilters();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Sync industry from the logged-in user's stored sector (no UI filter for it).
  useEffect(() => {
    if (user) {
      const match = INDUSTRY_VALUES.find((i) => i === user.industry);
      if (match && match !== industry) setIndustry(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Loading…</div>;
  }

  const initials = user.fullName.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" />
      )}

      <aside
        className={`
          ${collapsed ? "lg:w-16" : "lg:w-64"}
          fixed lg:static inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-slate-200 bg-white flex flex-col transition-all duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
        `}
      >
        <div className={`h-[64px] sm:h-[72px] flex items-center border-b border-slate-200 ${collapsed ? "lg:justify-center lg:px-2 px-6 gap-2" : "px-6 gap-2"}`}>
          <span className="w-7 h-7 rounded-md bg-slate-900 text-white grid place-items-center text-xs font-bold shrink-0">S</span>
          <span className={`font-display text-2xl tracking-tight ${collapsed ? "lg:hidden" : ""}`}>SafeSphere</span>
          <button onClick={() => setMobileOpen(false)} className="ml-auto lg:hidden p-1 text-slate-500 hover:bg-slate-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-3 flex flex-col gap-1 overflow-y-auto">
          {nav.map((n) => {
            const Icon = n.icon;
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                title={collapsed ? n.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                } ${collapsed ? "lg:justify-center" : ""}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className={`mt-auto p-4 border-t border-slate-100 text-xs text-slate-500 ${collapsed ? "lg:hidden" : ""}`}>
          <div className="truncate text-slate-700">{user.companyName}</div>
          <div className="truncate">{user.industry}</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-[64px] sm:h-[72px] shrink-0 border-b border-slate-200 bg-white px-3 sm:px-6 flex items-center gap-2 sm:gap-3">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          {/* Desktop collapse */}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          {/* Filter chips — scroll horizontally if needed */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
            <FilterChip icon={Clock} label={dateRange} options={[...DATE_RANGES]} onSelect={(v) => setDateRange(v as DateRange)} />
            <FilterChip icon={Globe} label={site} options={availableSites} onSelect={setSite} />
          </div>

          <div className="flex-1" />

          {/* Trust pills — only on very wide screens */}
          <div className="hidden 2xl:flex items-center gap-2">
            <Pill tone="teal">UK GDPR aligned</Pill>
            <Pill tone="blue">Explainable AI</Pill>
            <Pill tone="green">Human review enabled</Pill>
          </div>

          <button className="hidden sm:inline-flex p-2 text-slate-600 hover:bg-slate-100 rounded-lg"><Search className="w-4 h-4" /></button>
          <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2 pr-1 py-1 rounded-lg hover:bg-slate-100">
                <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-medium">{initials}</span>
                <ChevronDown className="hidden sm:inline w-3.5 h-3.5 text-slate-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[220px]">
              <DropdownMenuLabel>
                <div className="text-sm text-slate-900">{user.fullName}</div>
                <div className="text-xs text-slate-500 font-normal">{user.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => { logout(); navigate({ to: "/login" }); }} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function StatCard({
  icon: Icon, iconTone = "slate", value, label, sub, subTone = "slate", valueTone = "slate", onClick,
}: {
  icon: any; iconTone?: "slate" | "red" | "teal" | "amber" | "blue";
  value: string | number; label: string; sub?: string;
  subTone?: "slate" | "red" | "teal" | "amber"; valueTone?: "slate" | "red" | "teal" | "amber";
  onClick?: () => void;
}) {
  const iconBg = {
    slate: "bg-slate-100 text-slate-700",
    red: "bg-red-50 text-red-600",
    teal: "bg-teal-50 text-teal-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  }[iconTone];
  const valueColor = {
    slate: "text-slate-900", red: "text-red-600", teal: "text-teal-600", amber: "text-amber-600",
  }[valueTone];
  const subColor = {
    slate: "text-slate-500", red: "text-red-600", teal: "text-teal-600", amber: "text-amber-600",
  }[subTone];
  return (
    <div
      onClick={onClick}
      className={`bg-white p-4 sm:p-6 rounded-xl border border-slate-200 ${onClick ? "cursor-pointer hover:border-slate-300 hover:shadow-sm transition" : ""}`}
    >
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className={`p-2 rounded-lg shrink-0 ${iconBg}`}><Icon className="w-4 h-4 sm:w-5 sm:h-5" /></div>
        <span className={`text-xl sm:text-2xl ${valueColor} truncate`}>{value}</span>
      </div>
      <h3 className="text-xs sm:text-sm text-slate-600 mb-1">{label}</h3>
      {sub && <span className={`text-xs ${subColor}`}>{sub}</span>}
    </div>
  );
}

export function Panel({ title, children, className = "", action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <div className={`bg-white p-4 sm:p-6 rounded-xl border border-slate-200 ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
          <h3 className="text-base sm:text-lg text-slate-900 truncate">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-slate-900 mb-6 sm:mb-8 tracking-tight">{children}</h1>;
}
