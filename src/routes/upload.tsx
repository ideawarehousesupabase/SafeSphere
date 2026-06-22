import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Upload as UploadIcon, FileText, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Panel, PageTitle } from "@/components/AppShell";
import { DetailDialog } from "@/components/DetailDialog";

export const Route = createFileRoute("/upload")({
  head: () => ({ meta: [{ title: "Upload Data — SafeSphere" }] }),
  component: UploadPage,
});

type UploadStatus = "Uploaded" | "Analysed" | "Ready";

type Item = {
  id: string;
  name: string;
  size: number;
  type: string;
  status: UploadStatus;
  analysis: { rows: number; risks: number; insights: string[] };
};

const ACCEPTED = ".csv,.xlsx,.xls,.pdf,.doc,.docx";

function pickInsights(name: string): string[] {
  const lower = name.toLowerCase();
  if (lower.includes("rota") || lower.includes("schedule")) {
    return [
      "Detected 3 high-risk shift clusters during night windows",
      "Recovery gaps below 11 hours flagged for 6 staff",
      "Supervision ratios below target on 2 weekend shifts",
    ];
  }
  if (lower.includes("incident") || lower.includes("safeguard")) {
    return [
      "12 incidents grouped into 3 recurring themes",
      "Mean reporting lag detected: 28 hours",
      "Cluster correlation with Westminster night shift",
    ];
  }
  if (lower.includes("attendance") || lower.includes("hr")) {
    return [
      "Late-arrival pattern detected for 4 staff",
      "Sickness above peer baseline at 2 sites",
      "Overtime exposure crossing recommended ceiling",
    ];
  }
  return [
    "Document parsed and tagged against SafeSphere taxonomy",
    "Cross-referenced with 18 active risk signals",
    "Surfaced 3 candidate corrective actions",
  ];
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [open, setOpen] = useState<Item | null>(null);

  function ingest(files: FileList | File[]) {
    const arr = Array.from(files);
    arr.forEach((f) => {
      const id = `${f.name}-${Date.now()}-${Math.random()}`;
      const item: Item = {
        id, name: f.name, size: f.size, type: f.type || f.name.split(".").pop() || "file",
        status: "Uploaded",
        analysis: { rows: 0, risks: 0, insights: [] },
      };
      setItems((s) => [item, ...s]);
      setTimeout(() => setItems((s) => s.map((i) => i.id === id ? { ...i, status: "Analysed", analysis: { rows: Math.floor(80 + Math.random() * 2400), risks: Math.floor(2 + Math.random() * 12), insights: pickInsights(f.name) } } : i)), 1200);
      setTimeout(() => {
        setItems((s) => s.map((i) => i.id === id ? { ...i, status: "Ready" } : i));
        toast.success(`${f.name} analysed and ready`);
      }, 2400);
    });
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files?.length) ingest(e.dataTransfer.files);
  }

  return (
    <AppShell>
      <PageTitle>Upload Data</PageTitle>

      <Panel className="mb-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-xl p-12 text-center transition ${dragOver ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-slate-50/40"}`}
        >
          <UploadIcon className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg text-slate-900 mb-1">Drag and drop, or click to upload</h3>
          <p className="text-sm text-slate-500">Supports CSV, XLSX, PDF, DOCX. Max 25 MB per file.</p>
          <input
            ref={inputRef} type="file" multiple accept={ACCEPTED} className="hidden"
            onChange={(e) => e.target.files && ingest(e.target.files)}
          />
        </div>
      </Panel>

      <Panel title="Uploads">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">No files yet. Upload to see mock analysis results appear here.</p>
        ) : (
          <div className="space-y-3">
            {items.map((i) => (
              <button key={i.id} onClick={() => i.status === "Ready" && setOpen(i)}
                className="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition">
                <FileText className="w-5 h-5 text-slate-500" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-900 truncate">{i.name}</div>
                  <div className="text-xs text-slate-500">{formatSize(i.size)} • {i.type}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs ${
                    i.status === "Uploaded" ? "bg-slate-100 text-slate-700" :
                    i.status === "Analysed" ? "bg-amber-50 text-amber-700" : "bg-teal-50 text-teal-700"
                  }`}>
                    {i.status === "Ready" && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                    {i.status !== "Ready" && <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />}
                    {i.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </Panel>

      <DetailDialog open={!!open} onOpenChange={() => setOpen(null)} title={open?.name ?? ""} description="Mock analysis result">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Rows ingested</div><div className="text-lg">{open?.analysis.rows.toLocaleString()}</div></div>
          <div className="bg-slate-50 rounded-lg p-3"><div className="text-xs text-slate-500">Risk signals</div><div className="text-lg text-amber-600">{open?.analysis.risks}</div></div>
        </div>
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2 text-sm text-blue-700"><Sparkles className="w-4 h-4" /> AI insights</div>
          <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
            {open?.analysis.insights.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </DetailDialog>
    </AppShell>
  );
}
