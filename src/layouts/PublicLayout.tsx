import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { BrandLockup } from "@/components/common/BrandMark";
import { CustomCursor } from "@/components/common/CustomCursor";
import { RoleSwitcher } from "@/components/common/RoleSwitcher";
import BubbleMenu, { type BubbleMenuItem } from "@/components/interactive/BubbleMenu";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

const ENABLE_PORTALS = import.meta.env.VITE_ENABLE_PORTALS === "true";

const BUBBLE_MENU_ITEMS: BubbleMenuItem[] = [
  {
    label: "intro",
    href: "#hero",
    ariaLabel: "Intro",
    rotation: -8,
    hoverStyles: { bgColor: "#FF5A1F", textColor: "#0B0B09" },
  },
  {
    label: "identity",
    href: "#identity",
    ariaLabel: "AI Activators Identity",
    rotation: 7,
    hoverStyles: { bgColor: "#2457FF", textColor: "#ffffff" },
  },
  {
    label: "programme",
    href: "#programme",
    ariaLabel: "The Programme",
    rotation: -6,
    hoverStyles: { bgColor: "#146C43", textColor: "#ffffff" },
  },
  {
    label: "curriculum",
    href: "#curriculum",
    ariaLabel: "Curriculum",
    rotation: 8,
    hoverStyles: { bgColor: "#E6C96C", textColor: "#0B0B09" },
  },
  {
    label: "selection",
    href: "#selection",
    ariaLabel: "Selection Process",
    rotation: -7,
    hoverStyles: { bgColor: "#7C3AED", textColor: "#ffffff" },
  },
  {
    label: "faq",
    href: "#faq",
    ariaLabel: "FAQ",
    rotation: 6,
    hoverStyles: { bgColor: "#0E7490", textColor: "#ffffff" },
  },
  {
    label: "apply",
    href: "#apply",
    ariaLabel: "Apply Now",
    rotation: -8,
    hoverStyles: { bgColor: "#FF5A1F", textColor: "#0B0B09" },
  },
];

const NAV_LINKS = [
  { label: "Programme", href: "/#programme", id: "programme" },
  { label: "Curriculum", href: "/#curriculum", id: "curriculum" },
  { label: "Selection", href: "/#selection", id: "selection" },
  { label: "FAQ", href: "/#faq", id: "faq" },
];

const MOBILE_DOCK_LINKS = [
  { label: "About", id: "programme" },
  { label: "Track", id: "curriculum" },
  { label: "Dates", id: "selection" },
  { label: "Apply", id: "apply" },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>("programme");
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
  const [dockCompact, setDockCompact] = useState(false);

  const isLanding = location.pathname === "/";

  const moveIndicatorToEl = (el: HTMLElement | null) => {
    if (!el) return;
    setIndicator({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
  };

  useEffect(() => {
    if (!isLanding) return;

    const sectionIds = ["programme", "curriculum", "selection", "faq", "apply"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          setActiveId(id);
          const matchingLink = navRef.current?.querySelector(
            `[data-nav-id="${id}"]`
          ) as HTMLElement | null;
          if (matchingLink) moveIndicatorToEl(matchingLink);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isLanding]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY && y > 120) setDockCompact(true);
      else if (y < lastY - 8) setDockCompact(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 90);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F3EFE2] text-[#0B0B09]">
      {!isLanding && <CustomCursor />}

      <header className="sticky top-0 z-40 border-b-[1.5px] border-[#F7F2E8]/20 bg-[#0B0B09]/95 text-[#F7F2E8] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            {isLanding && (
              <BubbleMenu
                items={BUBBLE_MENU_ITEMS}
                menuAriaLabel="Toggle navigation"
                menuBg="#F3EFE2"
                menuContentColor="#0B0B09"
                useFixedPosition={false}
                animationEase="back.out(1.5)"
                animationDuration={0.85}
                staggerDelay={0.14}
                onSelectItem={(item) => scrollToSection(item.href.replace(/^#/, ""))}
              />
            )}
            <Link to="/" aria-label="AI Activators Home">
              <BrandLockup dark />
            </Link>
          </div>

          {!isLanding && (
            <nav
              ref={navRef}
              className="relative hidden items-center gap-1 lg:flex"
              aria-label="Public navigation"
              onMouseLeave={() => {
                const activeLink = navRef.current?.querySelector(
                  `[data-nav-id="${activeId}"]`
                ) as HTMLElement | null;
                if (activeLink) moveIndicatorToEl(activeLink);
                else setIndicator((prev) => ({ ...prev, visible: false }));
              }}
            >
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-nav-id={item.id}
                  onMouseEnter={(e) => moveIndicatorToEl(e.currentTarget)}
                  onClick={() => scrollToSection(item.id)}
                  className="px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#F7F2E8]/70 transition-colors hover:text-[#F7F2E8]"
                >
                  {item.label}
                </button>
              ))}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#FF5A1F] transition-all duration-200 ease-out"
                style={{
                  width: `${indicator.width}px`,
                  transform: `translateX(${indicator.left}px)`,
                  opacity: indicator.visible ? 1 : 0,
                }}
              />
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {ENABLE_PORTALS && (
              <div className="hidden sm:block">
                <RoleSwitcher compact />
              </div>
            )}
            <button
              type="button"
              onClick={() => scrollToSection("apply")}
              data-cursor="OPEN"
              className="inline-flex"
            >
              <Button
                size="sm"
                variant="primary"
                className="border-[#F7F2E8] shadow-[3px_3px_0px_#F7F2E8]"
              >
                Apply Now
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Mobile Floating Dock (shrinks on scroll-down, tap active to return top) */}
      {isLanding && (
        <aside
          aria-label="Quick navigation"
          className={cn(
            "fixed bottom-3.5 left-4 right-4 z-50 border-2 border-[#F7F2E8] bg-[#0B0B09]/95 shadow-[4px_4px_0px_#FF5A1F] transition-transform duration-200 md:hidden",
            dockCompact && "translate-y-1 scale-95"
          )}
        >
          <nav className="grid grid-cols-4">
            {MOBILE_DOCK_LINKS.map((item) => {
              const active = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    } else {
                      scrollToSection(item.id);
                    }
                  }}
                  className={cn(
                    "border-r border-[#F7F2E8]/20 py-3 text-center font-mono text-[11px] font-bold uppercase tracking-wider last:border-r-0",
                    active ? "bg-[#FF5A1F] text-[#0B0B09]" : "text-[#F7F2E8]/75"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>
      )}
    </div>
  );
}
