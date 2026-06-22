import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  Shield, Activity, Users, Gauge, LineChart, Brain, Database,
  CheckCircle2, ChevronRight, Mail, Phone, MapPin, Menu, X, ArrowRight, Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SafeSphere AI — Predictive Safety & Workforce Intelligence" },
      { name: "description", content: "Predictive safety intelligence for security, social care and facilities organisations. Detect operational risks before incidents occur." },
      { property: "og:title", content: "SafeSphere AI — Predictive Safety & Workforce Intelligence" },
      { property: "og:description", content: "Predictive safety intelligence platform for security, care and facilities." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Landing,
});

const NAV = [
  { label: "About", href: "#about" },
  { label: "Process", href: "#process" },
  { label: "Platform", href: "#platform" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[oklch(0.975_0.012_85)] text-[oklch(0.18_0.03_250)] selection:bg-[oklch(0.18_0.03_250)] selection:text-[oklch(0.975_0.012_85)]">
      <Header open={open} setOpen={setOpen} />
      <main>
        <Hero />
        <About />
        <Process />
        <Platform />
        <Pricing />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function Header({ open, setOpen }: { open: boolean; setOpen: (b: boolean) => void }) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[oklch(0.975_0.012_85/0.78)] border-b border-ink/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2 text-ink">
          <span className="w-7 h-7 rounded-md bg-ink text-ivory grid place-items-center text-xs font-bold">S</span>
          <span className="font-display text-2xl tracking-tight">SafeSphere</span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-sm text-ink-soft">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="hover:text-ink transition-colors">{n.label}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <Link to="/login" className="text-sm text-ink-soft hover:text-ink px-3 py-2">Sign in</Link>
          <Link to="/register" className="inline-flex items-center gap-1.5 text-sm bg-ink text-ivory px-4 py-2 rounded-full hover:bg-ink-soft transition-colors">
            Get started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <button onClick={() => setOpen(!open)} className="md:hidden text-ink p-2">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-ink/10 bg-ivory px-6 py-4 space-y-3 text-sm">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block text-ink-soft">{n.label}</a>
          ))}
          <Link to="/login" className="block text-ink-soft">Sign in</Link>
          <Link to="/register" className="inline-block bg-ink text-ivory px-4 py-2 rounded-full">Get started</Link>
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-ink opacity-[0.35]" />
      <div className="absolute inset-0 bg-aurora" />
      <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-brand/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink/5 border border-ink/10 text-xs text-ink-soft mb-6 sm:mb-7">
            <Sparkles className="w-3.5 h-3.5 text-brand-deep" />
            Predictive workforce safety, built for the UK
          </span>
          <h1 className="font-display text-[2.5rem] sm:text-[3.5rem] md:text-[4.5rem] lg:text-[5rem] leading-[0.95] tracking-tight mb-5 sm:mb-6 text-ink">
            See risk before<br />
            <span className="italic text-brand-deep">it becomes</span> incident.
          </h1>
          <p className="text-base sm:text-lg text-ink-soft max-w-xl mb-7 sm:mb-9 leading-relaxed">
            SafeSphere AI turns workforce, rota and incident data into early warning signals — so security, care and facilities teams act hours before something goes wrong.
          </p>

          <div className="flex flex-wrap gap-3 mb-10">
            <a href="#contact" className="inline-flex items-center gap-2 bg-ink text-ivory px-6 py-3.5 rounded-full hover:bg-ink-soft transition-colors text-sm font-medium">
              Request a demo <ArrowRight className="w-4 h-4" />
            </a>
            <Link to="/dashboard" className="inline-flex items-center gap-2 bg-transparent border border-ink/20 text-ink px-6 py-3.5 rounded-full hover:bg-ink/5 transition-colors text-sm font-medium">
              Explore the platform
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-ink-soft">
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-deep" /> UK GDPR aligned</div>
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-deep" /> Explainable AI</div>
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-deep" /> Human-in-the-loop</div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-brand/20 via-transparent to-accent-warm/20 rounded-3xl blur-2xl" />
          <div className="relative rounded-2xl overflow-hidden shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)] border border-ink/10 bg-ink">
            <HeroDashboardMock />
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroDashboardMock() {
  return (
    <div className="p-6 aspect-[4/3] relative bg-gradient-to-br from-[oklch(0.18_0.03_250)] via-[oklch(0.22_0.04_245)] to-[oklch(0.16_0.03_255)]">
      <div className="flex items-center gap-2 mb-5">
        <span className="w-2.5 h-2.5 rounded-full bg-[oklch(0.7_0.18_25)]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[oklch(0.8_0.16_85)]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[oklch(0.75_0.16_160)]" />
        <span className="ml-2 text-[11px] text-ivory/50 tracking-wide">safesphere.ai / overview</span>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { l: "Risk Score", v: "67", t: "text-[oklch(0.78_0.15_25)]" },
          { l: "Compliance", v: "84%", t: "text-[oklch(0.78_0.15_160)]" },
          { l: "Fatigue", v: "58", t: "text-[oklch(0.82_0.14_85)]" },
        ].map((c) => (
          <div key={c.l} className="bg-white/[0.04] border border-white/10 rounded-lg p-3 backdrop-blur">
            <div className="text-[10px] text-ivory/50 uppercase tracking-widest mb-1">{c.l}</div>
            <div className={`text-2xl font-display ${c.t}`}>{c.v}</div>
          </div>
        ))}
      </div>
      <div className="bg-white/[0.04] border border-white/10 rounded-lg p-3 h-32 relative overflow-hidden backdrop-blur">
        <div className="text-[10px] text-ivory/50 uppercase tracking-widest mb-2">Incident Probability — last 14 days</div>
        <svg viewBox="0 0 300 80" className="w-full h-20">
          <defs>
            <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="oklch(0.78 0.15 25)" stopOpacity="0.5" />
              <stop offset="1" stopColor="oklch(0.78 0.15 25)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,60 L40,52 L80,46 L120,38 L160,28 L200,22 L240,30 L280,18 L300,16 L300,80 L0,80 Z" fill="url(#g1)" />
          <polyline fill="none" stroke="oklch(0.78 0.15 25)" strokeWidth="2" points="0,60 40,52 80,46 120,38 160,28 200,22 240,30 280,18" />
          <polyline fill="none" stroke="oklch(0.78 0.15 160)" strokeWidth="2" strokeDasharray="3 3" points="0,70 40,66 80,60 120,58 160,52 200,48 240,46 280,42" />
        </svg>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {Array.from({ length: 28 }).map((_, i) => {
          const v = (i * 37) % 100;
          const c = v > 75 ? "bg-[oklch(0.65_0.18_25)]" : v > 50 ? "bg-[oklch(0.78_0.15_85)]" : "bg-[oklch(0.65_0.14_160)]";
          return <div key={i} className={`h-4 rounded-sm ${c} opacity-80`} />;
        })}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-brand-deep mb-4">
      <span className="w-6 h-px bg-brand-deep" />
      {children}
    </div>
  );
}

function About() {
  const tags = [
    "Predictive Safety", "Risk Pattern Detection", "Behaviour Analytics",
    "Compliance Monitoring", "Operational Insights", "Decision Support",
  ];
  return (
    <section id="about" className="relative bg-ink text-ivory overflow-hidden">
      <div className="absolute inset-0 bg-grid-ink opacity-10" />
      <div className="absolute top-1/2 -left-32 w-[400px] h-[400px] rounded-full bg-brand/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-6 py-28 grid md:grid-cols-2 gap-16">
        <div>
          <SectionLabel>About</SectionLabel>
          <h2 className="font-display text-5xl md:text-6xl mb-7 leading-[1.02]">
            A safety layer for the<br />
            <span className="italic text-ivory/70">people doing the work.</span>
          </h2>
          <p className="mb-5 text-ivory/75 leading-relaxed">
            SafeSphere AI is a predictive safety and workforce intelligence platform designed to help organisations detect operational risks early and improve workforce decision-making.
          </p>
          <p className="mb-5 text-ivory/75 leading-relaxed">
            The platform analyses workforce behaviour, incident history and staffing patterns using advanced analytics to identify hidden risk indicators before safety incidents occur.
          </p>
          <p className="mb-8 text-ivory/75 leading-relaxed">
            By transforming operational data into predictive insights, SafeSphere AI helps strengthen workplace safety, maintain compliance readiness and improve operational efficiency across security, care and facilities sectors.
          </p>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="px-3 py-1.5 rounded-full text-xs bg-white/5 border border-white/10 text-ivory/80">{t}</span>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="bg-ivory text-ink rounded-2xl p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/10 rounded-full blur-2xl" />
            <SectionLabel>Founder</SectionLabel>
            <h3 className="font-display text-3xl mb-2">Maryam Ayub</h3>
            <div className="text-sm text-ink-soft mb-6">Founder & CEO</div>
            <div className="h-px w-full bg-ink/10 mb-6" />
            <p className="mb-4 text-ink-soft leading-relaxed">
              SafeSphere AI was founded with the vision of improving organisational safety through intelligent data analysis and predictive risk management technology.
            </p>
            <p className="mb-4 text-ink-soft leading-relaxed">
              The platform focuses on helping organisations in safety-critical sectors identify operational risks earlier and build safer working environments.
            </p>
            <p className="text-ink-soft leading-relaxed">
              By combining artificial intelligence with operational safety intelligence, SafeSphere AI delivers smarter and more proactive workforce risk management.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { n: "01", icon: Database, t: "Operational Data Collection", d: "Securely collects incident reports, workforce schedules, staffing patterns and environmental signals from your organisational systems." },
    { n: "02", icon: Brain, t: "AI Risk Pattern Analysis", d: "Machine learning models analyse behavioural trends, historical incidents and workforce activity to surface hidden risk patterns." },
    { n: "03", icon: Gauge, t: "Predictive Risk Modelling", d: "Generates predictive risk scores by modelling fatigue, staffing density and operational pressure across shifts and locations." },
    { n: "04", icon: Activity, t: "Real-Time Safety Intelligence", d: "Managers receive live dashboards, alerts and recommendations to prevent incidents and improve compliance readiness." },
  ];
  return (
    <section id="process" className="bg-ivory-deep border-y border-ink/10">
      <div className="max-w-7xl mx-auto px-6 py-28">
        <div className="max-w-3xl mb-16">
          <SectionLabel>Process</SectionLabel>
          <h2 className="font-display text-5xl md:text-6xl mb-5 leading-[1.02]">How it works.</h2>
          <p className="text-ink-soft text-lg leading-relaxed">
            SafeSphere AI transforms workforce data and incident records into predictive safety intelligence — detecting risk signals early so organisations can act before incidents occur.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.n} className="group bg-ivory rounded-2xl border border-ink/10 p-8 hover:border-ink/30 hover:-translate-y-0.5 transition-all">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 rounded-xl bg-ink text-ivory group-hover:bg-brand-deep transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-3xl text-ink/20">{s.n}</span>
                </div>
                <h3 className="text-xl font-semibold mb-2 tracking-tight">{s.t}</h3>
                <p className="text-sm text-ink-soft leading-relaxed">{s.d}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Platform() {
  const features = [
    { icon: Brain, t: "Predictive Risk Intelligence", s: "AI analyses workforce behaviour, shift structure and historical incidents to identify emerging risks before they escalate." },
    { icon: Activity, t: "Workforce Fatigue Detection", s: "Monitors complex shift patterns and overtime exposure to flag fatigue risks that may affect performance and safety." },
    { icon: Users, t: "Rota Risk Mapping", s: "AI-powered rota analysis surfaces staffing gaps, high-risk deployments and operational pressure points." },
    { icon: Shield, t: "Compliance Intelligence", s: "Converts operational data into regulatory compliance insights aligned with UK safety and workforce standards." },
    { icon: LineChart, t: "Behaviour Pattern Analysis", s: "ML models identify behavioural anomalies across teams that may signal operational stress or emerging safety risks." },
    { icon: Gauge, t: "Operational Dashboards", s: "Real-time insights into risk indicators, workforce performance and operational safety from a single platform." },
  ];
  return (
    <section id="platform" className="bg-ivory">
      <div className="max-w-7xl mx-auto px-6 py-28">
        <div className="max-w-3xl mb-16">
          <SectionLabel>Platform</SectionLabel>
          <h2 className="font-display text-5xl md:text-6xl mb-5 leading-[1.02]">
            Everything you need,<br /><span className="italic text-brand-deep">in one place.</span>
          </h2>
          <p className="text-ink-soft text-lg leading-relaxed">
            A predictive safety and workforce intelligence platform that helps organisations detect operational risks early, improve compliance visibility and optimise workforce performance.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-ink/10 rounded-2xl overflow-hidden border border-ink/10">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.t} className="group bg-ivory p-8 hover:bg-ivory-deep transition-colors flex flex-col">
                <div className="p-2.5 rounded-lg bg-ink/5 text-ink w-fit mb-5 group-hover:bg-ink group-hover:text-ivory transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold mb-2 tracking-tight">{f.t}</h3>
                <p className="text-sm text-ink-soft mb-5 leading-relaxed flex-1">{f.s}</p>
                <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:gap-2 transition-all">
                  Learn more <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      name: "Starter", price: "£99", per: "per organisation / month", popular: false,
      desc: "For teams getting started with safety monitoring.",
      features: ["Incident Data Monitoring", "Workforce Safety Dashboard", "Basic Risk Indicators", "Compliance Monitoring", "Email Support"],
      cta: "Get Started",
    },
    {
      name: "Professional", price: "£249", per: "per organisation / month", popular: true,
      desc: "For growing organisations that need predictive insight.",
      features: ["Predictive Risk Intelligence", "Rota Risk Density Mapping", "AI Compliance Dashboard", "Workforce Behaviour Insights", "Priority Support"],
      cta: "Start Plan",
    },
    {
      name: "Enterprise", price: "Custom", per: "for large organisations", popular: false,
      desc: "For multi-site operators with regulatory complexity.",
      features: ["Full Predictive Safety Platform", "Fatigue Risk Modelling", "SIA & CQC Compliance Indexing", "Advanced Analytics Dashboard", "Dedicated Success Manager"],
      cta: "Contact Sales",
    },
  ];
  return (
    <section id="pricing" className="bg-ivory-deep border-y border-ink/10">
      <div className="max-w-7xl mx-auto px-6 py-28">
        <div className="max-w-3xl mb-16 text-center mx-auto">
          <SectionLabel>Pricing</SectionLabel>
          <h2 className="font-display text-5xl md:text-6xl mb-5 leading-[1.02]">Simple, honest pricing.</h2>
          <p className="text-ink-soft text-lg leading-relaxed">
            Flexible subscription plans designed for security, care and facilities organisations.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {tiers.map((t) => (
            <div key={t.name} className={`relative rounded-2xl p-8 flex flex-col ${t.popular
              ? "bg-ink text-ivory border border-ink shadow-[0_30px_60px_-20px_rgba(15,23,42,0.4)] md:-translate-y-3"
              : "bg-ivory border border-ink/10"}`}>
              {t.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[11px] px-3 py-1 rounded-full bg-brand-deep text-ivory font-medium tracking-wide uppercase">
                  Most popular
                </span>
              )}
              <h3 className="text-xl font-semibold mb-1 tracking-tight">{t.name}</h3>
              <p className={`text-sm mb-6 ${t.popular ? "text-ivory/60" : "text-ink-soft"}`}>{t.desc}</p>
              <div className="mb-1 flex items-baseline gap-1.5">
                <span className="font-display text-5xl">{t.price}</span>
              </div>
              <div className={`text-xs mb-7 ${t.popular ? "text-ivory/50" : "text-ink-soft"}`}>{t.per}</div>
              <ul className="space-y-3 mb-8">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${t.popular ? "text-brand" : "text-brand-deep"}`} />
                    <span className={t.popular ? "text-ivory/90" : "text-ink-soft"}>{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className={`mt-auto block text-center px-5 py-3 rounded-full text-sm font-medium transition-colors ${t.popular
                  ? "bg-ivory text-ink hover:bg-ivory-deep"
                  : "bg-ink text-ivory hover:bg-ink-soft"}`}
              >
                {t.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const items = [
    { q: "What is SafeSphere AI?", a: "SafeSphere AI is a predictive safety and workforce intelligence platform designed for security, social care and facilities organisations. It analyses operational data to identify risk patterns and help teams prevent incidents before they occur." },
    { q: "How does SafeSphere AI improve safety?", a: "The platform evaluates workforce behaviour, incident history and staffing patterns using AI models. Managers receive early alerts and insights that allow them to reduce risks and improve operational decision-making." },
    { q: "Which industries can use SafeSphere AI?", a: "It is built for organisations in regulated industries such as private security companies, care providers, and facilities management operators where safety and compliance are critical." },
    { q: "Does the platform support compliance monitoring?", a: "Yes — compliance intelligence dashboards monitor operational indicators and highlight potential regulatory risks before inspections occur." },
    { q: "Is SafeSphere AI a cloud-based platform?", a: "Yes. SafeSphere AI is delivered as a secure cloud SaaS platform. Managers can access dashboards, predictive analytics and risk alerts from any device using a standard web browser." },
    { q: "How can organisations get started?", a: "Organisations can begin by requesting a platform demonstration. After onboarding, SafeSphere AI integrates operational data such as workforce schedules and incident records to provide predictive safety insights." },
  ];
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="bg-ivory">
      <div className="max-w-5xl mx-auto px-6 py-28">
        <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-12">
          <div>
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="font-display text-5xl md:text-6xl leading-[1.02] mb-5">Questions,<br /><span className="italic text-brand-deep">answered.</span></h2>
            <p className="text-ink-soft leading-relaxed">Common questions about how SafeSphere AI helps organisations predict safety risks and improve workforce intelligence.</p>
          </div>
          <div className="space-y-2">
            {items.map((it, i) => {
              const isOpen = openIdx === i;
              return (
                <div key={it.q} className={`rounded-xl border transition-colors ${isOpen ? "border-ink/20 bg-ivory-deep" : "border-ink/10 bg-ivory hover:border-ink/20"}`}>
                  <button onClick={() => setOpenIdx(isOpen ? null : i)} className="w-full flex items-center justify-between px-5 py-4 text-left">
                    <span className="font-medium text-ink">{it.q}</span>
                    <ChevronRight className={`w-4 h-4 text-ink-soft transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-ink-soft leading-relaxed">{it.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", org: "", message: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent — our team will be in touch.");
    setForm({ name: "", email: "", org: "", message: "" });
  };
  return (
    <section id="contact" className="relative bg-ink text-ivory overflow-hidden">
      <div className="absolute inset-0 bg-grid-ink opacity-10" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-brand/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-6 py-28 grid md:grid-cols-2 gap-16">
        <div>
          <SectionLabel>Contact</SectionLabel>
          <h2 className="font-display text-5xl md:text-6xl mb-5 leading-[1.02]">Let's talk safety.</h2>
          <p className="text-ivory/70 mb-12 leading-relaxed max-w-md">
            Interested in how SafeSphere AI can help your organisation predict safety risks and improve workforce intelligence? Send us a message and our team will be in touch.
          </p>
          <div className="space-y-6 text-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10"><MapPin className="w-4 h-4 text-brand" /></div>
              <div>
                <div className="font-medium mb-1 text-ivory">Office</div>
                <div className="text-ivory/60">60 Spring Gardens, Aberdeen,<br />Scotland AB25 1GN</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10"><Phone className="w-4 h-4 text-brand" /></div>
              <div>
                <div className="font-medium mb-1 text-ivory">Phone</div>
                <a href="tel:+447507274698" className="text-ivory/60 hover:text-ivory">+44 7507 274698</a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10"><Mail className="w-4 h-4 text-brand" /></div>
              <div>
                <div className="font-medium mb-1 text-ivory">Email</div>
                <a href="mailto:safesphereaiuk@outlook.com" className="text-ivory/60 hover:text-ivory">safesphereaiuk@outlook.com</a>
              </div>
            </div>
          </div>
        </div>
        <form onSubmit={submit} className="bg-ivory text-ink rounded-2xl p-8 shadow-2xl space-y-5">
          <div>
            <label className="block text-xs font-medium mb-2 uppercase tracking-wider text-ink-soft">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-transparent border-b border-ink/15 px-0 py-2.5 text-sm focus:outline-none focus:border-ink transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2 uppercase tracking-wider text-ink-soft">Email</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-transparent border-b border-ink/15 px-0 py-2.5 text-sm focus:outline-none focus:border-ink transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2 uppercase tracking-wider text-ink-soft">Organisation</label>
            <input value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} className="w-full bg-transparent border-b border-ink/15 px-0 py-2.5 text-sm focus:outline-none focus:border-ink transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2 uppercase tracking-wider text-ink-soft">Message</label>
            <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full bg-transparent border-b border-ink/15 px-0 py-2.5 text-sm focus:outline-none focus:border-ink transition-colors resize-none" />
          </div>
          <button type="submit" className="w-full bg-ink text-ivory py-3.5 rounded-full text-sm font-medium hover:bg-ink-soft transition-colors inline-flex items-center justify-center gap-2">
            Send message <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink text-ivory/60 text-sm border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-ivory text-ink grid place-items-center text-[10px] font-bold">S</span>
          <span className="font-display text-xl text-ivory">SafeSphere</span>
        </div>
        <div className="text-xs">© {new Date().getFullYear()} SafeSphere AI. All rights reserved.</div>
        <div className="flex gap-6 text-xs">
          <a href="#about" className="hover:text-ivory">About</a>
          <a href="#pricing" className="hover:text-ivory">Pricing</a>
          <a href="#contact" className="hover:text-ivory">Contact</a>
        </div>
      </div>
    </footer>
  );
}
