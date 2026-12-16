import { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { scheduleService } from "@/services/scheduleService";
import type { Session } from "@/types";
import { formatDate } from "@/utils/format";

export function AdminSchedulePage() {
  const { notify } = useApp();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Session | null>(null);

  const [form, setForm] = useState({
    blockId: "block-03",
    blockTitle: "Block 03 · Weeks 5–6 (Draft)",
    weekNumber: 5,
    title: "",
    type: "learning" as Session["type"],
    date: "2027-02-17",
    startTime: "16:30",
    endTime: "17:30",
    mode: "In-Person · CET" as Session["mode"],
    location: "CGPU Seminar Hall, CET",
    instructor: "NeuraCET Technical Team",
    description: "",
    status: "upcoming" as Session["status"],
    resourceLabel: "",
    resourceUrl: "",
  });

  useEffect(() => {
    scheduleService.getSessions().then(setSessions);
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({
      blockId: "block-03",
      blockTitle: "Block 03 · Weeks 5–6 (Published)",
      weekNumber: 5,
      title: "",
      type: "learning",
      date: "2027-02-17",
      startTime: "16:30",
      endTime: "17:30",
      mode: "In-Person · CET",
      location: "CGPU Seminar Hall, CET",
      instructor: "NeuraCET Technical Team",
      description: "",
      status: "upcoming",
      resourceLabel: "",
      resourceUrl: "",
    });
    setModalOpen(true);
  };

  const openEdit = (sess: Session) => {
    setEditing(sess);
    setForm({
      blockId: sess.blockId,
      blockTitle: sess.blockTitle,
      weekNumber: sess.weekNumber,
      title: sess.title,
      type: sess.type,
      date: sess.date,
      startTime: sess.startTime,
      endTime: sess.endTime,
      mode: sess.mode,
      location: sess.location,
      instructor: sess.instructor,
      description: sess.description,
      status: sess.status,
      resourceLabel: sess.resourceLinks[0]?.label ?? "",
      resourceUrl: sess.resourceLinks[0]?.url ?? "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resourceLinks =
      form.resourceLabel && form.resourceUrl
        ? [{ label: form.resourceLabel, url: form.resourceUrl }]
        : [];

    if (editing) {
      const updated = await scheduleService.updateSession(editing.id, {
        blockId: form.blockId,
        blockTitle: form.blockTitle,
        weekNumber: Number(form.weekNumber),
        title: form.title,
        type: form.type,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        mode: form.mode,
        location: form.location,
        instructor: form.instructor,
        description: form.description,
        status: form.status,
        resourceLinks,
      });
      setSessions(updated);
      notify({ title: "Session Updated", description: form.title, variant: "success" });
    } else {
      const updated = await scheduleService.addSession({
        blockId: form.blockId,
        blockTitle: form.blockTitle,
        weekNumber: Number(form.weekNumber),
        title: form.title,
        type: form.type,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        mode: form.mode,
        location: form.location,
        instructor: form.instructor,
        description: form.description,
        status: form.status,
        resourceLinks,
      });
      setSessions(updated);
      notify({ title: "Session Published", description: form.title, variant: "success" });
    }
    setModalOpen(false);
  };

  const handleDelete = async (sess: Session) => {
    const updated = await scheduleService.deleteSession(sess.id);
    setSessions(updated);
    notify({ title: "Session Removed", description: sess.title, variant: "info" });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="navy" className="mb-2">
              2-Week Block Timetable Manager
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Schedule Management
            </h1>
            <p className="mt-1 text-sm text-[#585850]">
              Add, edit, or remove learning and practical project-building sessions across two-week
              blocks.
            </p>
          </div>
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Session
          </Button>
        </div>
      </div>

      <Card shadow="none" borderWeight="thin" tone="surface">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#11110F]/25 bg-[#F3EEDF] font-mono text-xs font-bold uppercase">
                <th className="p-3.5">Block / Week</th>
                <th className="p-3.5">Date & Time</th>
                <th className="p-3.5">Title & Location</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((sess) => (
                <tr key={sess.id} className="border-b border-[#11110F]/15 hover:bg-[#F3EEDF]/65">
                  <td className="p-3.5 font-mono text-xs">
                    <div className="font-bold">W{String(sess.weekNumber).padStart(2, "0")}</div>
                    <div className="text-[10px] text-[#585850]">{sess.blockId}</div>
                  </td>
                  <td className="p-3.5 font-mono text-xs">
                    <div className="font-bold">{formatDate(sess.date)}</div>
                    <div className="text-[#585850]">
                      {sess.startTime}–{sess.endTime}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="font-display text-sm font-bold">{sess.title}</div>
                    <div className="text-xs text-[#585850]">{sess.location}</div>
                  </td>
                  <td className="p-3.5">
                    <Badge variant={sess.type === "learning" ? "mist" : "clay"}>
                      {sess.type.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <Badge variant={sess.status === "completed" ? "techgreen" : "ochre"}>
                      {sess.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(sess)}>
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => void handleDelete(sess)}
                        aria-label={`Delete ${sess.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Schedule Session" : "Add Schedule Session"}
        subtitle="Dynamic Two-Week Block Scheduler"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Block Title
              </label>
              <Input
                value={form.blockTitle}
                onChange={(e) => setForm({ ...form, blockTitle: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Week Number
              </label>
              <Input
                type="number"
                value={form.weekNumber}
                onChange={(e) => setForm({ ...form, weekNumber: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Session Type
              </label>
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Session["type"] })}
              >
                <option value="learning">1h Structured Learning</option>
                <option value="project_building">2h Practical Project Building</option>
                <option value="review_lab">Engineering Review Lab</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Status</label>
              <Select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Session["status"] })
                }
              >
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Date</label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block font-mono text-xs font-bold uppercase">Start</label>
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs font-bold uppercase">End</label>
                <Input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Session Title
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">Location</label>
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Instructor / Mentor
              </label>
              <Input
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Description
            </label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Resource Label (Optional)
              </label>
              <Input
                placeholder="e.g. Week 5 Notebook"
                value={form.resourceLabel}
                onChange={(e) => setForm({ ...form, resourceLabel: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Resource URL (Optional)
              </label>
              <Input
                placeholder="https://..."
                value={form.resourceUrl}
                onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#11110F]/20 pt-4">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editing ? "Update Session" : "Publish Session"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
