import { useNavigate } from "react-router-dom";
import { Globe, GraduationCap, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { UserRole } from "@/types";
import { cn } from "@/utils/cn";

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  shortLabel: string;
  route: string;
  icon: typeof Globe;
}[] = [
  { role: "public", label: "Public Site", shortLabel: "Public", route: "/", icon: Globe },
  {
    role: "student",
    label: "Student Portal",
    shortLabel: "Student",
    route: "/student",
    icon: GraduationCap,
  },
  {
    role: "admin",
    label: "Coordinator",
    shortLabel: "Admin",
    route: "/admin",
    icon: ShieldCheck,
  },
];

export function RoleSwitcher({ compact = false }: { compact?: boolean }) {
  const { role, setRole, notify } = useApp();
  const navigate = useNavigate();

  const handleSwitch = (option: (typeof ROLE_OPTIONS)[number]) => {
    if (option.role !== role) {
      setRole(option.role);
      notify({
        title: `Switched to ${option.label}`,
        description: "Frontend demo role state updated.",
        variant: "info",
      });
    }
    navigate(option.route);
  };

  return (
    <div
      className="inline-flex items-center border-[1.5px] border-[#11110F] bg-[#E6DCC5] p-0.5"
      role="group"
      aria-label="Demo role switcher"
    >
      {ROLE_OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = role === option.role;
        return (
          <button
            key={option.role}
            type="button"
            onClick={() => handleSwitch(option)}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors",
              active
                ? option.role === "admin"
                  ? "bg-[#2457FF] text-[#F3EEDF]"
                  : "bg-[#FF5722] text-[#11110F]"
                : "text-[#2E302C] hover:bg-[#FAF7EE]"
            )}
            title={`Switch to ${option.label} (Mock Mode)`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{compact ? option.shortLabel : option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
