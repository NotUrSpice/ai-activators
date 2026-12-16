import { useEffect, useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { resourceService } from "@/services/resourceService";
import type { Resource, ResourceProvider, ResourceType } from "@/types";
import { cn } from "@/utils/cn";

const PROVIDERS: ("All" | ResourceProvider)[] = [
  "All",
  "NVIDIA",
  "CS50",
  "Stanford",
  "DeepLearning.AI",
  "Coursera",
  "Hugging Face",
  "Google",
  "GitHub",
];

const TYPES: ("All" | ResourceType)[] = [
  "All",
  "Course",
  "Lecture",
  "Video",
  "Documentation",
  "Repository",
];

export function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState<"All" | ResourceProvider>("All");
  const [resourceType, setResourceType] = useState<"All" | ResourceType>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    resourceService.getResources().then((data) => {
      if (!active) return;
      setResources(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = resources.filter((r) => {
    const matchesProvider = provider === "All" || r.provider === provider;
    const matchesType = resourceType === "All" || r.type === resourceType;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.modulePhase.toLowerCase().includes(q) ||
      r.topics.some((t) => t.toLowerCase().includes(q));
    return matchesProvider && matchesType && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border-2 border-[#11110F] bg-[#FAF7EE] p-6 shadow-[4px_4px_0px_#11110F]">
        <Badge variant="blue" className="mb-2">
          Section 10 · External Learning Ecosystem
        </Badge>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight">
          Learning Resources Library
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#585850]">
          Supplementary courses, lectures, documentation, and repositories from NVIDIA, CS50,
          Stanford, DeepLearning.AI, Coursera, Hugging Face, and Google — aligned to syllabus weeks.
        </p>

        <div className="mt-5 grid gap-3 border-t border-[#11110F]/20 pt-5 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#585850]" />
            <Input
              className="pl-9"
              placeholder="Search courses, PyTorch, LangGraph, RAG, CS329Z..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={provider}
              onChange={(e) => setProvider(e.target.value as typeof provider)}
              aria-label="Filter by provider"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  Provider: {p}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value as typeof resourceType)}
              aria-label="Filter by resource type"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  Type: {t}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PROVIDERS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setProvider(p)}
              className={cn(
                "border px-2.5 py-1 font-mono text-[10px] font-bold uppercase",
                provider === p
                  ? "border-[#11110F] bg-[#FF5722] text-[#11110F]"
                  : "border-[#11110F]/35 bg-[#F3EEDF] text-[#2E302C] hover:bg-[#E6DCC5]"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse border border-[#11110F]/25 bg-[#E6DCC5]" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Matching Resources"
          description="Clear the search filter or choose another provider."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch("");
            setProvider("All");
            setResourceType("All");
          }}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res, idx) => {
            const tones = ["surface", "sage", "beige"] as const;
            return (
              <Card
                key={res.id}
                shadow="none"
                borderWeight="thin"
                tone={tones[idx % tones.length]}
                className="flex flex-col justify-between"
              >
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="dark">{res.provider}</Badge>
                    <Badge variant={res.type === "Lecture" ? "mist" : "clay"}>{res.type}</Badge>
                  </div>

                  <div className="mt-3 font-mono text-[10px] font-bold uppercase text-[#2457FF]">
                    {res.modulePhase} · {res.weekAlignment}
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold leading-snug">{res.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#585850]">{res.description}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {res.topics.map((topic) => (
                      <Badge key={topic} variant="outline" className="text-[10px]">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </CardContent>

                <div className="flex items-center justify-between border-t border-[#11110F]/20 bg-[#F3EEDF]/85 px-5 py-3">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#11110F]">
                    <BookOpen className="h-3.5 w-3.5" /> Free / Open Access
                  </span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#11110F] bg-[#FF5722] px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-[#11110F] hover:bg-[#E64A19]"
                  >
                    <span>Open Resource</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
