import React, { useState } from "react";
import { RotatingSeal } from "@/components/common/AnimatedPrimitives";

/**
 * Bold editorial manifesto band inspired by shravanpandala.dev's orange/dark centerpiece:
 * pointer-reactive ambient spotlight + dual counter-rotating starburst seals.
 */
export function InteractiveManifestoBand() {
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section
      onPointerMove={handleMove}
      className="relative overflow-hidden border-y-2 border-[#0B0B09] bg-[#FF5A1F] py-16 text-[#0B0B09] lg:py-24"
      aria-label="Engineering manifesto"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, rgba(247, 242, 232, 0.32), transparent 65%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
        <div className="hidden lg:block">
          <RotatingSeal text="NEURACET × CGPU SW · CET · " size={98} />
        </div>

        <blockquote className="max-w-3xl font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem]">
          “The best way to understand AI is to{" "}
          <span className="bg-[#0B0B09] px-2 text-[#F3EFE2]">engineer something real</span> with
          it.”
        </blockquote>

        <div>
          <RotatingSeal text="BUILD · LEARN · SHIP · DEPLOY · " size={98} />
        </div>
      </div>
    </section>
  );
}
