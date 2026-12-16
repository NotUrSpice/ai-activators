import { useEffect, useState } from "react";
import { Bell, Check, MailOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { useApp } from "@/context/AppContext";
import { announcementService } from "@/services/announcementService";
import type { Announcement } from "@/types";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

export function AnnouncementsPage() {
  const { student, notify } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeItem, setActiveItem] = useState<Announcement | null>(null);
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
    if (activeItem?.id === item.id) {
      const refreshed = updated.find((a) => a.id === item.id) ?? null;
      setActiveItem(refreshed);
    }
    notify({
      title: markRead ? "Marked as Read" : "Marked as Unread",
      variant: "info",
    });
  };

  const openModal = async (item: Announcement) => {
    setActiveItem(item);
    if (!item.readByIds.includes(student.id)) {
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
            <p className="mt-1 text-sm text-[#585850]">
              Official updates on two-week schedule blocks, screening windows, and syllabus notes.
            </p>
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
        <div className="space-y-4">
          {filtered.map((item) => {
            const isRead = item.readByIds.includes(student.id);
            return (
              <Card
                key={item.id}
                shadow={isRead ? "none" : "subtle"}
                borderWeight={isRead ? "thin" : "thick"}
                tone={isRead ? "surface" : "beige"}
              >
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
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
                      <Badge variant="outline">{item.category}</Badge>
                      {!isRead && <Badge variant="ochre">Unread</Badge>}
                    </div>
                    <span className="font-mono text-xs text-[#585850]">
                      {formatDate(item.date)}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#585850]">{item.summary}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#11110F]/20 pt-3">
                    <span className="font-mono text-[11px] font-semibold text-[#585850]">
                      Posted by {item.author}
                    </span>
                    <div className="flex items-center gap-2">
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
                      <Button size="sm" variant="primary" onClick={() => void openModal(item)}>
                        Read Full Notice
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title ?? ""}
        subtitle={
          activeItem ? `${activeItem.category} · ${formatDate(activeItem.date)}` : undefined
        }
      >
        {activeItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge
                variant={
                  activeItem.priority === "urgent"
                    ? "orange"
                    : activeItem.priority === "high"
                    ? "blue"
                    : "default"
                }
              >
                Priority: {activeItem.priority}
              </Badge>
              <Badge variant="outline">By {activeItem.author}</Badge>
            </div>
            <p className="text-sm leading-relaxed text-[#11110F]">{activeItem.content}</p>
            <div className="flex items-center gap-2 border-t border-[#11110F]/20 pt-3 font-mono text-xs text-[#2E302C]">
              <Bell className="h-4 w-4 text-[#FF5722]" />
              <span>Notice marked as read in your local demo state.</span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
