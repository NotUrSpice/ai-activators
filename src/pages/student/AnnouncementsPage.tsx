import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp, MailOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApp } from "@/context/AppContext";
import { announcementService } from "@/services/announcementService";
import type { Announcement } from "@/types";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

export function AnnouncementsPage() {
  const { student, notify } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    announcementService.getAnnouncements(false).then((data) => {
      if (!active) return;
      setAnnouncements(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleRead = async (item: Announcement, markRead: boolean) => {
    const updated = await announcementService.toggleRead(item.id, student.id, markRead);
    setAnnouncements(updated.filter((a) => a.published));
    notify({
      title: markRead ? "Marked as Read" : "Marked as Unread",
      variant: "info",
    });
  };

  const handleRowClick = async (item: Announcement) => {
    const opening = expandedId !== item.id;
    setExpandedId(opening ? item.id : null);
    if (opening && !item.readByIds.includes(student.id)) {
      const updated = await announcementService.toggleRead(item.id, student.id, true);
      setAnnouncements(updated.filter((a) => a.published));
    }
  };

  const filtered = announcements.filter(
    (a) => categoryFilter === "All" || a.category === categoryFilter
  );

  const unreadCount = announcements.filter((a) => !a.readByIds.includes(student.id)).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="orange" className="mb-2">
              Cohort Notices · {unreadCount} Unread
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Announcements
            </h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", "Schedule", "Screening", "Curriculum", "Operations"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "border px-3 py-1.5 font-mono text-[11px] font-bold uppercase",
                  categoryFilter === cat
                    ? "border-[#11110F] bg-[#2457FF] text-[#F3EEDF]"
                    : "border-[#11110F]/35 bg-[#F3EEDF] text-[#11110F] hover:bg-[#E6DCC5]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isRead = item.readByIds.includes(student.id);
            const isExpanded = expandedId === item.id;
            return (
              <Card
                key={item.id}
                shadow={isRead ? "none" : "subtle"}
                borderWeight={isRead ? "thin" : "thick"}
                tone={isRead ? "surface" : "beige"}
              >
                <button
                  type="button"
                  onClick={() => void handleRowClick(item)}
                  aria-expanded={isExpanded}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-[#F3EEDF]/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{item.category}</Badge>
                      <span className="font-mono text-xs text-[#585850]">
                        {formatDate(item.date)}
                      </span>
                      {!isRead && <Badge variant="ochre">Unread</Badge>}
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-[#11110F]">
                      {item.title}
                    </h2>
                  </div>
                  <span className="shrink-0 text-[#585850]">
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="border-t border-[#11110F]/20 bg-[#FAF7EE] px-4 py-4">
                    <p className="text-sm font-medium leading-relaxed text-[#11110F]">
                      {item.content}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#11110F]/15 pt-3">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            item.priority === "urgent"
                              ? "orange"
                              : item.priority === "high"
                              ? "blue"
                              : "default"
                          }
                        >
                          {item.priority}
                        </Badge>
                        <span className="font-mono text-[11px] font-semibold text-[#585850]">
                          Posted by {item.author}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleToggleRead(item, !isRead)}
                      >
                        {isRead ? (
                          <>
                            <MailOpen className="h-3.5 w-3.5" /> Mark Unread
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" /> Mark Read
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
