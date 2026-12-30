import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface CRTWarpProps {
  color?: string;
  backgroundColor?: string;
  mask?: "aperture" | "grille" | "slot" | "none";
  curvature?: number;
  persistence?: number;
  lightMode?: boolean;
  speed?: number;
  variation?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  levels?: number;
  columns?: number;
  corners?: number;
  scanlineStrength?: number;
  scanlineFrequency?: number;
  maskStrength?: number;
  bloom?: number;
  bloomRadius?: number;
  rgbShift?: number;
  noise?: number;
  flicker?: number;
  interference?: number;
  vignette?: number;
  brightness?: number;
  intro?: boolean;
  mouseReact?: boolean;
  mouseStrength?: number;
  changeOnClick?: boolean;
  dpr?: number;
  paused?: boolean;
  className?: string;
}

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.46, 0.38, 0.24];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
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

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_intro;
  uniform vec3 u_color;
  uniform vec3 u_bgColor;
  uniform float u_curvature;
  uniform float u_persistence;
  uniform float u_lightMode;
  uniform float u_variation;
  uniform float u_waveAmp;
  uniform float u_waveFreq;
  uniform float u_levels;
  uniform float u_columns;
  uniform float u_corners;
  uniform float u_scanStrength;
  uniform float u_scanFreq;
  uniform float u_maskType;
  uniform float u_maskStrength;
  uniform float u_bloom;
  uniform float u_bloomRadius;
  uniform float u_rgbShift;
  uniform float u_noise;
  uniform float u_flicker;
  uniform float u_interference;
  uniform float u_vignette;
  uniform float u_brightness;
  uniform vec2 u_mouse;
  uniform float u_mouseReact;
  uniform float u_mouseStrength;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 barrelDistort(vec2 uv, float amt) {
    vec2 cc = uv - 0.5;
    float dist = dot(cc, cc);
    return uv + cc * dist * amt;
  }

  float plasmaSignal(vec2 uv, float t, float varIdx) {
    vec2 p = uv;

    // Column quantization for blocky CRT matrix look
    float cols = max(8.0, u_columns);
    float rows = cols * (u_resolution.y / max(1.0, u_resolution.x));
    vec2 cell = vec2(floor(p.x * cols) / cols, floor(p.y * rows) / rows);

    // Mouse warp displacement
    if (u_mouseReact > 0.5) {
      vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
      vec2 diff = (cell - u_mouse) * aspect;
      float d = length(diff);
      float push = exp(-d * 4.2) * u_mouseStrength * 0.22;
      cell += normalize(diff + 0.0001) * push;
    }

    // Horizontal CRT interference jitter
    float jitterLine = sin(cell.y * 28.0 + t * 14.0) * sin(cell.y * 7.0 - t * 6.0);
    float glitch = smoothstep(0.92, 1.0, jitterLine) * u_interference * 0.06;
    cell.x += glitch;

    float v1 = sin(cell.x * u_waveFreq * 3.1 + t + varIdx * 1.3);
    float v2 = cos(cell.y * u_waveFreq * 2.7 - t * 1.2 + varIdx * 0.9);
    float v3 = sin((cell.x + cell.y) * u_waveFreq * 2.2 + t * 0.8 + varIdx * 2.1);
    float v4 = cos(length(cell - 0.5) * u_waveFreq * 5.0 - t * 1.6);

    float wave = (v1 + v2 + v3 + v4) * 0.25;
    wave = 0.5 + 0.5 * sin(wave * 3.14159 * (0.65 + u_waveAmp));

    // Quantize into discrete phosphor intensity levels
    float lvls = max(2.0, floor(u_levels + 0.5));
    float stepped = floor(wave * lvls + 0.25) / lvls;

    // Persistence blends smooth afterglow with stepped blocks
    return mix(stepped, wave, clamp(u_persistence, 0.0, 0.85) * 0.6);
  }

  void main() {
    vec2 uv = barrelDistort(v_uv, u_curvature);

    // CRT power-on intro collapse/expand
    if (u_intro < 0.999) {
      float openY = smoothstep(0.0, 1.0, u_intro);
      float openX = smoothstep(0.0, 0.45, u_intro);
      uv.y = (uv.y - 0.5) / max(0.015, openY) + 0.5;
      uv.x = (uv.x - 0.5) / max(0.05, openX) + 0.5;
    }

    // Screen bounds + rounded corner mask
    vec2 d = abs(uv - 0.5) - (0.5 - u_corners);
    float cornerDist = length(max(d, 0.0)) - u_corners;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || (u_corners > 0.0 && cornerDist > 0.0)) {
      gl_FragColor = vec4(u_bgColor * 0.6, 1.0);
      return;
    }

    // RGB chromatic shift
    float shift = u_rgbShift * (1.0 + length(uv - 0.5) * 1.6);
    float rSig = plasmaSignal(uv + vec2(shift, 0.0), u_time, u_variation);
    float gSig = plasmaSignal(uv, u_time, u_variation);
    float bSig = plasmaSignal(uv - vec2(shift, 0.0), u_time, u_variation);

    // Bloom neighbor halo
    float bOff = 0.004 * u_bloomRadius;
    float halo = (
      plasmaSignal(uv + vec2(bOff, 0.0), u_time, u_variation) +
      plasmaSignal(uv - vec2(bOff, 0.0), u_time, u_variation) +
      plasmaSignal(uv + vec2(0.0, bOff), u_time, u_variation) +
      plasmaSignal(uv - vec2(0.0, bOff), u_time, u_variation)
    ) * 0.25;

    vec3 sig = vec3(rSig, gSig, bSig);
    vec3 col = mix(u_bgColor, u_color * (1.15 + u_bloom * 0.35), sig);
    col += u_color * pow(halo, 1.6) * u_bloom * 0.28;

    if (u_lightMode > 0.5) {
      col = 1.0 - col;
    }

    // Scanlines
    float scan = sin(uv.y * u_scanFreq * 3.14159);
    col *= 1.0 - u_scanStrength * 0.35 * (0.5 - 0.5 * scan);

    // Phosphor aperture / grille mask
    if (u_maskType > 0.5) {
      float sub = fract(gl_FragCoord.x / 3.0);
      vec3 maskCol = vec3(
        smoothstep(0.0, 0.33, sub) * (1.0 - smoothstep(0.33, 0.66, sub)),
        smoothstep(0.33, 0.66, sub) * (1.0 - smoothstep(0.66, 1.0, sub)),
        smoothstep(0.66, 1.0, sub)
      );
      if (u_maskType > 1.5) {
        maskCol *= 0.6 + 0.4 * step(0.3, fract(gl_FragCoord.y / 3.0));
      }
      col *= mix(vec3(1.0), 0.55 + maskCol * 1.15, u_maskStrength);
    }

    // Grain noise + flicker
    float n = (hash(uv * u_resolution + fract(u_time) * 100.0) - 0.5) * u_noise;
    float flk = 1.0 - u_flicker * 0.12 * (0.5 + 0.5 * sin(u_time * 38.0));
    col = (col + n) * flk;

    // CRT Vignette
    float vig = smoothstep(0.95, 0.25, length(uv - 0.5) * (1.0 + u_vignette * 0.8));
    col *= mix(1.0, vig, u_vignette + 0.15);

    col *= u_brightness;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export default function CRTWarp({
  color = "#75603c",
  backgroundColor = "#0b0b0c",
  mask = "aperture",
  curvature = 0.25,
  persistence = 0.4,
  lightMode = false,
  speed = 0.5,
  variation = 0,
  waveAmplitude = 0.3,
  waveFrequency = 2.5,
  levels = 3,
  columns = 80,
  corners = 0,
  scanlineStrength = 0.6,
  scanlineFrequency = 200,
  maskStrength = 0.3,
  bloom = 1.5,
  bloomRadius = 1,
  rgbShift = 0.003,
  noise = 0.1,
  flicker = 0.15,
  interference = 0.2,
  vignette = 0.3,
  brightness = 1,
  intro = true,
  mouseReact = true,
  mouseStrength = 0.5,
  changeOnClick = true,
  dpr = 2,
  paused = false,
  className,
}: CRTWarpProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(true);
  const [contextKey, setContextKey] = useState(0);
  const variationRef = useRef(variation);
  const hasPlayedIntroRef = useRef(false);
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    variationRef.current = variation;
  }, [variation]);

  // Unmount offscreen WebGL canvas cleanly so down-page shaders don't evict Hero's context
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { rootMargin: "150px 0px 150px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      intro: gl.getUniformLocation(program, "u_intro"),
      color: gl.getUniformLocation(program, "u_color"),
      bgColor: gl.getUniformLocation(program, "u_bgColor"),
      curvature: gl.getUniformLocation(program, "u_curvature"),
      persistence: gl.getUniformLocation(program, "u_persistence"),
      lightMode: gl.getUniformLocation(program, "u_lightMode"),
      variation: gl.getUniformLocation(program, "u_variation"),
      waveAmp: gl.getUniformLocation(program, "u_waveAmp"),
      waveFreq: gl.getUniformLocation(program, "u_waveFreq"),
      levels: gl.getUniformLocation(program, "u_levels"),
      columns: gl.getUniformLocation(program, "u_columns"),
      corners: gl.getUniformLocation(program, "u_corners"),
      scanStrength: gl.getUniformLocation(program, "u_scanStrength"),
      scanFreq: gl.getUniformLocation(program, "u_scanFreq"),
      maskType: gl.getUniformLocation(program, "u_maskType"),
      maskStrength: gl.getUniformLocation(program, "u_maskStrength"),
      bloom: gl.getUniformLocation(program, "u_bloom"),
      bloomRadius: gl.getUniformLocation(program, "u_bloomRadius"),
      rgbShift: gl.getUniformLocation(program, "u_rgbShift"),
      noise: gl.getUniformLocation(program, "u_noise"),
      flicker: gl.getUniformLocation(program, "u_flicker"),
      interference: gl.getUniformLocation(program, "u_interference"),
      vignette: gl.getUniformLocation(program, "u_vignette"),
      brightness: gl.getUniformLocation(program, "u_brightness"),
      mouse: gl.getUniformLocation(program, "u_mouse"),
      mouseReact: gl.getUniformLocation(program, "u_mouseReact"),
      mouseStrength: gl.getUniformLocation(program, "u_mouseStrength"),
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, dpr);
      const w = Math.max(1, Math.floor(rect.width * ratio));
      const h = Math.max(1, Math.floor(rect.height * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener("resize", resize);

    const startTime = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const playIntro = intro && !reducedMotion && !hasPlayedIntroRef.current;
    let rafId = 0;

    const fgVec = hexToVec3(color);
    const bgVec = hexToVec3(backgroundColor);
    const maskCode = mask === "none" ? 0 : mask === "aperture" ? 1 : 2;

    const render = (now: number) => {
      resize();
      const elapsed = (now - startTime) * 0.001;
      const t = paused || reducedMotion ? 0 : elapsed * speed;
      const introProgress = !playIntro ? 1 : Math.min(1, elapsed / 0.85);
      if (introProgress >= 1) {
        hasPlayedIntroRef.current = true;
      }

      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.1;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.1;

      gl.uniform2f(loc.resolution, canvas.width, canvas.height);
      gl.uniform1f(loc.time, t);
      gl.uniform1f(loc.intro, introProgress);
      gl.uniform3f(loc.color, fgVec[0], fgVec[1], fgVec[2]);
      gl.uniform3f(loc.bgColor, bgVec[0], bgVec[1], bgVec[2]);
      gl.uniform1f(loc.curvature, curvature);
      gl.uniform1f(loc.persistence, persistence);
      gl.uniform1f(loc.lightMode, lightMode ? 1 : 0);
      gl.uniform1f(loc.variation, variationRef.current);
      gl.uniform1f(loc.waveAmp, waveAmplitude);
      gl.uniform1f(loc.waveFreq, waveFrequency);
      gl.uniform1f(loc.levels, levels);
      gl.uniform1f(loc.columns, columns);
      gl.uniform1f(loc.corners, corners);
      gl.uniform1f(loc.scanStrength, scanlineStrength);
      gl.uniform1f(loc.scanFreq, scanlineFrequency);
      gl.uniform1f(loc.maskType, maskCode);
      gl.uniform1f(loc.maskStrength, maskStrength);
      gl.uniform1f(loc.bloom, bloom);
      gl.uniform1f(loc.bloomRadius, bloomRadius);
      gl.uniform1f(loc.rgbShift, rgbShift);
      gl.uniform1f(loc.noise, noise);
      gl.uniform1f(loc.flicker, flicker);
      gl.uniform1f(loc.interference, interference);
      gl.uniform1f(loc.vignette, vignette);
      gl.uniform1f(loc.brightness, brightness);
      gl.uniform2f(loc.mouse, mouseRef.current.x, mouseRef.current.y);
      gl.uniform1f(loc.mouseReact, mouseReact ? 1 : 0);
      gl.uniform1f(loc.mouseStrength, mouseStrength);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!paused && !reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseReact) return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseRef.current.tx = (e.clientX - rect.left) / rect.width;
      mouseRef.current.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    const onClick = (e: MouseEvent) => {
      if (!changeOnClick) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select")) return;
      const rect = wrap.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      variationRef.current += 1;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      setContextKey((k) => k + 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("click", onClick);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
      window.setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 0);
    };
  }, [
    inView,
    contextKey,
    color,
    backgroundColor,
    mask,
    curvature,
    persistence,
    lightMode,
    speed,
    waveAmplitude,
    waveFrequency,
    levels,
    columns,
    corners,
    scanlineStrength,
    scanlineFrequency,
    maskStrength,
    bloom,
    bloomRadius,
    rgbShift,
    noise,
    flicker,
    interference,
    vignette,
    brightness,
    intro,
    mouseReact,
    mouseStrength,
    changeOnClick,
    dpr,
    paused,
  ]);

  return (
    <div ref={wrapRef} aria-hidden="true" className={cn("h-full w-full", className)}>
      {inView && (
        <canvas
          key={contextKey}
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />
      )}
    </div>
  );
}
