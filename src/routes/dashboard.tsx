import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp, TriangleAlert, CircleCheckBig, Clock, User, Shield, CircleAlert } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell, StatCard, Panel, PageTitle } from "@/components/AppShell";
import { DetailDialog } from "@/components/DetailDialog";
import { useFilters, indicatorScale, siteMultiplier, rangeIndicatorFactor } from "@/lib/filters";
import { getDataset, sitesForIndustry, scaleSeries, scaleMetric } from "@/lib/mockData";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Operational Risk Overview — SafeSphere" },
      { name: "description", content: "Operational risk overview across sites: fatigue, compliance, incidents." },
    ],
  }),
  component: Overview,
});

function cellColor(v: number) {
  if (v >= 80) return "bg-red-100 text-red-900 hover:bg-red-200";
  if (v >= 60) return "bg-amber-100 text-amber-900 hover:bg-amber-200";
  return "bg-green-100 text-green-900 hover:bg-green-200";
}

function Overview() {
  const { industry, site, dateRange } = useFilters();
  const ds = getDataset(industry);
  const sites = useMemo(() => sitesForIndustry(industry), [industry]);

  // Site filter: when not All Sites, only show one row
  const visibleSites = site === "All Sites" ? sites : [site];
  const rif = rangeIndicatorFactor(dateRange);
  const visibleHeat = useMemo(
    () => visibleSites.map((s) => {
      const row = ds.heatmap[sites.indexOf(s)] ?? ds.heatmap[0];
      const m = siteMultiplier(s) * rif;
      return row.map((v) => Math.max(1, Math.min(100, Math.round(50 + (v - 50) * m * 0.95 + (m - 1) * 16))));
    }),
    [ds, visibleSites, sites, rif]
  );
  const scaledTrend = useMemo(() => scaleSeries(ds.overview.trend, dateRange, site), [ds, dateRange, site]);

  const riskScore = indicatorScale(ds.overview.riskScore, dateRange, site);
  const complianceReadiness = indicatorScale(ds.overview.complianceReadiness, dateRange, site);
  const fatigueIndex = indicatorScale(ds.overview.fatigueIndex, dateRange, site);

  const [stat, setStat] = useState<null | { title: string; body: string }>(null);
  const [heatCell, setHeatCell] = useState<null | { site: string; day: string; v: number }>(null);
  const [rec, setRec] = useState<null | (typeof ds.overview.recommendations)[number]>(null);
  const [topSite, setTopSite] = useState<null | { name: string; score: number; change: string }>(null);

  const topSites = useMemo(() => {
    return sites
      .map((s, i) => {
        const m = siteMultiplier(s) * rif;
        const base = Math.round(ds.heatmap[i].reduce((a, b) => a + b, 0) / 5);
        const score = Math.max(1, Math.min(100, Math.round(50 + (base - 50) * m * 0.95 + (m - 1) * 16)));
        const delta = Math.round((m - 1) * 24);
        return { name: s, score, change: delta >= 0 ? `+${delta}` : `${delta}` };
      })
      .sort((a, b) => b.score - a.score);
  }, [ds, sites, rif]);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  return (
    <AppShell>
      <PageTitle>Operational Risk Overview</PageTitle>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <StatCard icon={TrendingUp} value={riskScore} valueTone="red" label="Overall Risk Score" sub={ds.overview.riskDelta} subTone="red"
          onClick={() => setStat({ title: "Overall Risk Score", body: `Composite score blending shift fatigue, compliance posture, and incident probability for ${industry}. Current: ${riskScore} (${ds.overview.riskDelta}).` })} />
        <StatCard icon={TriangleAlert} iconTone="red" value={scaleMetric(ds.overview.highRiskShifts, dateRange, site)} label="High-Risk Shifts" sub={dateRange}
          onClick={() => setStat({ title: "High-Risk Shifts", body: `${scaleMetric(ds.overview.highRiskShifts, dateRange, site)} shifts flagged in the ${dateRange.toLowerCase()} based on fatigue, supervision and historical incident correlation.` })} />
        <StatCard icon={CircleCheckBig} iconTone="teal" value={`${complianceReadiness}%`} valueTone="teal" label="Compliance Readiness" sub={ds.overview.complianceFramework} subTone="teal"
          onClick={() => setStat({ title: "Compliance Readiness", body: `${complianceReadiness}% inspection-ready against ${ds.overview.complianceFramework} controls.` })} />
        <StatCard icon={Clock} iconTone="amber" value={fatigueIndex} valueTone="amber" label="Staff Fatigue Index" sub="Elevated" subTone="amber"
          onClick={() => setStat({ title: "Staff Fatigue Index", body: `Workforce fatigue index ${fatigueIndex}/100. Aggregated from shift patterns, recovery gaps and overtime exposure.` })} />
        <StatCard icon={User} value={scaleMetric(ds.overview.behaviouralAlerts, dateRange, site)} label="Behavioural Alerts" sub="Require review"
          onClick={() => setStat({ title: "Behavioural Alerts", body: `${scaleMetric(ds.overview.behaviouralAlerts, dateRange, site)} behavioural anomalies pending human review.` })} />
        <StatCard icon={Shield} iconTone="red" value={scaleMetric(ds.overview.safeguardingFlags, dateRange, site)} label="Safeguarding Flags" sub="Active"
          onClick={() => setStat({ title: "Safeguarding Flags", body: `${scaleMetric(ds.overview.safeguardingFlags, dateRange, site)} active safeguarding flags requiring named-officer review.` })} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Panel title="Incident Probability Trend" className="lg:col-span-2">

          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={scaledTrend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="d" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Line type="monotone" dataKey="v" stroke="#dc2626" strokeWidth={3} dot={{ r: 4, fill: "#dc2626" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-600 mt-4">Trend shown for {dateRange.toLowerCase()} — {industry}{site !== "All Sites" ? ` • ${site}` : ""}.</p>
        </Panel>

        <Panel title="Compliance Readiness">
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <RadialBarChart innerRadius="60%" outerRadius="100%" data={[{ name: "x", value: complianceReadiness, fill: "#0d9488" }]} startAngle={180} endAngle={0}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: "#eee" }} dataKey="value" cornerRadius={0} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center -mt-16 mb-8">
            <div className="text-3xl text-teal-600">{complianceReadiness}%</div>
            <div className="text-sm text-slate-500 mt-1">{ds.overview.complianceFramework}</div>
          </div>
          <div className="space-y-3 text-sm pt-4 border-t border-slate-100">
            <div className="flex justify-between"><span className="text-slate-600">SIA Exposure</span><span className="text-teal-600">Low</span></div>
            <div className="flex justify-between"><span className="text-slate-600">CQC Exposure</span><span className="text-amber-600">Medium</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Documentation</span><span className="text-teal-600">Complete</span></div>
          </div>
        </Panel>
      </div>

      <Panel title="Multi-Site Rota Risk Heatmap" className="mb-6">
        <div className="space-y-3">
          {visibleSites.map((s, i) => (
            <div key={s} className="flex flex-col sm:grid sm:grid-cols-[140px_1fr] lg:grid-cols-[160px_1fr] sm:items-center gap-2 sm:gap-4">
              <div className="text-sm text-slate-700 truncate">{s}</div>
              <div className="grid grid-cols-5 gap-2 sm:gap-3">

                {visibleHeat[i].map((v, j) => (
                  <button
                    key={j}
                    onClick={() => setHeatCell({ site: s, day: days[j], v })}
                    className={`h-10 sm:h-12 rounded-lg flex items-center justify-center text-xs sm:text-sm font-medium transition cursor-pointer ${cellColor(v)}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-6 mt-6 pt-4 text-xs text-slate-600">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-green-200" /> Low Risk (0-59)</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-amber-200" /> Medium Risk (60-79)</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-200" /> High Risk (80+)</div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Panel className="bg-blue-50/40 border-blue-100">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600"><CircleAlert className="w-5 h-5" /></div>
            <div>
              <h3 className="text-lg text-slate-900">Why This Is Flagged</h3>
              <p className="text-sm text-slate-500">Explainable AI reasoning</p>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <p className="text-sm text-slate-900 mb-3"><strong>{ds.overview.explainTitle}</strong> flagged as high risk due to:</p>
            <ul className="text-sm text-slate-700 space-y-1.5 list-disc pl-5">
              {ds.overview.explainBullets.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </div>
          <p className="text-xs text-slate-500 mt-3">AI confidence: {ds.overview.explainConfidence}% | Based on 2,847 historical shift patterns</p>
        </Panel>

        <Panel title="Priority Recommendations">
          <div className="space-y-3">
            {ds.overview.recommendations.map((r, i) => (
              <button key={i} onClick={() => setRec(r)} className="w-full text-left p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${r.tone === "red" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{r.tag}</span>
                  <span className="text-xs text-slate-500">{r.cat}</span>
                </div>
                <p className="text-sm text-slate-700">{r.txt}</p>
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Highest Risk Sites">
            <div className="space-y-3">
              {topSites.map((s, i) => (
                <button key={s.name} onClick={() => setTopSite(s)} className="w-full text-left flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-slate-50 transition">
                  <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 text-xs flex items-center justify-center">{i + 1}</span>
                  <div className="flex-1">
                    <div className="text-sm text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-500">Risk score: {s.score}</div>
                  </div>
                  <span className={`text-sm ${s.change.startsWith("-") ? "text-green-600" : "text-red-600"}`}>{s.change}</span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Week-on-Week Change">
            <div className="space-y-3 text-sm">
              {ds.overview.weekChange.map((w) => (
                <div key={w.label} className="flex justify-between">
                  <span className="text-slate-600">{w.label}</span>
                  <span className={w.tone === "red" ? "text-red-600" : w.tone === "green" ? "text-green-600" : "text-amber-600"}>{w.value}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="bg-teal-50/40 border-teal-100">
            <div className="flex items-start gap-3">
              <CircleCheckBig className="w-5 h-5 text-teal-600 mt-0.5" />
              <div>
                <h3 className="text-base text-slate-900 mb-1">Audit-Ready Status</h3>
                <p className="text-sm text-slate-600">All documentation current and inspection-ready</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <DetailDialog open={!!stat} onOpenChange={() => setStat(null)} title={stat?.title ?? ""}>
        <p>{stat?.body}</p>
      </DetailDialog>

      <DetailDialog open={!!heatCell} onOpenChange={() => setHeatCell(null)}
        title={heatCell ? `${heatCell.site} — ${heatCell.day}` : ""}
        description="Site risk detail">
        <p>Risk score: <strong>{heatCell?.v}</strong></p>
        <p>Risk band: <strong>{heatCell && heatCell.v >= 80 ? "High" : heatCell && heatCell.v >= 60 ? "Medium" : "Low"}</strong></p>
        <p className="text-slate-600">Drivers: shift fatigue, supervision ratio, prior-period incident density and forecast event load.</p>
      </DetailDialog>

      <DetailDialog open={!!rec} onOpenChange={() => setRec(null)}
        title={rec?.txt ?? ""}
        description={rec ? `${rec.tag} priority • ${rec.cat}` : ""}
        footer={<button onClick={() => { toast.success("Recommendation accepted"); setRec(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Accept</button>}>
        <p>Accepting this recommendation will queue a scheduling task and notify the relevant manager. Mock action only.</p>
      </DetailDialog>

      <DetailDialog open={!!topSite} onOpenChange={() => setTopSite(null)} title={topSite?.name ?? ""}>
        <p>Composite risk score: <strong>{topSite?.score}</strong></p>
        <p>Week-on-week change: <strong>{topSite?.change}</strong></p>
        <p className="text-slate-600">Open Rota Risk to drill into shift-level detail for this site.</p>
      </DetailDialog>
    </AppShell>
  );
}
