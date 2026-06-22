import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, TriangleAlert, Activity, TrendingDown, Brain, FileText, CheckCircle2, Upload } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell, StatCard, Panel, PageTitle } from "@/components/AppShell";
import { DetailDialog } from "@/components/DetailDialog";
import { useFilters, siteMultiplier, rangeIndicatorFactor, indicatorScale } from "@/lib/filters";
import { getDataset, filterBySite, scaleSeries, scaleMetric } from "@/lib/mockData";


export const Route = createFileRoute("/workforce-intelligence")({
  head: () => ({ meta: [{ title: "Workforce Intelligence — SafeSphere" }] }),
  component: WorkforceIntelligence,
});

const tone = { red: "text-red-600", amber: "text-amber-600", green: "text-green-600", blue: "text-blue-600", teal: "text-teal-600" } as const;
const bgTone = { red: "bg-red-50 hover:bg-red-100", amber: "bg-amber-50 hover:bg-amber-100", green: "bg-green-50 hover:bg-green-100", blue: "bg-blue-50 hover:bg-blue-100", teal: "bg-teal-50 hover:bg-teal-100" } as const;
const pillTone = {
  red: "bg-red-100 text-red-700", amber: "bg-amber-100 text-amber-700",
  green: "bg-green-100 text-green-700", blue: "bg-blue-100 text-blue-700", teal: "bg-teal-100 text-teal-700",
} as const;

function WorkforceIntelligence() {
  const { industry, site, dateRange } = useFilters();
  const ds = getDataset(industry);

  const staff = useMemo(() => filterBySite(ds.workforce.staff, site), [ds, site]);
  const anomalies = useMemo(() => filterBySite(ds.workforce.anomalies, site), [ds, site]);
  const fatigueTrend = useMemo(() => scaleSeries(ds.workforce.fatigueTrend, dateRange, site).map(p => ({ ...p, v: Math.max(0, Math.min(100, p.v)) })), [ds, dateRange, site]);
  const forecast = useMemo(() => scaleSeries(ds.workforce.forecast, dateRange, site).map(p => ({ ...p, v: Math.max(0, Math.min(100, p.v)) })), [ds, dateRange, site]);
  const stats = useMemo(() => {
    const s = ds.workforce.stats;
    return {
      avgFatigue: indicatorScale(s.avgFatigue, dateRange, site),
      stress: scaleMetric(s.stress, dateRange, site),
      anomaliesCount: scaleMetric(s.anomalies, dateRange, site),
      perfAlerts: scaleMetric(s.perfAlerts, dateRange, site),
      aiRecs: scaleMetric(s.aiRecs, dateRange, site),
    };
  }, [ds, dateRange, site]);

  const distribution = useMemo(() => {
    const m = siteMultiplier(site) * rangeIndicatorFactor(dateRange);
    // Higher m -> more weight to higher-fatigue bands (last two)
    const weights = [1 / Math.max(0.5, m), 1, m, m * 1.3];
    const adjusted = ds.workforce.distribution.map((d, i) => ({ ...d, _v: d.value * weights[i] }));
    const total = adjusted.reduce((a, b) => a + b._v, 0);
    return adjusted.map((d) => ({ ...d, value: Math.max(1, Math.round((d._v / total) * 100)) }));
  }, [ds, site, dateRange]);



  const [staffSel, setStaffSel] = useState<typeof ds.workforce.staff[number] | null>(null);
  const [anom, setAnom] = useState<typeof ds.workforce.anomalies[number] | null>(null);
  const [rec, setRec] = useState<typeof ds.workforce.recs[number] | null>(null);
  const [statDetail, setStatDetail] = useState<{ title: string; body: string } | null>(null);
  const [filePreview, setFilePreview] = useState<typeof ds.workforce.files[number] | null>(null);
  const [pieSlice, setPieSlice] = useState<typeof ds.workforce.distribution[number] | null>(null);
  const [forecastPoint, setForecastPoint] = useState<{ w: string; v: number } | null>(null);

  return (
    <AppShell>
      <PageTitle>Workforce Intelligence</PageTitle>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 mb-6">
        <StatCard icon={Clock} iconTone="amber" value={stats.avgFatigue} valueTone="amber" label="Avg Fatigue Index" sub="Elevated" subTone="amber"
          onClick={() => setStatDetail({ title: "Average Fatigue", body: `Mean fatigue index across the ${industry} workforce.` })} />
        <StatCard icon={TriangleAlert} iconTone="red" value={stats.stress} valueTone="red" label="Stress Accumulation" sub="Staff flagged" subTone="red"
          onClick={() => setStatDetail({ title: "Stress Accumulation", body: `${stats.stress} staff with rising stress indicators.` })} />
        <StatCard icon={Activity} iconTone="blue" value={stats.anomaliesCount} label="Behavioural Anomalies" sub="Require review"
          onClick={() => setStatDetail({ title: "Behavioural Anomalies", body: `${stats.anomaliesCount} anomalies flagged by the AI baseline model.` })} />
        <StatCard icon={TrendingDown} iconTone="red" value={stats.perfAlerts} valueTone="red" label="Performance Alerts" sub="Degeneration signals" subTone="red"
          onClick={() => setStatDetail({ title: "Performance Alerts", body: `${stats.perfAlerts} staff with performance degeneration signals over 4 weeks.` })} />
        <StatCard icon={Brain} iconTone="teal" value={stats.aiRecs} valueTone="teal" label="AI Recommendations" sub="Active" subTone="teal"
          onClick={() => setStatDetail({ title: "AI Recommendations", body: `${stats.aiRecs} active scheduling and intervention recommendations.` })} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Workforce Fatigue Trend" className="lg:col-span-2">

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={fatigueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="w" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: "#f59e0b" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-600 mt-4">Average fatigue index for {industry} over 7 weeks.</p>
        </Panel>

        <Panel title="Fatigue Distribution">
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" outerRadius={80} label={(e: any) => `${e.value}%`} labelLine={false}
                  onClick={(e: any) => setPieSlice(e.payload)}>
                  {distribution.map((d, i) => <Cell key={i} fill={d.color} cursor="pointer" />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs justify-center mt-2">
            {distribution.map((d) => (
              <button key={d.name} onClick={() => setPieSlice(d)} className="flex items-center gap-1.5 hover:text-slate-900">
                <span className="w-3 h-3 rounded-sm" style={{ background: d.color }} /> {d.name}
              </button>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-amber-50 text-sm text-slate-700">
            <strong>Alert:</strong> {distribution[2].value + distribution[3].value}% of workforce in High/Critical fatigue range
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Performance Degeneration Forecast" className="lg:col-span-2">

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={forecast}
                onClick={(e: any) => { if (e?.activePayload?.[0]) setForecastPoint(e.activePayload[0].payload); }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="w" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#ef4444" strokeWidth={3} strokeDasharray="6 6" dot={{ r: 4, fill: "#ef4444" }} activeDot={{ r: 6, cursor: "pointer" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-600 mt-4">Click any point to see projection detail.</p>
        </Panel>

        <Panel title="Staff Requiring Attention">
          <div className="space-y-3">
            {staff.length === 0 && <p className="text-sm text-slate-500">No staff match {site}.</p>}
            {staff.map((p) => (
              <button key={p.name} onClick={() => setStaffSel(p)} className="w-full text-left p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-900">{p.name}</span>
                  <span className={`px-2 py-0.5 rounded text-xs ${pillTone[p.tone]}`}>{p.status}</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-slate-500">Fatigue:</span><span className={tone[p.fT]}>{p.f}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Stress:</span><span className={tone[p.sT]}>{p.s}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Anomalies:</span><span className="text-slate-900">{p.a}</span></div>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Behavioural Anomaly Detection" className="lg:col-span-2">

          <div className="space-y-3">
            {anomalies.length === 0 && <p className="text-sm text-slate-500">No anomalies match {site}.</p>}
            {anomalies.map((a, i) => (
              <button key={i} onClick={() => setAnom(a)} className={`w-full text-left p-4 rounded-lg transition ${bgTone[a.tone]}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${pillTone[a.tone]}`}>{a.sev}</span>
                    <span className="text-sm text-slate-900">{a.name}</span>
                  </div>
                  <span className="text-xs text-slate-500">{a.date}</span>
                </div>
                <div className="text-xs text-slate-600">{a.pat} • {a.site}</div>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Data Sources" action={<Link to="/upload" className="p-1.5 text-slate-500 hover:bg-slate-100 rounded"><Upload className="w-4 h-4" /></Link>}>
          <div className="space-y-3">
            {ds.workforce.files.map((s) => (
              <button key={s.f} onClick={() => setFilePreview(s)} className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 text-left">
                <FileText className="w-4 h-4 text-slate-500" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-900 truncate">{s.f}</div>
                  <div className="text-xs text-slate-500">{s.d}</div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-teal-500" />
              </button>
            ))}
            <Link to="/upload" className="block w-full text-center text-sm text-slate-700 border border-slate-200 rounded-lg py-2 hover:bg-slate-50">Upload New File</Link>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Panel className="lg:col-span-2">

          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg text-slate-900">AI-Optimised Scheduling Recommendations</h3>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-teal-200 bg-teal-50 text-teal-700">
              <Brain className="w-3.5 h-3.5" /> AI Engine Active
            </span>
          </div>
          <div className="space-y-3">
            {ds.workforce.recs.map((r, i) => (
              <div key={i} className="p-4 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${pillTone[r.tone]}`}>{r.tag}</span>
                  <button onClick={() => setRec(r)} className="text-xs text-teal-600 border border-teal-200 rounded px-3 py-1 hover:bg-teal-50">Review</button>
                </div>
                <div className="text-sm text-slate-900 mb-2">{r.txt}</div>
                <span className="inline-block px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-600">{r.site}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><Activity className="w-5 h-5" /></div>
            <div>
              <h3 className="text-base text-slate-900">API Integrations</h3>
              <p className="text-xs text-slate-500">Future-ready connections</p>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-700">HR Systems</span><span className="text-teal-600">Available</span></div>
            <div className="flex justify-between"><span className="text-slate-700">Rota Software</span><span className="text-teal-600">Available</span></div>
            <div className="flex justify-between"><span className="text-slate-700">Incident Systems</span><span className="text-teal-600">Available</span></div>
          </div>
        </Panel>
      </div>

      <DetailDialog open={!!staffSel} onOpenChange={() => setStaffSel(null)} title={staffSel?.name ?? ""} description={staffSel ? `${staffSel.role} • ${staffSel.site}` : ""}>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Fatigue</div><div className="text-lg">{staffSel?.f}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Stress</div><div className="text-lg">{staffSel?.s}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Anomalies</div><div className="text-lg">{staffSel?.a}</div></div>
        </div>
        <p>Status: <strong>{staffSel?.status}</strong></p>
        <p className="text-slate-600">Mock workforce profile drawn from rota, attendance and incident telemetry.</p>
      </DetailDialog>

      <DetailDialog open={!!anom} onOpenChange={() => setAnom(null)} title={anom?.pat ?? ""} description={anom ? `${anom.sev} • ${anom.name} • ${anom.site}` : ""}
        footer={<button onClick={() => { toast.success("Anomaly marked as reviewed"); setAnom(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Mark reviewed</button>}>
        <p>{anom?.detail}</p>
      </DetailDialog>

      <DetailDialog open={!!rec} onOpenChange={() => setRec(null)} title={rec?.txt ?? ""} description={rec ? `${rec.tag} • ${rec.site}` : ""}
        footer={<button onClick={() => { toast.success("Scheduling change queued"); setRec(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Apply</button>}>
        <p>{rec?.impact}</p>
      </DetailDialog>

      <DetailDialog open={!!statDetail} onOpenChange={() => setStatDetail(null)} title={statDetail?.title ?? ""}>
        <p>{statDetail?.body}</p>
      </DetailDialog>

      <DetailDialog open={!!filePreview} onOpenChange={() => setFilePreview(null)} title={filePreview?.f ?? ""} description={filePreview ? `Uploaded ${filePreview.d} • ${filePreview.size}` : ""}>
        <p>Status: <span className="text-teal-600">Analysed</span></p>
        <p className="text-slate-600">Mock preview only — open the Upload Data page to ingest a new file.</p>
      </DetailDialog>

      <DetailDialog open={!!pieSlice} onOpenChange={() => setPieSlice(null)} title={pieSlice?.name ?? ""} description="Fatigue band">
        <p><strong>{pieSlice?.value}%</strong> of the workforce sits in this band.</p>
      </DetailDialog>

      <DetailDialog open={!!forecastPoint} onOpenChange={() => setForecastPoint(null)} title={forecastPoint ? `Forecast: ${forecastPoint.w}` : ""} description="Performance projection">
        <p>Projected performance index: <strong>{forecastPoint?.v}</strong></p>
        <p className="text-slate-600">Forecast assumes current rota patterns continue without intervention.</p>
      </DetailDialog>
    </AppShell>
  );
}
