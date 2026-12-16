import { useEffect, useState } from "react";
import { Edit3, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { announcementService } from "@/services/announcementService";
import type { Announcement } from "@/types";
import { formatDate } from "@/utils/format";

export function AdminAnnouncementsPage() {
  const { notify } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);

  const [form, setForm] = useState({
    title: "",
    summary: "",
    content: "",
    date: new Date().toISOString().slice(0, 10),
    category: "Schedule" as Announcement["category"],
    priority: "normal" as Announcement["priority"],
    published: true,
    author: "NeuraCET × CGPU SW Coordination",
  });

  useEffect(() => {
    announcementService.getAnnouncements(true).then(setAnnouncements);
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: "",
      summary: "",
      content: "",
      date: new Date().toISOString().slice(0, 10),
      category: "Schedule",
      priority: "normal",
      published: true,
      author: "NeuraCET × CGPU SW Coordination",
    });
    setModalOpen(true);
  };

  const openEdit = (ann: Announcement) => {
    setEditing(ann);
    setForm({
      title: ann.title,
      summary: ann.summary,
      content: ann.content,
      date: ann.date,
      category: ann.category,
      priority: ann.priority,
      published: ann.published,
      author: ann.author,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const updated = await announcementService.updateAnnouncement(editing.id, form);
      setAnnouncements(updated);
      notify({ title: "Announcement Updated", description: form.title, variant: "success" });
    } else {
      const updated = await announcementService.createAnnouncement(form);
      setAnnouncements(updated);
      notify({
        title: form.published ? "Announcement Published" : "Draft Saved",
        description: form.title,
        variant: "success",
      });
    }
    setModalOpen(false);
  };

  const togglePublish = async (ann: Announcement) => {
    const updated = await announcementService.updateAnnouncement(ann.id, {
      published: !ann.published,
    });
    setAnnouncements(updated);
    notify({
      title: !ann.published ? "Notice Published" : "Moved to Drafts",
      variant: "info",
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="navy" className="mb-2">
              Communications Desk
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Announcements Manager
            </h1>
            <p className="mt-1 text-sm text-[#585850]">
              Create, edit, prioritize, and publish notices visible in the Student Portal.
            </p>
          </div>
          <Button variant="primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Create Announcement
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {announcements.map((ann) => (
          <Card key={ann.id} shadow="none" borderWeight="thin" tone="surface">
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      ann.priority === "urgent"
                        ? "orange"
                        : ann.priority === "high"
                        ? "blue"
                        : "default"
                    }
                  >
                    {ann.priority}
                  </Badge>
                  <Badge variant="outline">{ann.category}</Badge>
                  <Badge variant={ann.published ? "techgreen" : "ochre"}>
                    {ann.published ? "Published" : "Draft"}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#585850]">
                    {formatDate(ann.date)}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold">{ann.title}</h2>
                <p className="mt-1 text-xs text-[#585850]">{ann.summary}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => void togglePublish(ann)}>
                  {ann.published ? "Unpublish" : "Publish"}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(ann)}>
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Announcement" : "Create Announcement"}
        subtitle="Cohort Notice Publisher"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">Title</label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Category</label>
              <Select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as Announcement["category"] })
                }
              >
                <option value="Schedule">Schedule</option>
                <option value="Screening">Screening</option>
                <option value="Curriculum">Curriculum</option>
                <option value="Operations">Operations</option>
                <option value="Project">Project</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Priority</label>
              <Select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as Announcement["priority"] })
                }
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Status</label>
              <Select
                value={form.published ? "published" : "draft"}
                onChange={(e) => setForm({ ...form, published: e.target.value === "published" })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">Summary</label>
            <Input
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Full Notice Content
            </label>
            <Textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#11110F]/20 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editing ? "Save Changes" : "Save Notice"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
