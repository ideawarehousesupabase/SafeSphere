import type { Industry, Site, DateRange } from "./filters";
import { rangeMultiplier, siteMultiplier, SITES_BY_INDUSTRY } from "./filters";


// ============================================================================
// MOCK DATASETS — by industry. Site filter narrows further on the page.
// ============================================================================

export type IndustryDataset = {
  overview: {
    riskScore: number; riskDelta: string;
    highRiskShifts: number;
    complianceReadiness: number; complianceFramework: string;
    fatigueIndex: number;
    behaviouralAlerts: number;
    safeguardingFlags: number;
    trend: { d: string; v: number }[];
    explainTitle: string;
    explainBullets: string[];
    explainConfidence: number;
    recommendations: { tone: "red" | "amber"; tag: string; cat: string; txt: string }[];
    weekChange: { label: string; value: string; tone: "red" | "green" | "amber" }[];
  };
  heatmap: number[][]; // rows = sites, 5 columns (Mon–Fri)
  rotaRisk: {
    stats: { highRisk: number; avgFatigue: number; nightShifts: number; totalStaff: number };
    shifts: { tone: "red" | "amber" | "green"; site: string; team: string; date: string; time: string; risk: number; staff: number; fatigue: number; notes: string }[];
    breakdown: { l: string; v: string; c: "red" | "amber" | "green"; p: number }[];
    intensity: { tone: "red" | "amber" | "green"; site: string; n: number; delta: string }[];
    experienceMix: { label: string; pct: string; tone?: "amber" | "slate" }[];
  };
  compliance: {
    posture: { w: string; v: number }[];
    drivers: { name: string; v: number }[];
    sites: { s: string; o: string; oT: "teal" | "amber"; sia: string; cqc: string; t: "up" | "down" | "stable"; details: string }[];
    actions: { tag: string; tone: "blue" | "amber" | "teal"; txt: string; who: string; due: string }[];
    signals: { sev: string; tone: "red" | "amber"; cat: string; title: string; site: string; detail: string }[];
    audit: { t: string; who: string; when: string }[];
    explain: { t: string; d: string }[];
  };
  workforce: {
    stats: { avgFatigue: number; stress: number; anomalies: number; perfAlerts: number; aiRecs: number };
    fatigueTrend: { w: string; v: number }[];
    forecast: { w: string; v: number }[];
    distribution: { name: string; value: number; color: string }[];
    staff: { name: string; status: string; tone: "red" | "amber" | "green"; f: number; s: number; a: number; fT: "red" | "amber" | "green"; sT: "red" | "amber" | "green"; role: string; site: string }[];
    anomalies: { sev: string; tone: "red" | "amber" | "blue"; name: string; date: string; pat: string; site: string; detail: string }[];
    recs: { tag: string; tone: "teal" | "blue"; txt: string; site: string; impact: string }[];
    files: { f: string; d: string; size: string }[];
  };
};

const SECURITY: IndustryDataset = {
  overview: {
    riskScore: 72, riskDelta: "+8 vs last week",
    highRiskShifts: 12,
    complianceReadiness: 78, complianceFramework: "SIA aligned",
    fatigueIndex: 64,
    behaviouralAlerts: 8,
    safeguardingFlags: 5,
    trend: [{ d: "Mon", v: 11 }, { d: "Tue", v: 15 }, { d: "Wed", v: 18 }, { d: "Thu", v: 24 }, { d: "Fri", v: 28 }, { d: "Sat", v: 22 }, { d: "Sun", v: 16 }],
    explainTitle: "Westminster Thursday night shift",
    explainBullets: [
      "3 consecutive night shifts for 2 staff members",
      "Historical incident correlation: 4 events in similar configurations",
      "Below recommended supervision ratio (1:8 vs 1:6)",
      "Low experience mix: 60% staff with <6 months tenure",
    ],
    explainConfidence: 87,
    recommendations: [
      { tone: "red", tag: "High", cat: "Staffing", txt: "Add senior staff member to Westminster night shift on Thursday" },
      { tone: "red", tag: "High", cat: "Fatigue", txt: "Rotate Olympic Park staff to reduce consecutive shift fatigue" },
      { tone: "amber", tag: "Medium", cat: "Supervision", txt: "Schedule additional supervision for Heathrow T5 mid-week" },
      { tone: "amber", tag: "Medium", cat: "Compliance", txt: "Review Westminster staffing pattern for compliance drift" },
    ],
    weekChange: [
      { label: "Risk Score", value: "+8 pts", tone: "red" },
      { label: "Fatigue Index", value: "+12 pts", tone: "red" },
      { label: "Compliance", value: "-2 pts", tone: "green" },
    ],
  },
  heatmap: [[85, 72, 68, 91, 78], [45, 52, 48, 55, 62], [68, 75, 82, 78, 71], [35, 42, 38, 45, 52]],
  rotaRisk: {
    stats: { highRisk: 12, avgFatigue: 58, nightShifts: 24, totalStaff: 142 },
    shifts: [
      { tone: "red", site: "Westminster", team: "Team Alpha", date: "Thu 21 Mar", time: "22:00-06:00", risk: 91, staff: 8, fatigue: 78, notes: "Three consecutive night shifts; supervision below 1:6 target." },
      { tone: "amber", site: "Westminster", team: "Team Bravo", date: "Fri 22 Mar", time: "06:00-14:00", risk: 68, staff: 6, fatigue: 45, notes: "Handover gap after night shift creates fatigue carry-over." },
      { tone: "red", site: "Heathrow T5", team: "Team Delta", date: "Wed 20 Mar", time: "14:00-22:00", risk: 82, staff: 12, fatigue: 62, notes: "Peak passenger volume; understaffed by 2 vs benchmark." },
      { tone: "green", site: "Canary Wharf", team: "Team Echo", date: "Mon 18 Mar", time: "18:00-02:00", risk: 52, staff: 10, fatigue: 38, notes: "Within all guidelines; experienced mix." },
      { tone: "red", site: "Olympic Park", team: "Team Charlie", date: "Fri 22 Mar", time: "18:00-02:00", risk: 85, staff: 15, fatigue: 71, notes: "Event night; high crowd density risk." },
      { tone: "green", site: "Heathrow T5", team: "Team Foxtrot", date: "Sat 23 Mar", time: "06:00-14:00", risk: 58, staff: 8, fatigue: 42, notes: "Stable; rotation within recovery limits." },
    ],
    breakdown: [
      { l: "Consecutive Shifts", v: "High", c: "amber", p: 70 },
      { l: "Overtime Exposure", v: "Medium", c: "amber", p: 50 },
      { l: "Night Work", v: "High", c: "red", p: 80 },
      { l: "Recovery Gaps", v: "Critical", c: "red", p: 95 },
      { l: "Experience Mix", v: "Below Target", c: "amber", p: 40 },
    ],
    intensity: [
      { tone: "red", site: "Westminster", n: 8, delta: "+3 vs prior" },
      { tone: "amber", site: "Heathrow T5", n: 5, delta: "+1 vs prior" },
      { tone: "green", site: "Canary Wharf", n: 2, delta: "-1 vs prior" },
    ],
    experienceMix: [
      { label: "Senior (5+ years)", pct: "22%" },
      { label: "Experienced (2-5 years)", pct: "38%" },
      { label: "Junior (<2 years)", pct: "40%", tone: "amber" },
    ],
  },
  compliance: {
    posture: [{ w: "W1", v: 72 }, { w: "W2", v: 75 }, { w: "W3", v: 78 }, { w: "W4", v: 76 }, { w: "W5", v: 74 }, { w: "W6", v: 78 }, { w: "W7", v: 78 }],
    drivers: [
      { name: "Incident Reporting", v: 18 }, { name: "Supervision Ratio", v: 24 },
      { name: "Understaffed Shifts", v: 20 }, { name: "Safeguarding Alerts", v: 12 },
      { name: "Fatigue Risk", v: 28 }, { name: "Documentation", v: 8 },
    ],
    sites: [
      { s: "Westminster", o: "72%", oT: "amber", sia: "85%", cqc: "68%", t: "stable", details: "Recurring understaffed shifts; supervision shortfall on nights." },
      { s: "Heathrow T5", o: "82%", oT: "teal", sia: "88%", cqc: "78%", t: "up", details: "Strong document control; minor SIA license renewal pending." },
      { s: "Canary Wharf", o: "88%", oT: "teal", sia: "92%", cqc: "85%", t: "up", details: "Best-in-class; benchmark for other sites." },
      { s: "Olympic Park", o: "76%", oT: "amber", sia: "82%", cqc: "72%", t: "down", details: "Event-driven understaffing trending the wrong way." },
    ],
    actions: [
      { tag: "In Progress", tone: "blue", txt: "Implement automated incident reporting workflow", who: "J. Smith", due: "Due: 28 Mar 2026" },
      { tag: "Planned", tone: "amber", txt: "Recruit 2 additional senior supervisors for Westminster", who: "M. Jones", due: "Due: 15 Apr 2026" },
      { tag: "Completed", tone: "teal", txt: "Review and update shift scheduling policy", who: "R. Taylor", due: "Due: 12 Mar 2026" },
      { tag: "In Progress", tone: "blue", txt: "Conduct refresher training on safeguarding protocols", who: "L. Davies", due: "Due: 5 Apr 2026" },
    ],
    signals: [
      { sev: "High", tone: "red", cat: "SIA Licensing", title: "Recurring understaffed shifts", site: "Westminster", detail: "Westminster has 6 understaffed shifts in past 30 days, breaching SIA minimums." },
      { sev: "Medium", tone: "amber", cat: "Documentation", title: "Incident reporting delays", site: "Olympic Park", detail: "Average reporting time 36h vs 24h regulatory requirement." },
      { sev: "High", tone: "red", cat: "CQC Standards", title: "Low supervision ratio", site: "Westminster", detail: "1:8 night supervision ratio vs 1:6 recommended." },
    ],
    audit: [
      { t: "Acknowledged compliance alert for Westminster", who: "J. Smith", when: "24 Mar 14:32" },
      { t: "Generated weekly compliance report", who: "System", when: "23 Mar 09:15" },
      { t: "Modified shift schedule to improve supervision ratio", who: "M. Jones", when: "22 Mar 16:48" },
      { t: "Accepted AI recommendation for staffing adjustment", who: "R. Taylor", when: "21 Mar 11:22" },
      { t: "Uploaded incident log W12", who: "L. Davies", when: "20 Mar 08:05" },
      { t: "Closed corrective action: scheduling policy", who: "R. Taylor", when: "19 Mar 17:40" },
    ],
    explain: [
      { t: "Westminster Staffing", d: "Recurring understaffed shifts create SIA exposure because minimum staffing requirements are not consistently met. This pattern increases inspection risk and liability exposure." },
      { t: "Supervision Ratios", d: "CQC standards require enhanced supervision for high-risk environments. Current 1:8 ratio on night shifts falls short of the 1:6 recommendation, flagging potential compliance drift." },
      { t: "Documentation Delays", d: "Incident reports must be submitted within 24 hours per regulatory guidelines. Recent delays averaging 36 hours indicate a process gap requiring corrective action." },
    ],
  },
  workforce: {
    stats: { avgFatigue: 64, stress: 18, anomalies: 8, perfAlerts: 12, aiRecs: 24 },
    fatigueTrend: [{ w: "W1", v: 45 }, { w: "W2", v: 48 }, { w: "W3", v: 53 }, { w: "W4", v: 58 }, { w: "W5", v: 61 }, { w: "W6", v: 63 }, { w: "W7", v: 64 }],
    forecast: [{ w: "Current", v: 82 }, { w: "+1w", v: 79 }, { w: "+2w", v: 75 }, { w: "+3w", v: 72 }, { w: "+4w", v: 68 }],
    distribution: [
      { name: "Low (0-40)", value: 22, color: "#10b981" }, { name: "Medium (41-60)", value: 48, color: "#f59e0b" },
      { name: "High (61-80)", value: 24, color: "#ef4444" }, { name: "Critical (81+)", value: 6, color: "#991b1b" },
    ],
    staff: [
      { name: "Michael Brown", status: "Declining", tone: "red", f: 78, s: 82, a: 3, fT: "red", sT: "red", role: "Senior Officer", site: "Westminster" },
      { name: "John Smith", status: "Stable", tone: "amber", f: 62, s: 58, a: 2, fT: "amber", sT: "amber", role: "Team Leader", site: "Westminster" },
      { name: "Sarah Johnson", status: "Good", tone: "green", f: 48, s: 45, a: 1, fT: "amber", sT: "amber", role: "Officer", site: "Heathrow T5" },
    ],
    anomalies: [
      { sev: "Medium", tone: "amber", name: "John Smith", date: "24 Mar", pat: "Attendance Pattern", site: "Westminster", detail: "Three late arrivals within 10 days, departing from 18-month baseline." },
      { sev: "Low", tone: "blue", name: "Sarah Johnson", date: "23 Mar", pat: "Response Time", site: "Heathrow T5", detail: "Average incident response 4.2 min vs personal baseline 2.8 min." },
      { sev: "High", tone: "red", name: "Michael Brown", date: "22 Mar", pat: "Incident Frequency", site: "Westminster", detail: "Involved in 3 incidents this week vs avg 0.4." },
    ],
    recs: [
      { tag: "High Impact", tone: "teal", txt: "Rotate Westminster Alpha team to reduce consecutive night shifts", site: "Westminster", impact: "Projected fatigue index reduction: -14 pts in 2 weeks." },
      { tag: "Medium Impact", tone: "blue", txt: "Increase rest period for Heathrow Delta team by 4 hours", site: "Heathrow T5", impact: "Projected recovery gap closed within 1 week." },
      { tag: "High Impact", tone: "teal", txt: "Redistribute experienced staff across Olympic Park shifts", site: "Olympic Park", impact: "Projected supervision ratio: 1:6 achievable by 5 Apr." },
    ],
    files: [
      { f: "March_Rota_2026.xlsx", d: "24 Mar 2026", size: "248 KB" },
      { f: "Incident_Log_W12.pdf", d: "23 Mar 2026", size: "1.2 MB" },
      { f: "Attendance_Records.csv", d: "22 Mar 2026", size: "84 KB" },
      { f: "Safeguarding_Notes.docx", d: "21 Mar 2026", size: "162 KB" },
    ],
  },
};

const CARE: IndustryDataset = {
  overview: {
    riskScore: 58, riskDelta: "-4 vs last week",
    highRiskShifts: 7,
    complianceReadiness: 84, complianceFramework: "CQC aligned",
    fatigueIndex: 56,
    behaviouralAlerts: 5,
    safeguardingFlags: 9,
    trend: [{ d: "Mon", v: 9 }, { d: "Tue", v: 12 }, { d: "Wed", v: 10 }, { d: "Thu", v: 14 }, { d: "Fri", v: 17 }, { d: "Sat", v: 19 }, { d: "Sun", v: 13 }],
    explainTitle: "Greenfield Care Home weekend shift",
    explainBullets: [
      "Reduced weekend qualified-nurse coverage",
      "Cluster of safeguarding alerts in past 14 days",
      "Medication round delays exceeding 20 minutes",
      "Resident-to-carer ratio above CQC guidance (8:1)",
    ],
    explainConfidence: 91,
    recommendations: [
      { tone: "red", tag: "High", cat: "Safeguarding", txt: "Review Greenfield safeguarding cluster with named nurse" },
      { tone: "amber", tag: "Medium", cat: "Staffing", txt: "Recruit weekend bank nurse for Maple Lodge" },
      { tone: "amber", tag: "Medium", cat: "Medication", txt: "Audit medication round timings at Oakwood Residence" },
      { tone: "red", tag: "High", cat: "Training", txt: "Refresher dementia training across all sites" },
    ],
    weekChange: [
      { label: "Risk Score", value: "-4 pts", tone: "green" },
      { label: "Fatigue Index", value: "+5 pts", tone: "red" },
      { label: "Compliance", value: "+3 pts", tone: "green" },
    ],
  },
  heatmap: [[78, 65, 58, 72, 81], [52, 48, 55, 60, 58], [62, 70, 68, 65, 72], [44, 48, 42, 50, 55]],
  rotaRisk: {
    stats: { highRisk: 7, avgFatigue: 52, nightShifts: 32, totalStaff: 98 },
    shifts: [
      { tone: "red", site: "Greenfield Care Home", team: "Care Team A", date: "Sat 23 Mar", time: "20:00-08:00", risk: 81, staff: 4, fatigue: 68, notes: "Weekend short-staffing; only 1 qualified nurse on duty." },
      { tone: "amber", site: "Maple Lodge", team: "Care Team B", date: "Fri 22 Mar", time: "07:00-19:00", risk: 64, staff: 6, fatigue: 52, notes: "High-dependency wing; medication rounds tight." },
      { tone: "green", site: "Oakwood Residence", team: "Care Team C", date: "Mon 18 Mar", time: "07:00-19:00", risk: 48, staff: 8, fatigue: 38, notes: "Stable; full establishment." },
      { tone: "red", site: "Greenfield Care Home", team: "Care Team D", date: "Sun 24 Mar", time: "08:00-20:00", risk: 78, staff: 5, fatigue: 64, notes: "Two carers on consecutive 12h shifts." },
      { tone: "amber", site: "Riverside Hospice", team: "Care Team E", date: "Thu 21 Mar", time: "19:00-07:00", risk: 62, staff: 4, fatigue: 58, notes: "End-of-life caseload; emotional load elevated." },
    ],
    breakdown: [
      { l: "Consecutive Shifts", v: "Medium", c: "amber", p: 55 },
      { l: "Overtime Exposure", v: "Low", c: "green", p: 30 },
      { l: "Night Work", v: "High", c: "red", p: 75 },
      { l: "Recovery Gaps", v: "Medium", c: "amber", p: 50 },
      { l: "Experience Mix", v: "Healthy", c: "green", p: 65 },
    ],
    intensity: [
      { tone: "red", site: "Greenfield Care Home", n: 6, delta: "+2 vs prior" },
      { tone: "amber", site: "Maple Lodge", n: 3, delta: "0 vs prior" },
      { tone: "green", site: "Oakwood Residence", n: 1, delta: "-2 vs prior" },
    ],
    experienceMix: [
      { label: "Senior Nurse (5+ years)", pct: "28%" },
      { label: "Experienced Carer (2-5 years)", pct: "47%" },
      { label: "Junior Carer (<2 years)", pct: "25%" },
    ],
  },
  compliance: {
    posture: [{ w: "W1", v: 78 }, { w: "W2", v: 80 }, { w: "W3", v: 82 }, { w: "W4", v: 81 }, { w: "W5", v: 83 }, { w: "W6", v: 84 }, { w: "W7", v: 84 }],
    drivers: [
      { name: "Safeguarding Alerts", v: 26 }, { name: "Medication Errors", v: 18 },
      { name: "Care Plan Updates", v: 14 }, { name: "Resident Ratio", v: 22 },
      { name: "Training Compliance", v: 10 }, { name: "Documentation", v: 6 },
    ],
    sites: [
      { s: "Greenfield Care Home", o: "74%", oT: "amber", sia: "—", cqc: "74%", t: "down", details: "Safeguarding cluster needs root-cause review." },
      { s: "Maple Lodge", o: "86%", oT: "teal", sia: "—", cqc: "86%", t: "up", details: "Recent CQC visit feedback positive." },
      { s: "Oakwood Residence", o: "90%", oT: "teal", sia: "—", cqc: "90%", t: "up", details: "Outstanding rating maintained." },
      { s: "Riverside Hospice", o: "82%", oT: "teal", sia: "—", cqc: "82%", t: "stable", details: "Documentation timely; ratios within range." },
    ],
    actions: [
      { tag: "In Progress", tone: "blue", txt: "Roll out new safeguarding triage workflow", who: "A. Patel", due: "Due: 30 Mar 2026" },
      { tag: "Planned", tone: "amber", txt: "Recruit weekend bank nurse pool", who: "M. Khan", due: "Due: 20 Apr 2026" },
      { tag: "Completed", tone: "teal", txt: "Updated medication competency assessments", who: "S. Wright", due: "Due: 10 Mar 2026" },
      { tag: "In Progress", tone: "blue", txt: "Dementia care refresher across all sites", who: "T. Owens", due: "Due: 8 Apr 2026" },
    ],
    signals: [
      { sev: "High", tone: "red", cat: "Safeguarding", title: "Safeguarding cluster at Greenfield", site: "Greenfield Care Home", detail: "4 alerts in 14 days; pattern review recommended." },
      { sev: "Medium", tone: "amber", cat: "Medication", title: "Medication round delays", site: "Maple Lodge", detail: "Evening rounds averaging 22 mins late." },
      { sev: "Medium", tone: "amber", cat: "Training", title: "Dementia training overdue", site: "Greenfield Care Home", detail: "7 staff overdue refresher training." },
    ],
    audit: [
      { t: "Acknowledged safeguarding alert at Greenfield", who: "A. Patel", when: "24 Mar 11:08" },
      { t: "Generated CQC readiness report", who: "System", when: "23 Mar 09:00" },
      { t: "Updated medication competencies", who: "S. Wright", when: "22 Mar 15:30" },
      { t: "Closed action: weekend cover review", who: "M. Khan", when: "21 Mar 10:14" },
    ],
    explain: [
      { t: "Greenfield Safeguarding", d: "A cluster of safeguarding alerts within a 14-day window typically signals a systemic issue: staffing, training, or environment. CQC will scrutinise pattern and corrective action." },
      { t: "Medication Timing", d: "Late medication rounds reduce therapeutic efficacy and risk regulatory citation. Pattern analysis points to handover bottlenecks at shift change." },
      { t: "Training Compliance", d: "Overdue mandatory training is a Key Line of Enquiry under CQC's Safe domain. Resolution within 30 days mitigates risk." },
    ],
  },
  workforce: {
    stats: { avgFatigue: 56, stress: 14, anomalies: 5, perfAlerts: 7, aiRecs: 16 },
    fatigueTrend: [{ w: "W1", v: 50 }, { w: "W2", v: 52 }, { w: "W3", v: 54 }, { w: "W4", v: 55 }, { w: "W5", v: 55 }, { w: "W6", v: 56 }, { w: "W7", v: 56 }],
    forecast: [{ w: "Current", v: 74 }, { w: "+1w", v: 72 }, { w: "+2w", v: 71 }, { w: "+3w", v: 69 }, { w: "+4w", v: 66 }],
    distribution: [
      { name: "Low (0-40)", value: 30, color: "#10b981" }, { name: "Medium (41-60)", value: 52, color: "#f59e0b" },
      { name: "High (61-80)", value: 14, color: "#ef4444" }, { name: "Critical (81+)", value: 4, color: "#991b1b" },
    ],
    staff: [
      { name: "Priya Shah", status: "Declining", tone: "red", f: 74, s: 70, a: 2, fT: "red", sT: "red", role: "Senior Carer", site: "Greenfield Care Home" },
      { name: "Daniel O'Connor", status: "Stable", tone: "amber", f: 58, s: 55, a: 1, fT: "amber", sT: "amber", role: "Nurse", site: "Maple Lodge" },
      { name: "Aisha Khan", status: "Good", tone: "green", f: 42, s: 38, a: 0, fT: "green", sT: "green", role: "Carer", site: "Oakwood Residence" },
    ],
    anomalies: [
      { sev: "High", tone: "red", name: "Priya Shah", date: "24 Mar", pat: "Sickness Pattern", site: "Greenfield Care Home", detail: "4 short-notice absences in 30 days." },
      { sev: "Medium", tone: "amber", name: "Daniel O'Connor", date: "23 Mar", pat: "Medication Errors", site: "Maple Lodge", detail: "Two near-miss medication events flagged." },
      { sev: "Low", tone: "blue", name: "Aisha Khan", date: "22 Mar", pat: "Documentation Lag", site: "Oakwood Residence", detail: "Care notes filed >2h late twice this week." },
    ],
    recs: [
      { tag: "High Impact", tone: "teal", txt: "Add weekend qualified nurse cover at Greenfield", site: "Greenfield Care Home", impact: "Projected safeguarding alerts: -60% within 4 weeks." },
      { tag: "Medium Impact", tone: "blue", txt: "Pair junior carers with senior mentors at Maple Lodge", site: "Maple Lodge", impact: "Projected medication errors: -35%." },
      { tag: "High Impact", tone: "teal", txt: "Redesign handover protocol across all sites", site: "All Sites", impact: "Projected late-round reduction: 70%." },
    ],
    files: [
      { f: "Care_Rota_Mar26.xlsx", d: "24 Mar 2026", size: "210 KB" },
      { f: "Safeguarding_W12.pdf", d: "23 Mar 2026", size: "780 KB" },
      { f: "Medication_Audit.csv", d: "22 Mar 2026", size: "62 KB" },
      { f: "Care_Plan_Reviews.docx", d: "21 Mar 2026", size: "144 KB" },
    ],
  },
};

const FM: IndustryDataset = {
  overview: {
    riskScore: 49, riskDelta: "+2 vs last week",
    highRiskShifts: 5,
    complianceReadiness: 81, complianceFramework: "ISO 45001 aligned",
    fatigueIndex: 42,
    behaviouralAlerts: 3,
    safeguardingFlags: 1,
    trend: [{ d: "Mon", v: 6 }, { d: "Tue", v: 9 }, { d: "Wed", v: 11 }, { d: "Thu", v: 8 }, { d: "Fri", v: 12 }, { d: "Sat", v: 7 }, { d: "Sun", v: 5 }],
    explainTitle: "The Shard FM out-of-hours maintenance",
    explainBullets: [
      "Two engineers working solo on high-risk plant",
      "Permit-to-work backlog at 11 items",
      "Lift maintenance window overrunning by 35%",
      "BMS alarms snoozed > regulatory threshold",
    ],
    explainConfidence: 83,
    recommendations: [
      { tone: "red", tag: "High", cat: "Safety", txt: "Enforce two-person rule on Shard plant maintenance" },
      { tone: "amber", tag: "Medium", cat: "Permits", txt: "Clear permit-to-work backlog across all towers" },
      { tone: "amber", tag: "Medium", cat: "Asset", txt: "Service review for Battersea Estate HVAC plant" },
      { tone: "red", tag: "High", cat: "Compliance", txt: "Reset BMS alarm escalation thresholds" },
    ],
    weekChange: [
      { label: "Risk Score", value: "+2 pts", tone: "amber" },
      { label: "Fatigue Index", value: "-1 pt", tone: "green" },
      { label: "Compliance", value: "+1 pt", tone: "green" },
    ],
  },
  heatmap: [[68, 55, 48, 72, 60], [42, 38, 45, 50, 48], [58, 65, 62, 60, 68], [38, 42, 35, 45, 40]],
  rotaRisk: {
    stats: { highRisk: 5, avgFatigue: 44, nightShifts: 18, totalStaff: 76 },
    shifts: [
      { tone: "red", site: "The Shard FM", team: "Plant Team A", date: "Thu 21 Mar", time: "22:00-06:00", risk: 78, staff: 3, fatigue: 64, notes: "Solo working on chiller plant — violates two-person rule." },
      { tone: "amber", site: "Liverpool St Tower", team: "Engineering B", date: "Fri 22 Mar", time: "06:00-14:00", risk: 60, staff: 5, fatigue: 48, notes: "Lift maintenance overlapping with peak occupancy." },
      { tone: "green", site: "Battersea Estate", team: "FM Team C", date: "Mon 18 Mar", time: "08:00-16:00", risk: 42, staff: 8, fatigue: 36, notes: "Within all guidelines." },
      { tone: "red", site: "Manchester Spinningfields", team: "Night Team D", date: "Sat 23 Mar", time: "20:00-04:00", risk: 75, staff: 4, fatigue: 58, notes: "Permit-to-work backlog blocking scheduled tasks." },
    ],
    breakdown: [
      { l: "Consecutive Shifts", v: "Low", c: "green", p: 30 },
      { l: "Overtime Exposure", v: "Medium", c: "amber", p: 55 },
      { l: "Night Work", v: "Medium", c: "amber", p: 50 },
      { l: "Recovery Gaps", v: "Low", c: "green", p: 25 },
      { l: "Lone Working", v: "High", c: "red", p: 78 },
    ],
    intensity: [
      { tone: "amber", site: "The Shard FM", n: 4, delta: "+1 vs prior" },
      { tone: "green", site: "Liverpool St Tower", n: 2, delta: "0 vs prior" },
      { tone: "green", site: "Battersea Estate", n: 1, delta: "-1 vs prior" },
    ],
    experienceMix: [
      { label: "Master Engineer (5+ years)", pct: "35%" },
      { label: "Engineer (2-5 years)", pct: "45%" },
      { label: "Apprentice (<2 years)", pct: "20%" },
    ],
  },
  compliance: {
    posture: [{ w: "W1", v: 76 }, { w: "W2", v: 77 }, { w: "W3", v: 79 }, { w: "W4", v: 80 }, { w: "W5", v: 80 }, { w: "W6", v: 81 }, { w: "W7", v: 81 }],
    drivers: [
      { name: "Permit Backlog", v: 24 }, { name: "Lone Working", v: 26 },
      { name: "Asset Servicing", v: 18 }, { name: "BMS Alarms", v: 14 },
      { name: "Statutory Inspections", v: 10 }, { name: "Documentation", v: 6 },
    ],
    sites: [
      { s: "The Shard FM", o: "76%", oT: "amber", sia: "—", cqc: "—", t: "stable", details: "Permit backlog dragging score; lone-working violations rising." },
      { s: "Liverpool St Tower", o: "84%", oT: "teal", sia: "—", cqc: "—", t: "up", details: "Strong service contracts and SLA adherence." },
      { s: "Battersea Estate", o: "88%", oT: "teal", sia: "—", cqc: "—", t: "up", details: "Best practice across statutory inspections." },
      { s: "Manchester Spinningfields", o: "78%", oT: "amber", sia: "—", cqc: "—", t: "stable", details: "Documentation lag on planned preventative maintenance." },
    ],
    actions: [
      { tag: "In Progress", tone: "blue", txt: "Clear permit-to-work backlog at the Shard", who: "G. Patel", due: "Due: 28 Mar 2026" },
      { tag: "Planned", tone: "amber", txt: "Replace ageing chiller units at Battersea", who: "F. Adeyemi", due: "Due: 30 Apr 2026" },
      { tag: "Completed", tone: "teal", txt: "Refreshed lone-working policy", who: "L. Chen", due: "Due: 10 Mar 2026" },
      { tag: "In Progress", tone: "blue", txt: "Recalibrate BMS alarm thresholds", who: "S. Allen", due: "Due: 12 Apr 2026" },
    ],
    signals: [
      { sev: "High", tone: "red", cat: "Lone Working", title: "Solo engineer on high-risk plant", site: "The Shard FM", detail: "Three breaches of two-person rule in 14 days." },
      { sev: "Medium", tone: "amber", cat: "Permits", title: "Permit-to-work backlog", site: "The Shard FM", detail: "11 permits pending > 5 days." },
      { sev: "Medium", tone: "amber", cat: "Asset", title: "HVAC service overdue", site: "Battersea Estate", detail: "Two chillers > 30 days past PPM date." },
    ],
    audit: [
      { t: "Acknowledged lone-working alert at Shard", who: "G. Patel", when: "24 Mar 09:42" },
      { t: "Generated ISO 45001 readiness pack", who: "System", when: "23 Mar 08:00" },
      { t: "Closed permit batch 14-19", who: "F. Adeyemi", when: "22 Mar 14:10" },
      { t: "Updated BMS escalation matrix", who: "S. Allen", when: "21 Mar 16:25" },
    ],
    explain: [
      { t: "Lone Working", d: "Solo working on high-risk plant breaches HSE guidance and ISO 45001 expectations. Risk to engineer welfare and corporate liability." },
      { t: "Permit Backlog", d: "Aged permits indicate process gaps and slow approval routing, raising the likelihood of unauthorised work." },
      { t: "Asset Servicing", d: "Overdue PPM increases plant failure risk and may invalidate insurance cover for resulting damage." },
    ],
  },
  workforce: {
    stats: { avgFatigue: 44, stress: 9, anomalies: 3, perfAlerts: 4, aiRecs: 12 },
    fatigueTrend: [{ w: "W1", v: 40 }, { w: "W2", v: 42 }, { w: "W3", v: 43 }, { w: "W4", v: 44 }, { w: "W5", v: 44 }, { w: "W6", v: 44 }, { w: "W7", v: 44 }],
    forecast: [{ w: "Current", v: 60 }, { w: "+1w", v: 58 }, { w: "+2w", v: 57 }, { w: "+3w", v: 55 }, { w: "+4w", v: 54 }],
    distribution: [
      { name: "Low (0-40)", value: 42, color: "#10b981" }, { name: "Medium (41-60)", value: 44, color: "#f59e0b" },
      { name: "High (61-80)", value: 12, color: "#ef4444" }, { name: "Critical (81+)", value: 2, color: "#991b1b" },
    ],
    staff: [
      { name: "Marcus Reid", status: "Declining", tone: "red", f: 68, s: 64, a: 2, fT: "red", sT: "amber", role: "Senior Engineer", site: "The Shard FM" },
      { name: "Helena Park", status: "Stable", tone: "amber", f: 52, s: 48, a: 1, fT: "amber", sT: "amber", role: "Engineer", site: "Liverpool St Tower" },
      { name: "Tom Walsh", status: "Good", tone: "green", f: 38, s: 35, a: 0, fT: "green", sT: "green", role: "FM Lead", site: "Battersea Estate" },
    ],
    anomalies: [
      { sev: "Medium", tone: "amber", name: "Marcus Reid", date: "24 Mar", pat: "Working Hours", site: "The Shard FM", detail: "Working hours 56h vs contracted 40h, third week running." },
      { sev: "Low", tone: "blue", name: "Helena Park", date: "23 Mar", pat: "Permit Quality", site: "Liverpool St Tower", detail: "Permit closures missing supporting photos in 2 cases." },
      { sev: "Low", tone: "blue", name: "Tom Walsh", date: "22 Mar", pat: "Schedule Adherence", site: "Battersea Estate", detail: "Two PPM tasks completed 1 day late." },
    ],
    recs: [
      { tag: "High Impact", tone: "teal", txt: "Pair-up rule for night plant maintenance at the Shard", site: "The Shard FM", impact: "Projected lone-working incidents: -100%." },
      { tag: "Medium Impact", tone: "blue", txt: "Rebalance permit approvers across regions", site: "All Sites", impact: "Projected permit cycle time: -40%." },
      { tag: "Medium Impact", tone: "blue", txt: "Refresh PPM schedule for Battersea chillers", site: "Battersea Estate", impact: "Projected asset uptime: +6%." },
    ],
    files: [
      { f: "FM_Rota_Mar26.xlsx", d: "24 Mar 2026", size: "180 KB" },
      { f: "Permit_Log_W12.pdf", d: "23 Mar 2026", size: "920 KB" },
      { f: "BMS_Alarms.csv", d: "22 Mar 2026", size: "48 KB" },
      { f: "PPM_Reviews.docx", d: "21 Mar 2026", size: "118 KB" },
    ],
  },
};

const DATA: Record<Industry, IndustryDataset> = {
  Security: SECURITY,
  "Social Care": CARE,
  "Facilities Management": FM,
};

export function getDataset(industry: Industry): IndustryDataset {
  return DATA[industry];
}

export function sitesForIndustry(industry: Industry): string[] {
  return SITES_BY_INDUSTRY[industry];
}

/** Narrow shifts / sites by site filter. */
export function filterBySite<T extends { site: string }>(rows: T[], site: Site): T[] {
  if (site === "All Sites") return rows;
  return rows.filter((r) => r.site === site);
}

/** Scale numeric metrics for date range. */
export function scaleMetric(v: number, d: DateRange, site: Site = "All Sites"): number {
  return Math.round(v * rangeMultiplier(d) * siteMultiplier(site));
}

export function scaleSeries<T extends { v: number }>(series: T[], d: DateRange, site: Site = "All Sites"): T[] {
  const m = rangeMultiplier(d) * siteMultiplier(site);
  return series.map((s) => ({ ...s, v: Math.round(s.v * m * 10) / 10 }));
}

/** Scale a 0-100 indicator (clamped) by site only — keeps gauges sensible across sites. */
export function shiftIndicator(v: number, site: Site): number {
  const m = siteMultiplier(site);
  return Math.max(0, Math.min(100, Math.round(v * m)));
}

