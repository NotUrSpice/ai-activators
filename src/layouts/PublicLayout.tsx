import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLockup } from "@/components/common/BrandMark";
import { RoleSwitcher } from "@/components/common/RoleSwitcher";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Journey", href: "/#journey" },
  { label: "Curriculum", href: "/#curriculum" },
  { label: "Selection", href: "/#selection" },
  { label: "Dates", href: "/#dates" },
  { label: "FAQ", href: "/#faq" },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    const hash = href.split("#")[1];
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        if (hash) {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        }
      }, 80);
      return;
    }
    if (hash) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEDF] text-[#11110F]">
      <header className="sticky top-0 z-40 border-b-2 border-[#11110F] bg-[#F3EEDF]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" aria-label="AI Activators Home">
            <BrandLockup />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Public navigation">
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleAnchorClick(item.href)}
                className="border border-transparent px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#11110F] transition-colors hover:border-[#11110F]/40 hover:bg-[#E6DCC5]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <RoleSwitcher compact />
            <Link to="/apply">
              <Button size="sm" variant="primary">
                Apply Now
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="grid h-10 w-10 place-items-center border-[1.5px] border-[#11110F] bg-[#FAF7EE] shadow-[2px_2px_0px_#11110F] md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t-2 border-[#11110F] bg-[#FAF7EE] p-4 md:hidden">
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleAnchorClick(item.href)}
                  className="border border-[#11110F]/40 bg-[#F3EEDF] px-3 py-2 text-left font-mono text-xs font-bold uppercase tracking-wider"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2">
                <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#585850]">
                  Portal Mode (Demo)
                </div>
                <RoleSwitcher />
              </div>
              <Link to="/apply" onClick={() => setMobileOpen(false)} className="pt-2">
                <Button className="w-full" variant="primary">
                  Apply for Cohort 01
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>
    </div>
  );
}
