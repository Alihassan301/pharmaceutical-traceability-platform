"use client";
import { useMemo, useState } from "react";
import { useDb } from "@/stores/db";
import { PageHeader } from "@/components/common/page";
import { Card, CardContent } from "@/components/common/card";
import { Badge } from "@/components/common/badge";
import { Button } from "@/components/common/button";
import { Select } from "@/components/common/input";
import { formatDateTime } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";

export default function NotificationsPage() {
  const notifications = useDb((s) => s.notifications);
  const markRead = useDb((s) => s.markNotificationRead);
  const markAll = useDb((s) => s.markAllNotificationsRead);
  const [type, setType] = useState("all");
  const [read, setRead] = useState("all");
  const filtered = useMemo(() => notifications.filter((n) => (type === "all" || n.type === type) && (read === "all" || (read === "unread" ? !n.read : n.read))), [notifications, type, read]);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" description="System alerts for recalls, excursions, custody, and verification events." action={<Button variant="outline" onClick={markAll}><CheckCheck size={16}/> Mark all read</Button>} />
      <div className="flex flex-col sm:flex-row gap-2">
        <Select value={type} onChange={e=>setType(e.target.value)} className="sm:w-44"><option value="all">All types</option>{["recall","excursion","custody","verification","system","security"].map(t=><option key={t} value={t}>{t}</option>)}</Select>
        <Select value={read} onChange={e=>setRead(e.target.value)} className="sm:w-40"><option value="all">All</option><option value="unread">Unread ({unread})</option><option value="read">Read</option></Select>
      </div>
      <div className="space-y-3">
        {filtered.map((n) => (
          <Card key={n.id} className={n.read ? "opacity-80" : "border-teal-200 bg-teal-50/20"}>
            <CardContent className="p-4 flex items-start gap-3">
              <div className={`mt-0.5 h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${n.type==="recall"||n.type==="security"?"bg-red-100 text-red-700":n.type==="excursion"?"bg-amber-100 text-amber-700":"bg-teal-100 text-teal-700"}`}><Bell size={16} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="font-medium text-slate-900">{n.title}</p><p className="text-sm text-slate-600 mt-0.5">{n.message}</p></div>
                  <div className="flex items-center gap-2 shrink-0"><Badge status={n.type === "recall" ? "critical" : n.type === "excursion" ? "warning" : "info"} label={n.type} />{!n.read && <Button size="sm" variant="ghost" onClick={()=>markRead(n.id)}>Mark read</Button>}</div>
                </div>
                <p className="text-xs text-slate-400 mt-2">{formatDateTime(n.createdAt)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && <Card><CardContent className="p-10 text-center text-slate-500">No notifications match the selected filters.</CardContent></Card>}
      </div>
    </div>
  );
}
