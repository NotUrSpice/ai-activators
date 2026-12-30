import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface WarpTextProps {
  /** Text to render. Supports `\n` line breaks. */
  text: string;
  /** Optional phrase inside `text` to highlight in `accentColor` (e.g. "AI Engineering."). */
  accentPhrase?: string;
  color?: string;
  accentColor?: string;
  warpStrength?: number;
  warpScale?: number;
  speed?: number;
  lens?: "bulge" | "pinch" | "wave";
  pointerInfluence?: number;
  pointerStrength?: number;
  refraction?: number;
  chromatic?: number;
  idleDrift?: number;
  ripple?: boolean;
  clickRipple?: boolean;
  intro?: boolean;
  fontSize?: number;
  fontWeight?: number | string;
  fontFamily?: string;
  letterSpacing?: string;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
  className?: string;
  as?: "h1" | "h2" | "h3" | "div";
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_warpStrength;
  uniform float u_warpScale;
  uniform float u_idleDrift;
  uniform vec2 u_mouse;
  uniform float u_mouseInside;
  uniform float u_pointerInfluence;
  uniform float u_pointerStrength;
  uniform float u_lensMode; // 0 = bulge, 1 = pinch, 2 = wave
  uniform float u_refraction;
  uniform float u_chromatic;
  uniform vec2 u_rippleCenter;
  uniform float u_rippleAge;
  uniform float u_intro;

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(1.0, u_res.y);

    // Ambient fluid drift warp
    float t = u_time;
    vec2 drift = vec2(
      sin(uv.y * 5.0 * u_warpScale + t * 1.4) + cos(uv.x * 3.5 * u_warpScale - t),
      cos(uv.x * 4.6 * u_warpScale + t * 1.1) - sin(uv.y * 3.2 * u_warpScale - t * 0.9)
    ) * u_warpStrength * u_idleDrift * 0.35;

    // Intro horizontal liquid wave that settles cleanly to zero
    float introAmp = max(0.0, 1.0 - u_intro) * 0.06;
    drift.x += sin(uv.y * 9.0 + u_intro * 7.0) * introAmp;
    drift.y += cos(uv.x * 7.0 + u_intro * 6.0) * introAmp * 0.5;

    vec2 lensOffset = vec2(0.0);

    // Interactive pointer bulge / pinch / wave lens
    if (u_mouseInside > 0.01) {
      vec2 delta = (uv - u_mouse) * vec2(aspect, 1.0);
      float dist = length(delta);
      float radius = max(0.08, u_pointerInfluence);
      if (dist < radius) {
        float norm = 1.0 - dist / radius;
        float curve = norm * norm * (3.0 - 2.0 * norm);
        vec2 dir = dist > 0.0005 ? delta / dist : vec2(0.0);

        if (u_lensMode < 0.5) {
          // Bulge magnifies / bends outward from center
          lensOffset -= dir * curve * u_pointerStrength * 0.14 * u_mouseInside;
        } else if (u_lensMode < 1.5) {
          // Pinch pulls inward
          lensOffset += dir * curve * u_pointerStrength * 0.14 * u_mouseInside;
        } else {
          // Concentric wave lens
          float w = sin(dist * 28.0 - t * 6.0) * curve;
          lensOffset += dir * w * u_pointerStrength * 0.08 * u_mouseInside;
        }
      }
    }

    // Click ripple shockwave
    if (u_rippleAge >= 0.0 && u_rippleAge < 1.3) {
      vec2 rDelta = (uv - u_rippleCenter) * vec2(aspect, 1.0);
      float rDist = length(rDelta);
      float ringR = u_rippleAge * 0.85;
      float ring = exp(-pow((rDist - ringR) / 0.11, 2.0)) * (1.0 - u_rippleAge / 1.3);
      vec2 rDir = rDist > 0.0005 ? rDelta / rDist : vec2(0.0);
      lensOffset += rDir * sin((rDist - ringR) * 32.0) * ring * 0.045;
    }

    vec2 baseDisp = drift + lensOffset;
    float chrom = u_chromatic * (length(lensOffset) * 1.4 + u_refraction * 0.45);

    vec2 uvR = uv + baseDisp * (1.0 + chrom) + vec2(chrom * 0.12, 0.0);
    vec2 uvG = uv + baseDisp;
    vec2 uvB = uv + baseDisp * (1.0 - chrom) - vec2(chrom * 0.12, 0.0);

    vec4 sr = (uvR.x > 0.0 && uvR.x < 1.0 && uvR.y > 0.0 && uvR.y < 1.0)
      ? texture2D(u_tex, uvR) : vec4(0.0);
    vec4 sg = (uvG.x > 0.0 && uvG.x < 1.0 && uvG.y > 0.0 && uvG.y < 1.0)
      ? texture2D(u_tex, uvG) : vec4(0.0);
    vec4 sb = (uvB.x > 0.0 && uvB.x < 1.0 && uvB.y > 0.0 && uvB.y < 1.0)
      ? texture2D(u_tex, uvB) : vec4(0.0);

    // Preserve premultiplied alpha crispness
    float alpha = max(sg.a, max(sr.a, sb.a) * 0.65);
    vec3 rgb = vec3(sr.r, sg.g, sb.b);
    gl_FragColor = vec4(rgb, alpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export default function WarpText({
  text,
  accentPhrase,
  color = "#F7F2E8",
  accentColor = "#FF5A1F",
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  lens = "bulge",
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  chromatic = 0.35,
  idleDrift = 0.2,
  ripple = true,
  clickRipple = true,
  intro = true,
  fontSize = 116,
  fontWeight = 800,
  fontFamily = '"Space Grotesk", system-ui, sans-serif',
  letterSpacing = "-0.06em",
  lineHeight = 0.9,
  align = "left",
  style,
  className,
  as: HeadingTag = "h2",
}: WarpTextProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);
  const [glActive, setGlActive] = useState(false);
  const [contextKey, setContextKey] = useState(0);

  const propsRef = useRef({
    text,
    accentPhrase,
    color,
    accentColor,
    warpStrength,
    warpScale,
    speed,
    lens,
    pointerInfluence,
    pointerStrength,
    refraction,
    chromatic,
    idleDrift,
    ripple,
    clickRipple,
    intro,
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    lineHeight,
    align,
  });
  propsRef.current = {
    text,
    accentPhrase,
    color,
    accentColor,
    warpStrength,
    warpScale,
    speed,
    lens,
    pointerInfluence,
    pointerStrength,
    refraction,
    chromatic,
    idleDrift,
    ripple,
    clickRipple,
    intro,
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    lineHeight,
    align,
  };

  // Mount WebGL lazily when near the viewport so we never exhaust browser WebGL context limits
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => setInView(e.isIntersecting));
      },
      { rootMargin: "120px 0px 120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) {
      setGlActive(false);
      return;
    }

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setGlActive(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, "u_tex");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uWarpStrength = gl.getUniformLocation(program, "u_warpStrength");
    const uWarpScale = gl.getUniformLocation(program, "u_warpScale");
    const uIdleDrift = gl.getUniformLocation(program, "u_idleDrift");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uMouseInside = gl.getUniformLocation(program, "u_mouseInside");
    const uPointerInf = gl.getUniformLocation(program, "u_pointerInfluence");
    const uPointerStr = gl.getUniformLocation(program, "u_pointerStrength");
    const uLensMode = gl.getUniformLocation(program, "u_lensMode");
    const uRefraction = gl.getUniformLocation(program, "u_refraction");
    const uChromatic = gl.getUniformLocation(program, "u_chromatic");
    const uRippleCenter = gl.getUniformLocation(program, "u_rippleCenter");
    const uRippleAge = gl.getUniformLocation(program, "u_rippleAge");
    const uIntro = gl.getUniformLocation(program, "u_intro");

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uTex, 0);

    const textCanvas = document.createElement("canvas");
    const tCtx = textCanvas.getContext("2d");

    const paintTextTexture = () => {
      const p = propsRef.current;
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(240, rect.width);

      // Compute responsive font size so mobile screens never clip long headlines
      const lines = p.text.split("\n");
      const longestChars = Math.max(...lines.map((l) => l.length), 6);
      const maxWidthFit = (cssW * 0.94) / (longestChars * 0.54);
      const effectiveFontPx = Math.max(30, Math.min(p.fontSize, maxWidthFit));
      const lineStep = effectiveFontPx * p.lineHeight;
      const verticalPad = effectiveFontPx * 0.34;
      const cssH = Math.max(
        rect.height || 100,
        Math.ceil(lines.length * lineStep + verticalPad * 2)
      );

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      textCanvas.width = canvas.width;
      textCanvas.height = canvas.height;

      if (!tCtx) return;
      tCtx.clearRect(0, 0, textCanvas.width, textCanvas.height);
      tCtx.save();
      tCtx.scale(dpr, dpr);

      const resolvedFont =
        p.fontFamily === "inherit"
          ? '"Space Grotesk", system-ui, sans-serif'
          : p.fontFamily;
      tCtx.font = `${p.fontWeight} ${effectiveFontPx}px ${resolvedFont}`;
      tCtx.textBaseline = "top";

      const letterTrackPx = p.letterSpacing.endsWith("em")
        ? parseFloat(p.letterSpacing) * effectiveFontPx
        : 0;

      // Helper drawing per-character with letterSpacing & optional accent coloring
      const drawStyledLine = (line: string, y: number) => {
        const chars = Array.from(line);
        const charWidths = chars.map((ch) => tCtx.measureText(ch).width + letterTrackPx);
        const totalW =
          charWidths.reduce((acc, w) => acc + w, 0) - (chars.length > 0 ? letterTrackPx : 0);

        let curX =
          p.align === "center"
            ? (cssW - totalW) * 0.5
            : p.align === "right"
            ? cssW - totalW
            : 2;

        const accentStart =
          p.accentPhrase && line.includes(p.accentPhrase)
            ? line.indexOf(p.accentPhrase)
            : -1;
        const accentEnd =
          accentStart >= 0 && p.accentPhrase ? accentStart + p.accentPhrase.length : -1;

        chars.forEach((ch, idx) => {
          const inAccent = accentStart >= 0 && idx >= accentStart && idx < accentEnd;
          tCtx.fillStyle = inAccent ? p.accentColor : p.color;
          tCtx.fillText(ch, curX, y);
          curX += charWidths[idx];
        });
      };

      const blockH = lines.length * lineStep;
      const startY = Math.max(4, (cssH - blockH) * 0.5);
      lines.forEach((ln, idx) => {
        drawStyledLine(ln, startY + idx * lineStep);
      });

      tCtx.restore();

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
      setGlActive(true);
    };

    paintTextTexture();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(paintTextTexture);
    }

    const ro = new ResizeObserver(paintTextTexture);
    ro.observe(wrapper);

    const mouse = { x: 0.5, y: 0.5, inside: 0, targetInside: 0 };
    let rippleX = 0.5;
    let rippleY = 0.5;
    let rippleBorn = -10000;

    const toUv = (clientX: number, clientY: number) => {
      const r = wrapper.getBoundingClientRect();
      return {
        u: Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width))),
        v: Math.max(0, Math.min(1, 1 - (clientY - r.top) / Math.max(1, r.height))),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const { u, v } = toUv(e.clientX, e.clientY);
      mouse.x = u;
      mouse.y = v;
      mouse.targetInside = 1;
    };

    const onPointerLeave = () => {
      mouse.targetInside = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.clickRipple && !propsRef.current.ripple) return;
      const { u, v } = toUv(e.clientX, e.clientY);
      rippleX = u;
      rippleY = v;
      rippleBorn = performance.now();
    };

    wrapper.addEventListener("pointermove", onPointerMove);
    wrapper.addEventListener("pointerleave", onPointerLeave);
    wrapper.addEventListener("pointerdown", onPointerDown);

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const p = propsRef.current;
      const tSec = (now - start) * 0.001 * p.speed;
      mouse.inside += (mouse.targetInside - mouse.inside) * 0.12;
      const introProgress = p.intro ? Math.min(1, (now - start) / 900) : 1;
      const rAge = rippleBorn > 0 ? (now - rippleBorn) * 0.001 : -1;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, tSec);
      gl.uniform1f(uWarpStrength, p.warpStrength);
      gl.uniform1f(uWarpScale, p.warpScale);
      gl.uniform1f(uIdleDrift, p.idleDrift);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uMouseInside, mouse.inside);
      gl.uniform1f(uPointerInf, p.pointerInfluence);
      gl.uniform1f(uPointerStr, p.pointerStrength);
      gl.uniform1f(uLensMode, p.lens === "pinch" ? 1 : p.lens === "wave" ? 2 : 0);
      gl.uniform1f(uRefraction, p.refraction);
      gl.uniform1f(uChromatic, p.chromatic);
      gl.uniform2f(uRippleCenter, rippleX, rippleY);
      gl.uniform1f(uRippleAge, rAge);
      gl.uniform1f(uIntro, introProgress);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      setGlActive(false);
      setContextKey((k) => k + 1);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      wrapper.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerleave", onPointerLeave);
      wrapper.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteTexture(tex);
      gl.deleteBuffer(posBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      window.setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 0);
    };
  }, [inView, contextKey, text, accentPhrase, color, accentColor, fontSize]);

  // Accessible & SEO fallback heading (hidden cleanly only while WebGL canvas is actively rendering)
  const renderHighlightedFallback = () => {
    const lines = text.split("\n");
    return lines.map((line, i) => {
      if (accentPhrase && line.includes(accentPhrase)) {
        const idx = line.indexOf(accentPhrase);
        const before = line.slice(0, idx);
        const after = line.slice(idx + accentPhrase.length);
        return (
          <span key={i} className="block">
            {before}
            <span style={{ color: accentColor }}>{accentPhrase}</span>
            {after}
          </span>
        );
      }
      return (
        <span key={i} className="block">
          {line}
        </span>
      );
    });
  };

  return (
    <div
      ref={wrapperRef}
      style={style}
      className={cn("relative w-full select-none", className)}
    >
      <HeadingTag
        className={cn(
          "m-0 font-display uppercase transition-opacity duration-200",
          align === "center" && "text-center",
          align === "right" && "text-right",
          glActive ? "opacity-0" : "opacity-100"
        )}
        style={{
          color,
          fontSize: `clamp(2.35rem, 6.8vw, ${fontSize}px)`,
          fontWeight,
          letterSpacing,
          lineHeight,
        }}
      >
        {renderHighlightedFallback()}
      </HeadingTag>

      {inView && (
        <canvas
          key={contextKey}
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200",
            glActive ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}
