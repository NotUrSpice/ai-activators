import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import type { Module } from "@/types";

export function ModuleDetailDialog({
  module,
  onClose,
}: {
  module: Module | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={Boolean(module)}
      onClose={onClose}
      title={module?.title ?? ""}
      subtitle={
        module
          ? `Week ${String(module.weekNumber).padStart(2, "0")} · ${module.phaseNumber}: ${
              module.phaseTitle
            }`
          : undefined
      }
    >
      {module && (
        <div className="space-y-4">
          <div className="border border-[#11110F]/25 bg-[#F3EEDF] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2457FF]">
              Learning Objective
            </div>
            <p className="mt-1 text-sm font-semibold text-[#11110F]">{module.objective}</p>
          </div>

          <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-4">
            <div className="mb-2 font-mono text-xs font-bold uppercase text-[#FF5722]">
              Syllabus Topics
            </div>
            <div className="space-y-3">
              {module.topics.map((group, idx) => (
                <div key={idx}>
                  {group.groupTitle && (
                    <div className="mb-1 font-mono text-[11px] font-bold uppercase text-[#11110F]">
                      {group.groupTitle}
                    </div>
                  )}
                  <ul className="grid gap-1.5 text-xs text-[#2E302C] sm:grid-cols-2">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#FF5722]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#11110F]/25 bg-[#FAF7EE] p-4">
            <div className="mb-2 font-mono text-xs font-bold uppercase text-[#2457FF]">
              Practical Implementation
            </div>
            <ul className="space-y-1.5 text-xs font-medium text-[#2E302C]">
              {module.practicalImplementation.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2457FF]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#11110F]/35 bg-[#E6DCC5] p-4">
            <div className="font-mono text-[10px] font-bold uppercase text-[#9A2E07]">
              Weekly Deliverable
            </div>
            <p className="mt-1 text-sm font-bold text-[#11110F]">{module.deliverable}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {module.technologies.map((tech) => (
                <Badge key={tech} variant="outline" className="text-[10px]">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          {module.scopeLimitation && (
            <div className="flex items-start gap-2 border border-[#11110F]/35 bg-[#E6C96C]/45 p-3 text-xs text-[#11110F]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Scope Limitation:</strong> {module.scopeLimitation}
              </span>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
