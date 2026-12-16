import { useEffect, useState } from "react";
import { ExternalLink, FolderGit2 } from "lucide-react";
import { TagRow } from "@/components/common/TagRow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { projectService } from "@/services/projectService";
import type { Project } from "@/types";
import { cn } from "@/utils/cn";

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | Project["status"]>("all");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    projectService.getProjects().then((data) => {
      if (!active) return;
      setProjects(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = projects.filter((p) => statusFilter === "all" || p.status === statusFilter);

  const statusBadge = (status: Project["status"]) => {
    if (status === "deployed") return <Badge variant="techgreen">Deployed</Badge>;
    if (status === "in_progress") return <Badge variant="ochre">In Progress</Badge>;
    return <Badge variant="lavender">Prototype</Badge>;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Badge variant="orange" className="mb-2">
              Build-First Showcase
            </Badge>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
              Cohort & Club Projects
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Projects" },
              { id: "deployed", label: "Deployed" },
              { id: "in_progress", label: "In Progress" },
              { id: "prototype", label: "Prototype" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id as typeof statusFilter)}
                className={cn(
                  "border px-3 py-1.5 font-mono text-xs font-bold uppercase",
                  statusFilter === item.id
                    ? "border-[#11110F] bg-[#2457FF] text-[#F3EEDF]"
                    : "border-[#11110F]/35 bg-[#F3EEDF] text-[#11110F] hover:bg-[#E6DCC5]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => (
            <Card
              key={proj.id}
              shadow={proj.featured ? "subtle" : "none"}
              borderWeight={proj.featured ? "thick" : "thin"}
              tone={proj.featured ? "surface" : "cream"}
              onClick={() => setActiveProject(proj)}
              className="brutal-interactive flex cursor-pointer flex-col justify-between"
            >
              <CardContent className="p-5">
                {/* 1. Top category/phase badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="dark">{proj.phaseTag}</Badge>
                    {statusBadge(proj.status)}
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase text-[#2457FF]">
                    Details ↗
                  </span>
                </div>

                {/* 2. Title + single-line truncated summary */}
                <h2 className="mt-3 font-display text-xl font-bold uppercase leading-tight">
                  {proj.title}
                </h2>
                <p className="mt-1.5 line-clamp-1 text-xs text-[#585850]">
                  {proj.tagline} — {proj.description}
                </p>

                {/* 3. Single non-wrapping row of up to 3 tags + overflow pill */}
                <TagRow tags={proj.techStack} className="mt-4" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Unified Details Modal */}
      <Dialog
        open={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.title ?? ""}
        subtitle={
          activeProject ? `${activeProject.category} · ${activeProject.phaseTag}` : undefined
        }
      >
        {activeProject && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {statusBadge(activeProject.status)}
              <Badge variant="outline">{activeProject.category}</Badge>
            </div>

            <div className="font-mono text-xs font-bold uppercase text-[#2457FF]">
              {activeProject.tagline}
            </div>

            <p className="text-sm leading-relaxed text-[#2E302C]">{activeProject.description}</p>

            <div className="border border-[#11110F]/25 bg-[#F3EEDF] p-4">
              <div className="font-mono text-xs font-bold uppercase text-[#2457FF]">
                Team Members
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeProject.teamMembers.map((member) => (
                  <Badge key={member} variant="dark">
                    {member}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 font-mono text-xs font-bold uppercase text-[#9A2E07]">
                Technology Stack
              </div>
              <div className="flex flex-wrap gap-2">
                {activeProject.techStack.map((t) => (
                  <Badge key={t} variant="beige">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#11110F]/20 pt-4">
              <a href={activeProject.githubUrl} target="_blank" rel="noreferrer">
                <Button variant="dark" size="sm">
                  <FolderGit2 className="h-4 w-4" />
                  Inspect GitHub Repository
                </Button>
              </a>
              {activeProject.demoUrl && (
                <a href={activeProject.demoUrl} target="_blank" rel="noreferrer">
                  <Button variant="primary" size="sm">
                    Open Live Demo
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
