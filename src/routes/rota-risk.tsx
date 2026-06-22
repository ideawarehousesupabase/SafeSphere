import { createFileRoute } from "@tanstack/react-router";
import { TriangleAlert, Moon, Users, Activity } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell, StatCard, Panel, PageTitle } from "@/components/AppShell";
import { DetailDialog } from "@/components/DetailDialog";
import { useFilters, siteMultiplier, rangeIndicatorFactor, indicatorScale } from "@/lib/filters";
import { getDataset, filterBySite, scaleMetric } from "@/lib/mockData";

export const Route = createFileRoute("/rota-risk")({
  head: () => ({ meta: [{ title: "Rota Risk — SafeSphere" }] }),
  component: RotaRisk,
});

const bg = { red: "bg-red-50 hover:bg-red-100", amber: "bg-amber-50 hover:bg-amber-100", green: "bg-green-50 hover:bg-green-100" } as const;
const dot = { red: "bg-red-500", amber: "bg-amber-500", green: "bg-green-500" } as const;
const risk = { red: "text-red-600", amber: "text-amber-600", green: "text-green-600" } as const;

function RotaRisk() {
  const { industry, site, dateRange } = useFilters();
  const ds = getDataset(industry);
  const shifts = useMemo(() => filterBySite(ds.rotaRisk.shifts, site), [ds, site]);
  const intensityRaw = useMemo(() => filterBySite(ds.rotaRisk.intensity, site), [ds, site]);
  const intensity = useMemo(() => {
    const m = siteMultiplier(site) * rangeIndicatorFactor(dateRange);
    return intensityRaw.map((r) => ({ ...r, n: Math.max(0, Math.round(r.n * m * 1.1)) }));
  }, [intensityRaw, site, dateRange]);

  const avgFatigue = indicatorScale(ds.rotaRisk.stats.avgFatigue, dateRange, site);
  const totalStaff = Math.max(1, Math.round(ds.rotaRisk.stats.totalStaff * siteMultiplier(site)));

  const breakdown = useMemo(() => {
    const m = siteMultiplier(site) * rangeIndicatorFactor(dateRange);
    return ds.rotaRisk.breakdown.map((b) => ({
      ...b,
      p: Math.max(5, Math.min(100, Math.round(b.p * m))),
    }));
  }, [ds, site, dateRange]);

  const experienceMix = useMemo(() => {
    const m = siteMultiplier(site) * rangeIndicatorFactor(dateRange);
    const raw = ds.rotaRisk.experienceMix.map((e) => {
      const n = parseInt(e.pct, 10) || 0;
      // junior (last) grows with m, senior shrinks
      return { ...e, _n: n };
    });
    const lastIdx = raw.length - 1;
    const adjusted = raw.map((r, i) => {
      const factor = i === lastIdx ? m : 1 / Math.max(0.5, m);
      return { ...r, _n: Math.max(5, r._n * factor) };
    });
    const total = adjusted.reduce((a, b) => a + b._n, 0);
    return adjusted.map((r) => ({ ...r, pct: `${Math.round((r._n / total) * 100)}%` }));
  }, [ds, site, dateRange]);

  const [shift, setShift] = useState<typeof shifts[number] | null>(null);
  const [breakdownSel, setBreakdownSel] = useState<(typeof breakdown)[number] | null>(null);
  const [statDetail, setStatDetail] = useState<{ title: string; body: string } | null>(null);

  return (
    <AppShell>
      <PageTitle>Rota Risk</PageTitle>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 sm:gap-6">
        <div className="space-y-4 sm:space-y-6 min-w-0">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

            <StatCard icon={TriangleAlert} iconTone="red" value={scaleMetric(ds.rotaRisk.stats.highRisk, dateRange, site)} valueTone="red" label="High Risk" sub="Shifts flagged" subTone="red"
              onClick={() => setStatDetail({ title: "High Risk Shifts", body: "Shifts where the composite risk score exceeds 80 based on fatigue, supervision, and historic incident correlation." })} />
            <StatCard icon={Activity} iconTone="amber" value={avgFatigue} valueTone="amber" label="Avg Fatigue" sub="Across all shifts"
              onClick={() => setStatDetail({ title: "Average Fatigue", body: `Mean fatigue index ${avgFatigue}/100 across scheduled shifts in the ${dateRange.toLowerCase()}.` })} />
            <StatCard icon={Moon} value={scaleMetric(ds.rotaRisk.stats.nightShifts, dateRange, site)} label="Night Shifts" sub={dateRange}
              onClick={() => setStatDetail({ title: "Night Shifts", body: `${scaleMetric(ds.rotaRisk.stats.nightShifts, dateRange, site)} night shifts scheduled in the ${dateRange.toLowerCase()}.` })} />
            <StatCard icon={Users} value={totalStaff} label="Total Staff" sub="Scheduled"
              onClick={() => setStatDetail({ title: "Total Staff", body: `${totalStaff} staff scheduled in the current ${industry} ${site === "All Sites" ? "portfolio" : "site"}.` })} />
          </div>

          <Panel title="Upcoming Shifts by Risk Density">
            <div className="space-y-3">
              {shifts.length === 0 && <p className="text-sm text-slate-500">No shifts match the current filters.</p>}
              {shifts.map((s, i) => (
                <button key={i} onClick={() => setShift(s)} className={`w-full text-left p-3 sm:p-4 rounded-lg ${bg[s.tone]} flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 transition`}>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dot[s.tone]}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1">
                        <span className="text-sm text-slate-900 font-medium">{s.site}</span>
                        <span className="text-xs text-slate-500">{s.team}</span>
                      </div>
                      <div className="text-xs text-slate-500">{s.date} • {s.time}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 sm:flex sm:gap-8 gap-3 sm:text-right">
                    <div>
                      <div className="text-xs text-slate-500">Risk Score</div>
                      <div className={`text-base sm:text-lg ${risk[s.tone]}`}>{s.risk}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Staff</div>
                      <div className="text-base sm:text-lg text-slate-900">{s.staff}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500">Fatigue</div>
                      <div className="text-base sm:text-lg text-slate-900">{s.fatigue}</div>
                    </div>
                  </div>
                </button>
              ))}

            </div>
          </Panel>
        </div>

        <div className="space-y-4 sm:space-y-6 min-w-0">
          <Panel title="Shift Risk Breakdown">
            <div className="space-y-5">
              {breakdown.map((b) => (
                <button key={b.l} onClick={() => setBreakdownSel(b)} className="w-full text-left">
                  <div className="flex items-center justify-between mb-2 text-sm">
                    <span className="text-slate-700">{b.l}</span>
                    <span className={risk[b.c]}>{b.v}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${b.c === "red" ? "bg-red-500" : b.c === "amber" ? "bg-amber-500" : "bg-green-500"}`} style={{ width: `${b.p}%` }} />
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Incident Intensity History">
            <div className="space-y-3">
              {intensity.map((r, i) => (
                <button key={i} onClick={() => setStatDetail({ title: `${r.site} incidents`, body: `${r.n} incidents recorded over the last 30 days (${r.delta}). Drill into the audit log for individual entries.` })}
                  className={`w-full text-left p-3 rounded-lg ${bg[r.tone]} flex items-center justify-between transition`}>
                  <div>
                    <div className="text-sm text-slate-900">{r.site}</div>
                    <div className="text-xs text-slate-500">Last 30 days</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm ${risk[r.tone]}`}>{r.n} incidents</div>
                    <div className="text-xs text-slate-500">{r.delta}</div>
                  </div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Staffing Experience Mix">
            <div className="space-y-3 text-sm">
              {experienceMix.map((e) => (
                <div key={e.label} className="flex justify-between">
                  <span className="text-slate-600">{e.label}</span>
                  <span className={e.tone === "amber" ? "text-amber-600" : "text-slate-900"}>{e.pct}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-amber-50 text-sm text-slate-700">
              <strong>Alert:</strong> Junior staff concentration exceeds recommended 30% threshold
            </div>
          </Panel>
        </div>
      </div>

      <DetailDialog open={!!shift} onOpenChange={() => setShift(null)}
        title={shift ? `${shift.site} — ${shift.team}` : ""}
        description={shift ? `${shift.date} • ${shift.time}` : ""}
        footer={<button onClick={() => { toast.success("Shift acknowledged"); setShift(null); }} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">Acknowledge</button>}>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Risk</div><div className={`text-lg ${shift ? risk[shift.tone] : ""}`}>{shift?.risk}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Staff</div><div className="text-lg">{shift?.staff}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Fatigue</div><div className="text-lg">{shift?.fatigue}</div></div>
        </div>
        <p className="text-slate-700">{shift?.notes}</p>
      </DetailDialog>

      <DetailDialog open={!!breakdownSel} onOpenChange={() => setBreakdownSel(null)} title={breakdownSel?.l ?? ""} description={`Severity: ${breakdownSel?.v}`}>
        <p>This factor contributes <strong>{breakdownSel?.p}%</strong> toward the composite risk score for {industry}.</p>
        <p className="text-slate-600">Mitigation actions are surfaced in the AI Recommendations panel on the Workforce Intelligence page.</p>
      </DetailDialog>

      <DetailDialog open={!!statDetail} onOpenChange={() => setStatDetail(null)} title={statDetail?.title ?? ""}>
        <p>{statDetail?.body}</p>
      </DetailDialog>
    </AppShell>
  );
}
