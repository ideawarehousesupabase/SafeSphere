import { createFileRoute } from "@tanstack/react-router";
import { FileText, Download, Shield, BarChart3, Sparkles, ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AppShell, Panel, PageTitle } from "@/components/AppShell";
import { useFilters } from "@/lib/filters";
import { useAuth } from "@/lib/auth";
import { getDataset } from "@/lib/mockData";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — SafeSphere" }] }),
  component: ReportsPage,
});

type ReportKey = "risk" | "compliance" | "executive" | "audit";

const REPORTS: { key: ReportKey; title: string; description: string; icon: any; tone: string }[] = [
  { key: "risk", title: "Risk Report", description: "Operational risk posture with site-level breakdown, fatigue and incident drivers.", icon: BarChart3, tone: "bg-red-50 text-red-600" },
  { key: "compliance", title: "Compliance Report", description: "Inspection readiness and exposure index by site and framework.", icon: Shield, tone: "bg-teal-50 text-teal-600" },
  { key: "executive", title: "Executive Summary", description: "Single-page board-ready summary across all SafeSphere metrics.", icon: Sparkles, tone: "bg-blue-50 text-blue-600" },
  { key: "audit", title: "Audit Readiness Report", description: "Documentation, audit log and corrective action snapshot.", icon: ClipboardCheck, tone: "bg-amber-50 text-amber-600" },
];

function ReportsPage() {
  const { industry, dateRange } = useFilters();
  const { user } = useAuth();
  const ds = getDataset(industry);
  const [busy, setBusy] = useState<ReportKey | null>(null);

  function header(doc: jsPDF, title: string) {
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 26, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16); doc.text("SafeSphere", 14, 16);
    doc.setFontSize(10); doc.text(title, 196, 16, { align: "right" });
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.text(`${user?.companyName ?? ""} • ${industry} • ${dateRange} • ${new Date().toLocaleDateString()}`, 14, 34);
  }

  function generate(key: ReportKey) {
    setBusy(key);
    try {
      const doc = new jsPDF();
      const meta = REPORTS.find((r) => r.key === key)!;
      header(doc, meta.title);

      doc.setFontSize(18);
      doc.text(meta.title, 14, 48);
      doc.setFontSize(10); doc.setTextColor(100);
      doc.text(meta.description, 14, 56, { maxWidth: 180 });
      doc.setTextColor(15, 23, 42);

      if (key === "risk") {
        autoTable(doc, {
          startY: 70, head: [["Metric", "Value"]],
          body: [
            ["Overall Risk Score", String(ds.overview.riskScore)],
            ["High-Risk Shifts", String(ds.overview.highRiskShifts)],
            ["Fatigue Index", String(ds.overview.fatigueIndex)],
            ["Behavioural Alerts", String(ds.overview.behaviouralAlerts)],
            ["Safeguarding Flags", String(ds.overview.safeguardingFlags)],
          ],
        });
        autoTable(doc, {
          head: [["Site", "Risk Score", "Avg Heat"]],
          body: ds.compliance.sites.map((s, i) => [s.s, String(ds.heatmap[i]?.reduce((a, b) => a + b, 0) / 5 | 0), String(ds.heatmap[i]?.slice(-1)[0] ?? "")]),
        });
      }
      if (key === "compliance") {
        autoTable(doc, {
          startY: 70, head: [["Site", "Overall", "SIA", "CQC", "Trend"]],
          body: ds.compliance.sites.map((r) => [r.s, r.o, r.sia, r.cqc, r.t]),
        });
        autoTable(doc, {
          head: [["Driver", "Weight"]],
          body: ds.compliance.drivers.map((d) => [d.name, String(d.v)]),
        });
      }
      if (key === "executive") {
        autoTable(doc, {
          startY: 70, head: [["Section", "Headline"]],
          body: [
            ["Risk", `Overall ${ds.overview.riskScore} (${ds.overview.riskDelta})`],
            ["Compliance", `${ds.overview.complianceReadiness}% ${ds.overview.complianceFramework}`],
            ["Fatigue", `Index ${ds.overview.fatigueIndex}/100`],
            ["Behaviour", `${ds.overview.behaviouralAlerts} alerts pending review`],
            ["Safeguarding", `${ds.overview.safeguardingFlags} active flags`],
          ],
        });
        autoTable(doc, {
          head: [["Top Recommendation", "Priority"]],
          body: ds.overview.recommendations.map((r) => [r.txt, r.tag]),
        });
      }
      if (key === "audit") {
        autoTable(doc, {
          startY: 70, head: [["When", "Actor", "Action"]],
          body: ds.compliance.audit.map((a) => [a.when, a.who, a.t]),
        });
        autoTable(doc, {
          head: [["Status", "Action", "Owner", "Due"]],
          body: ds.compliance.actions.map((a) => [a.tag, a.txt, a.who, a.due]),
        });
      }

      const filename = `${meta.title.replace(/\s+/g, "_")}_${industry.replace(/\s+/g, "_")}.pdf`;
      doc.save(filename);
      toast.success(`${meta.title} downloaded`);
    } catch (e) {
      toast.error("Report generation failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <AppShell>
      <PageTitle>Reports</PageTitle>

      <Panel title="Generate a report" className="mb-6">
        <p className="text-sm text-slate-600 mb-6">Reports are generated from the current filter context — <strong>{industry}</strong>, <strong>{dateRange}</strong>.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {REPORTS.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.key} className="border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`p-2 rounded-lg ${r.tone}`}><Icon className="w-5 h-5" /></div>
                  <div>
                    <h3 className="text-base text-slate-900">{r.title}</h3>
                    <p className="text-xs text-slate-500">{r.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => generate(r.key)} disabled={busy === r.key}
                  className="mt-auto inline-flex items-center justify-center gap-2 bg-slate-900 text-white text-sm rounded-lg py-2.5 hover:bg-slate-800 disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {busy === r.key ? "Generating…" : "Download PDF"}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Recently generated">
        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
            <FileText className="w-4 h-4 text-slate-500" />
            <span className="flex-1">Reports are generated client-side and downloaded directly. Mock data only.</span>
          </div>
        </div>
      </Panel>
    </AppShell>
  );
}
