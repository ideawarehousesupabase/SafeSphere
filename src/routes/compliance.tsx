import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, TrendingDown, Minus, ChevronRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell, Panel, PageTitle } from "@/components/AppShell";
import { DetailDialog } from "@/components/DetailDialog";
import { useFilters, siteMultiplier, rangeIndicatorFactor } from "@/lib/filters";
import { getDataset, scaleSeries } from "@/lib/mockData";


export const Route = createFileRoute("/compliance")({
  head: () => ({ meta: [{ title: "Compliance — SafeSphere" }] }),
  component: Compliance,
});

function TopCard({ title, sub, subTone, onClick }: { title: string; sub: string; subTone: "teal" | "amber" | "slate"; onClick?: () => void }) {
  const colors = { teal: "text-teal-600", amber: "text-amber-600", slate: "text-slate-500" };
  return (
    <button onClick={onClick} className="bg-white p-6 rounded-xl border border-slate-200 text-left hover:border-slate-300 hover:shadow-sm transition">
      <h3 className="text-sm text-slate-600 mb-2">{title}</h3>
      <p className={`text-sm ${colors[subTone]}`}>{sub}</p>
    </button>
  );
}

function Compliance() {
  const { industry, site, dateRange } = useFilters();
  const ds = getDataset(industry);

  const sites = useMemo(() => site === "All Sites" ? ds.compliance.sites : ds.compliance.sites.filter((r) => r.s === site), [ds, site]);
  const signals = useMemo(() => site === "All Sites" ? ds.compliance.signals : ds.compliance.signals.filter((r) => r.site === site), [ds, site]);
  const posture = useMemo(() => scaleSeries(ds.compliance.posture, dateRange, site).map(p => ({ ...p, v: Math.max(0, Math.min(100, p.v)) })), [ds, dateRange, site]);
  const drivers = useMemo(() => {
    const m = siteMultiplier(site) * rangeIndicatorFactor(dateRange);
    return ds.compliance.drivers.map(d => ({ ...d, v: Math.max(1, Math.round(d.v * m * 1.15)) }));
  }, [ds, site, dateRange]);


  const [siteRow, setSiteRow] = useState<typeof ds.compliance.sites[number] | null>(null);
  const [signal, setSignal] = useState<typeof ds.compliance.signals[number] | null>(null);
  const [action, setAction] = useState<typeof ds.compliance.actions[number] | null>(null);
  const [readiness, setReadiness] = useState<{ title: string; sub: string } | null>(null);
  const [driver, setDriver] = useState<{ name: string; v: number } | null>(null);
  const [auditOpen, setAuditOpen] = useState(false);

  return (
    <AppShell>
      <PageTitle>Compliance</PageTitle>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <TopCard title="Overall Readiness" sub="Inspection-ready" subTone="teal" onClick={() => setReadiness({ title: "Overall Readiness", sub: `${industry} portfolio is inspection-ready against ${ds.overview.complianceFramework} controls.` })} />
        <TopCard title="SIA Exposure Index" sub="Within guidelines" subTone="teal" onClick={() => setReadiness({ title: "SIA Exposure Index", sub: "Security industry authority exposure index within recommended guidelines." })} />
        <TopCard title="CQC Exposure Index" sub="Requires attention" subTone="amber" onClick={() => setReadiness({ title: "CQC Exposure Index", sub: "CQC exposure trending up. Drill into Westminster and Greenfield for root cause." })} />
        <TopCard title="Compliance Drift" sub="No significant change" subTone="slate" onClick={() => setReadiness({ title: "Compliance Drift", sub: "Drift remains within tolerance week-on-week." })} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Readiness by Site" className="lg:col-span-2 overflow-x-auto">

          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="pb-3 font-normal">Site</th>
                <th className="pb-3 font-normal">Overall</th>
                <th className="pb-3 font-normal">SIA</th>
                <th className="pb-3 font-normal">CQC</th>
                <th className="pb-3 font-normal">Trend</th>
                <th className="pb-3 font-normal text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((r) => (
                <tr key={r.s} onClick={() => setSiteRow(r)} className="border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50">
                  <td className="py-4 text-slate-900">{r.s}</td>
                  <td><span className={`px-2.5 py-1 rounded-full text-xs ${r.oT === "teal" ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-700"}`}>{r.o}</span></td>
                  <td className="text-slate-700">{r.sia}</td>
                  <td className="text-slate-700">{r.cqc}</td>
                  <td>
                    {r.t === "up" && <span className="flex items-center gap-1 text-teal-600 text-sm"><TrendingUp className="w-4 h-4" /> Improving</span>}
                    {r.t === "down" && <span className="flex items-center gap-1 text-red-600 text-sm"><TrendingDown className="w-4 h-4" /> Declining</span>}
                    {r.t === "stable" && <span className="flex items-center gap-1 text-slate-500 text-sm"><Minus className="w-4 h-4" /> Stable</span>}
                  </td>
                  <td className="text-right"><span className="text-teal-600 text-sm">View Details</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Exposure Drivers">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={drivers} layout="vertical" margin={{ left: 30 }}
                onClick={(e: any) => { if (e?.activePayload?.[0]) setDriver(e.activePayload[0].payload); }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" stroke="#64748b" />
                <YAxis type="category" dataKey="name" stroke="#64748b" width={130} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="v" fill="#f59e0b" radius={[0, 4, 4, 0]} cursor="pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2">Click a bar to see driver detail.</p>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Compliance Posture Over Time" className="lg:col-span-2">

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={posture}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="w" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#0d9488" strokeWidth={3} dot={{ r: 4, fill: "#0d9488" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-600 mt-4">Trend for {industry} over the past 7 weeks.</p>
        </Panel>

        <Panel title="Corrective Action Plan">
          <div className="space-y-3">
            {ds.compliance.actions.map((a, i) => (
              <button key={i} onClick={() => setAction(a)} className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition">
                <span className={`inline-block px-2 py-0.5 rounded text-xs mb-2 ${
                  a.tone === "blue" ? "bg-blue-50 text-blue-700" :
                  a.tone === "amber" ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"
                }`}>{a.tag}</span>
                <div className="text-sm text-slate-900 mb-2">{a.txt}</div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{a.who}</span><span>{a.due}</span>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Inspection Risk Signals" className="lg:col-span-2">

          <div className="space-y-3">
            {signals.length === 0 && <p className="text-sm text-slate-500">No active signals for {site}.</p>}
            {signals.map((s, i) => (
              <button key={i} onClick={() => setSignal(s)} className={`w-full text-left p-4 rounded-lg ${s.tone === "red" ? "bg-red-50 hover:bg-red-100" : "bg-amber-50 hover:bg-amber-100"} flex items-center gap-4 transition`}>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${s.tone === "red" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{s.sev}</span>
                    <span className="text-xs text-slate-500">{s.cat}</span>
                  </div>
                  <div className="text-sm text-slate-900">{s.title}</div>
                  <div className="text-xs text-slate-500">{s.site}</div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Recent Audit Log">
          <div className="space-y-4">
            {ds.compliance.audit.slice(0, 4).map((a, i) => (
              <div key={i} className="flex gap-3">
                <span className="w-2 h-2 rounded-full bg-teal-500 mt-2 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm text-slate-900">{a.t}</div>
                  <div className="text-xs text-slate-500">{a.who} • {a.when}</div>
                </div>
              </div>
            ))}
            <button onClick={() => setAuditOpen(true)} className="w-full text-center text-sm text-teal-600 pt-2">View Full Audit Log</button>
          </div>
        </Panel>
      </div>

      <Panel className="bg-blue-50/40 border-blue-100">
        <h3 className="text-lg text-slate-900 mb-1">Why These Are Readiness Risks</h3>
        <p className="text-sm text-slate-500 mb-6">Plain-language compliance intelligence</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ds.compliance.explain.map((c) => (
            <div key={c.t} className="bg-white p-4 rounded-lg border border-blue-100">
              <h4 className="text-sm text-slate-900 mb-2 font-medium">{c.t}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>
      </Panel>

      <DetailDialog open={!!siteRow} onOpenChange={() => setSiteRow(null)} title={siteRow?.s ?? ""} description="Readiness detail">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Overall</div><div className="text-lg">{siteRow?.o}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">SIA</div><div className="text-lg">{siteRow?.sia}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">CQC</div><div className="text-lg">{siteRow?.cqc}</div></div>
        </div>
        <p>{siteRow?.details}</p>
      </DetailDialog>

      <DetailDialog open={!!signal} onOpenChange={() => setSignal(null)} title={signal?.title ?? ""} description={signal ? `${signal.sev} • ${signal.cat} • ${signal.site}` : ""}
        footer={<button onClick={() => { toast.success("Signal acknowledged"); setSignal(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Acknowledge</button>}>
        <p>{signal?.detail}</p>
      </DetailDialog>

      <DetailDialog open={!!action} onOpenChange={() => setAction(null)} title={action?.txt ?? ""} description={action ? `${action.tag} • Owner: ${action.who}` : ""}
        footer={<button onClick={() => { toast.success("Action progress updated"); setAction(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Update progress</button>}>
        <p>{action?.due}</p>
        <p className="text-slate-600">Linked to the {industry} corrective action programme.</p>
      </DetailDialog>

      <DetailDialog open={!!readiness} onOpenChange={() => setReadiness(null)} title={readiness?.title ?? ""}>
        <p>{readiness?.sub}</p>
      </DetailDialog>

      <DetailDialog open={!!driver} onOpenChange={() => setDriver(null)} title={driver?.name ?? ""} description="Exposure driver">
        <p>Contribution to compliance exposure: <strong>{driver?.v}%</strong></p>
        <p className="text-slate-600">Mitigation owners and dates are tracked under the Corrective Action Plan.</p>
      </DetailDialog>

      <DetailDialog open={auditOpen} onOpenChange={setAuditOpen} title="Audit Log" description="All recorded user and system actions">
        <div className="max-h-[400px] overflow-y-auto space-y-3">
          {ds.compliance.audit.map((a, i) => (
            <div key={i} className="flex gap-3">
              <span className="w-2 h-2 rounded-full bg-teal-500 mt-2 shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-slate-900">{a.t}</div>
                <div className="text-xs text-slate-500">{a.who} • {a.when}</div>
              </div>
            </div>
          ))}
        </div>
      </DetailDialog>
    </AppShell>
  );
}
