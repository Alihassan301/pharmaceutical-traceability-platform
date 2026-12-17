import { cn, titleCase } from "@/lib/utils";

const styles: Record<string, string> = {
  green: "bg-green-50 text-green-700 border-green-200",
  red: "bg-red-50 text-red-700 border-red-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  teal: "bg-teal-50 text-teal-700 border-teal-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
};

export function statusTone(status: string): keyof typeof styles {
  const s = status.toLowerCase();
  if (["active","delivered","received","verified","authentic","valid","signed","completed","accepted","resolved","closed","released","online","normal","distributed"].includes(s)) return "green";
  if (["recalled","quarantined","critical","cancelled","rejected","failed","invalid","expired","offline","broken_link","signature_failed","confirmed_counterfeit","class_i","danger"].includes(s)) return "red";
  if (["warning","delayed","pending","investigating","open","draft","in_transit","dispatched","ready_for_dispatch","partially_distributed","suspicious","under_investigation","pending_release","acknowledged","in_progress","class_ii","maintenance","arrived","packed","sealed"].includes(s)) return "amber";
  if (["created","generated","info","new","class_iii"].includes(s)) return "blue";
  return "slate";
}

export function Badge({ status, label, className }: { status?: string; label?: string; className?: string }) {
  const tone = statusTone(status || label || "");
  return <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", styles[tone], className)}>{label || titleCase(status || "unknown")}</span>;
}
