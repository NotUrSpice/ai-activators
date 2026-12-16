import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Edit3, Plus, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { curriculumService } from "@/services/curriculumService";
import type { Module } from "@/types";

export function AdminCurriculumPage() {
  const { notify } = useApp();
  const [modules, setModules] = useState<Module[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    weekNumber: 17,
    phaseNumber: "Phase IX",
    phaseTitle: "Special Topics",
    monthLabel: "Month 5 · Extension",
    title: "",
    specificLearningFocus: "",
    objective: "",
    deliverable: "",
    technologiesCsv: "Python, FastAPI",
  });

  useEffect(() => {
    let active = true;
    curriculumService.getModules().then((data) => {
      if (!active) return;
      setModules(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingModule(null);
    setForm({
      weekNumber: modules.length + 1,
      phaseNumber: "Phase VIII",
      phaseTitle: "System Design and Integration",
      monthLabel: "Month 4 · Weeks 15–16",
      title: "",
      specificLearningFocus: "",
      objective: "",
      deliverable: "",
      technologiesCsv: "Python, FastAPI, Docker",
    });
    setModalOpen(true);
  };

  const openEditModal = (mod: Module) => {
    setEditingModule(mod);
    setForm({
      weekNumber: mod.weekNumber,
      phaseNumber: mod.phaseNumber,
      phaseTitle: mod.phaseTitle,
      monthLabel: mod.monthLabel,
      title: mod.title,
      specificLearningFocus: mod.specificLearningFocus,
      objective: mod.objective,
      deliverable: mod.deliverable,
      technologiesCsv: mod.technologies.join(", "),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const technologies = form.technologiesCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingModule) {
      const updated = await curriculumService.updateModule(editingModule.id, {
        weekNumber: Number(form.weekNumber),
        phaseNumber: form.phaseNumber,
        phaseTitle: form.phaseTitle,
        monthLabel: form.monthLabel,
        title: form.title,
        specificLearningFocus: form.specificLearningFocus,
        objective: form.objective,
        deliverable: form.deliverable,
        technologies,
      });
      setModules(updated);
      notify({ title: "Module Updated", description: form.title, variant: "success" });
    } else {
      const updated = await curriculumService.addModule({
        weekNumber: Number(form.weekNumber),
        phaseNumber: form.phaseNumber,
        phaseTitle: form.phaseTitle,
        monthLabel: form.monthLabel,
        title: form.title,
        specificLearningFocus: form.specificLearningFocus,
        objective: form.objective,
        topics: [{ items: [form.specificLearningFocus || "Custom module topic"] }],
        technologies,
        practicalImplementation: ["Build representative milestone deliverable"],
        deliverable: form.deliverable,
        estimatedHours: 6,
      });
      setModules(updated);
      notify({ title: "Module Added", description: form.title, variant: "success" });
    }
    setModalOpen(false);
  };

  const handleReorder = async (id: string, dir: "up" | "down") => {
    const updated = await curriculumService.reorderModule(id, dir);
    setModules(updated);
    notify({ title: "Module Order Updated", variant: "info" });
  };

  const handleReset = async () => {
    const restored = await curriculumService.resetToSyllabusDefault();
    setModules(restored);
    notify({
      title: "Restored Authoritative Syllabus",
      description: "Reset all modules to the 16-week PDF syllabus.",
      variant: "info",
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="navy" className="mb-2">
              Curriculum CMS Simulation
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Curriculum & Milestone Management
            </h1>
            <p className="mt-1 text-sm text-[#585850]">
              Edit weekly modules, adjust deliverables, reorder sequence, or restore the canonical
              16-week syllabus.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => void handleReset()}>
              <RotateCcw className="h-3.5 w-3.5" /> Restore Default Syllabus
            </Button>
            <Button variant="primary" size="sm" onClick={openAddModal}>
              <Plus className="h-4 w-4" /> Add Module
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse border border-[#11110F]/20 bg-[#D7D4CC]" />
      ) : (
        <div className="space-y-2.5">
          {modules.map((mod, idx) => (
            <Card key={mod.id} shadow="none" borderWeight="thin" tone="surface">
              <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="dark">W{String(mod.weekNumber).padStart(2, "0")}</Badge>
                    <Badge variant="concrete">
                      {mod.phaseNumber}: {mod.phaseTitle}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#585850]">{mod.monthLabel}</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-lg font-bold">{mod.title}</h2>
                  <p className="mt-0.5 text-xs text-[#585850]">
                    <strong>Deliverable:</strong> {mod.deliverable}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={idx === 0}
                    onClick={() => void handleReorder(mod.id, "up")}
                    aria-label="Move module up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    disabled={idx === modules.length - 1}
                    onClick={() => void handleReorder(mod.id, "down")}
                    aria-label="Move module down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openEditModal(mod)}>
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingModule ? `Edit Week ${editingModule.weekNumber}` : "Add New Module"}
        subtitle="Curriculum Structure Editor (Mock)"
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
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
                Month / Span Label
              </label>
              <Input
                value={form.monthLabel}
                onChange={(e) => setForm({ ...form, monthLabel: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Phase Number
              </label>
              <Input
                value={form.phaseNumber}
                onChange={(e) => setForm({ ...form, phaseNumber: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs font-bold uppercase">
                Phase Title
              </label>
              <Input
                value={form.phaseTitle}
                onChange={(e) => setForm({ ...form, phaseTitle: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Module Title
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Specific Learning Focus
            </label>
            <Textarea
              value={form.specificLearningFocus}
              onChange={(e) => setForm({ ...form, specificLearningFocus: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">Objective</label>
            <Textarea
              value={form.objective}
              onChange={(e) => setForm({ ...form, objective: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Deliverable
            </label>
            <Input
              value={form.deliverable}
              onChange={(e) => setForm({ ...form, deliverable: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs font-bold uppercase">
              Technologies (comma separated)
            </label>
            <Input
              value={form.technologiesCsv}
              onChange={(e) => setForm({ ...form, technologiesCsv: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#11110F]/20 pt-4">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingModule ? "Save Changes" : "Create Module"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
