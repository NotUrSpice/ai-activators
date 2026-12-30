import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface ScannerProps {
  color1?: string;
  color2?: string;
  color3?: string;
  speed?: number;
  sweepSpeed?: number;
  sweepWidth?: number;
  trail?: number;
  ripple?: number;
  bandDensity?: number;
  glow?: number;
  scanDirection?: "vertical" | "horizontal";
  colorSpread?: number;
  scanline?: boolean;
  scanlineIntensity?: number;
  mouseInteraction?: boolean;
  clickEffect?: "ping" | "ripple" | "none";
  reverse?: boolean;
  scale?: number;
  frequency?: number;
  lineWidth?: number;
  brightness?: number;
  vignette?: number;
  grain?: boolean;
  grainIntensity?: number;
  opacity?: number;
  mouseMode?: "repel" | "attract";
  mouseRadius?: number;
  mouseStrength?: number;
  intro?: boolean;
  lightMode?: boolean;
  dpr?: number;
  className?: string;
}

function hexToVec3(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return fallback;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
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

  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_intro;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;
  uniform float u_sweepSpeed;
  uniform float u_sweepWidth;
  uniform float u_trail;
  uniform float u_ripple;
  uniform float u_bandDensity;
  uniform float u_glow;
  uniform float u_vertical;
  uniform float u_colorSpread;
  uniform float u_scanline;
  uniform float u_scanlineInt;
  uniform float u_reverse;
  uniform float u_scale;
  uniform float u_freq;
  uniform float u_lineWidth;
  uniform float u_brightness;
  uniform float u_vignette;
  uniform float u_grain;
  uniform float u_grainInt;
  uniform float u_opacity;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_mouseMode; // 1 = repel, -1 = attract
  uniform float u_mouseRadius;
  uniform float u_mouseStrength;
  uniform vec2 u_pingPos;
  uniform float u_pingAge;
  uniform float u_clickEffect; // 1 = ping, 2 = ripple, 0 = none
  uniform float u_lightMode;

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 uv = v_uv;
    vec2 p = uv;

    // Interactive pointer repel / attract field
    vec2 uvAspect = vec2(uv.x * aspect, uv.y);
    vec2 mouseAspect = vec2(u_mouse.x * aspect, u_mouse.y);
    float mouseProximity = 0.0;

    if (u_mouseActive > 0.01) {
      vec2 md = uvAspect - mouseAspect;
      float dist = length(md);
      float rad = max(0.05, u_mouseRadius);
      if (dist < rad) {
        float w = pow(1.0 - dist / rad, 2.0);
        mouseProximity = w * u_mouseActive;
        vec2 dir = dist > 0.0005 ? md / dist : vec2(0.0);
        p += dir * u_mouseMode * w * u_mouseStrength * 0.12 * u_mouseActive;
      }
    }

    // Ping shockwave distortion from click
    float pingGlow = 0.0;
    if (u_clickEffect > 0.5 && u_pingAge >= 0.0 && u_pingAge < 1.5) {
      vec2 pingAspect = vec2(u_pingPos.x * aspect, u_pingPos.y);
      vec2 pd = uvAspect - pingAspect;
      float pDist = length(pd);
      float ringR = u_pingAge * 0.9;
      float ring = exp(-pow((pDist - ringR) / 0.075, 2.0)) * (1.0 - u_pingAge / 1.5);
      vec2 pDir = pDist > 0.0005 ? pd / pDist : vec2(0.0);
      if (u_clickEffect < 1.5) {
        // Ping
        pingGlow = ring * 0.9;
        p += pDir * ring * 0.035;
      } else {
        // Ripple
        p += pDir * sin((pDist - ringR) * 30.0) * ring * 0.05;
        pingGlow = ring * 0.5;
      }
    }

    // Scan axis & perpendicular wave axis
    float axisMain = u_vertical > 0.5 ? p.y : p.x;
    float axisCross = u_vertical > 0.5 ? p.x * aspect : p.y;

    float dirSign = u_reverse > 0.5 ? -1.0 : 1.0;
    float sweepPhase = fract((u_time * u_sweepSpeed) * dirSign);

    // Subtle organic wave ripple across the scan line
    float waveBend =
      sin(axisCross * u_freq * 3.14159 * u_scale + u_time * 1.8) * 0.06 * u_ripple * 4.0 +
      cos(axisCross * u_freq * 6.2 - u_time * 1.2) * 0.025 * u_ripple * 4.0;

    float distSweep = fract((axisMain + waveBend - sweepPhase) * dirSign);
    // Invert distance so 0 = wavefront crest, growing behind wavefront as trail
    float behind = 1.0 - distSweep;

    float trailSpan = max(0.08, u_trail * 0.85);
    float trailMask = exp(-behind / trailSpan) * smoothstep(0.0, 0.035, distSweep);
    float headLine = exp(-pow((1.0 - distSweep) / (0.045 * u_sweepWidth), 2.0));

    // Harmonic scan bands inside trail & ambient lattice
    float bandsPos = (axisMain * u_scale + waveBend) * u_bandDensity;
    float bandWave = abs(fract(bandsPos) - 0.5) * 2.0;
    float bandSharp = exp(-pow(bandWave / max(0.08, 0.35 * u_lineWidth), 2.2));
    float ambientLattice = bandSharp * 0.14;

    float signal = trailMask * (0.45 + 0.75 * bandSharp) + headLine * 0.9 + ambientLattice;
    signal += mouseProximity * 0.45 * bandSharp + pingGlow;

    // Color spectrum blend across c1 -> c2 -> c3
    float spreadT = clamp(behind * (1.1 + u_colorSpread) + sin(axisCross * 2.5 + u_time) * 0.12 * u_colorSpread, 0.0, 1.0);
    vec3 spectrum = mix(u_c2, u_c1, smoothstep(0.05, 0.75, spreadT));
    spectrum = mix(spectrum, u_c3, clamp(headLine * 0.85 + pingGlow * 0.7 + pow(bandSharp * trailMask, 2.0) * 0.45, 0.0, 1.0));

    // Optional CRT scanline modulation
    if (u_scanline > 0.5) {
      float scanMod = 0.5 + 0.5 * sin(uv.y * u_res.y * 0.85);
      spectrum *= mix(1.0, 0.68 + 0.32 * scanMod, u_scanlineInt);
    }

    vec3 bg = u_lightMode > 0.5 ? vec3(0.95, 0.94, 0.89) : vec3(0.035, 0.039, 0.045);
    vec3 col = bg;

    float glowBoost = signal * (0.65 + u_glow * 0.95) * u_brightness;
    if (u_lightMode > 0.5) {
      col = mix(bg, spectrum, clamp(glowBoost * 0.75, 0.0, 0.9));
    } else {
      col = bg + spectrum * glowBoost;
    }

    // Subtle film grain
    if (u_grain > 0.5) {
      float g = (hash(uv * u_res + fract(u_time * 37.0)) - 0.5) * u_grainInt;
      col += g;
    }

    // Vignette
    float distCenter = length(uv - 0.5) * 1.414;
    float vig = 1.0 - smoothstep(0.45, 1.2, distCenter) * u_vignette;
    col = mix(bg, col * vig, smoothstep(0.0, 1.0, u_intro));

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), u_opacity);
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

export default function Scanner({
  color1 = "#5227FF",
  color2 = "#FF9FFC",
  color3 = "#FFFFFF",
  speed = 0.5,
  sweepSpeed = 0.25,
  sweepWidth = 1.6,
  trail = 0.5,
  ripple = 0.22,
  bandDensity = 11,
  glow = 0.6,
  scanDirection = "vertical",
  colorSpread = 0.7,
  scanline = true,
  scanlineIntensity = 0.5,
  mouseInteraction = true,
  clickEffect = "ping",
  reverse = false,
  scale = 1.5,
  frequency = 2,
  lineWidth = 1.2,
  brightness = 1,
  vignette = 0.3,
  grain = true,
  grainIntensity = 0.04,
  opacity = 1,
  mouseMode = "repel",
  mouseRadius = 0.5,
  mouseStrength = 0.7,
  intro = true,
  lightMode = false,
  dpr,
  className,
}: ScannerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);
  const [contextKey, setContextKey] = useState(0);

  const propsRef = useRef({
    color1,
    color2,
    color3,
    speed,
    sweepSpeed,
    sweepWidth,
    trail,
    ripple,
    bandDensity,
    glow,
    scanDirection,
    colorSpread,
    scanline,
    scanlineIntensity,
    mouseInteraction,
    clickEffect,
    reverse,
    scale,
    frequency,
    lineWidth,
    brightness,
    vignette,
    grain,
    grainIntensity,
    opacity,
    mouseMode,
    mouseRadius,
    mouseStrength,
    intro,
    lightMode,
    dpr,
  });
  propsRef.current = {
    color1,
    color2,
    color3,
    speed,
    sweepSpeed,
    sweepWidth,
    trail,
    ripple,
    bandDensity,
    glow,
    scanDirection,
    colorSpread,
    scanline,
    scanlineIntensity,
    mouseInteraction,
    clickEffect,
    reverse,
    scale,
    frequency,
    lineWidth,
    brightness,
    vignette,
    grain,
    grainIntensity,
    opacity,
    mouseMode,
    mouseRadius,
    mouseStrength,
    intro,
    lightMode,
    dpr,
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { rootMargin: "120px 0px 120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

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

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uIntro = gl.getUniformLocation(program, "u_intro");
    const uC1 = gl.getUniformLocation(program, "u_c1");
    const uC2 = gl.getUniformLocation(program, "u_c2");
    const uC3 = gl.getUniformLocation(program, "u_c3");
    const uSweepSpeed = gl.getUniformLocation(program, "u_sweepSpeed");
    const uSweepWidth = gl.getUniformLocation(program, "u_sweepWidth");
    const uTrail = gl.getUniformLocation(program, "u_trail");
    const uRipple = gl.getUniformLocation(program, "u_ripple");
    const uBandDensity = gl.getUniformLocation(program, "u_bandDensity");
    const uGlow = gl.getUniformLocation(program, "u_glow");
    const uVertical = gl.getUniformLocation(program, "u_vertical");
    const uColorSpread = gl.getUniformLocation(program, "u_colorSpread");
    const uScanline = gl.getUniformLocation(program, "u_scanline");
    const uScanlineInt = gl.getUniformLocation(program, "u_scanlineInt");
    const uReverse = gl.getUniformLocation(program, "u_reverse");
    const uScale = gl.getUniformLocation(program, "u_scale");
    const uFreq = gl.getUniformLocation(program, "u_freq");
    const uLineWidth = gl.getUniformLocation(program, "u_lineWidth");
    const uBrightness = gl.getUniformLocation(program, "u_brightness");
    const uVignette = gl.getUniformLocation(program, "u_vignette");
    const uGrain = gl.getUniformLocation(program, "u_grain");
    const uGrainInt = gl.getUniformLocation(program, "u_grainInt");
    const uOpacity = gl.getUniformLocation(program, "u_opacity");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uMouseActive = gl.getUniformLocation(program, "u_mouseActive");
    const uMouseMode = gl.getUniformLocation(program, "u_mouseMode");
    const uMouseRadius = gl.getUniformLocation(program, "u_mouseRadius");
    const uMouseStrength = gl.getUniformLocation(program, "u_mouseStrength");
    const uPingPos = gl.getUniformLocation(program, "u_pingPos");
    const uPingAge = gl.getUniformLocation(program, "u_pingAge");
    const uClickEffect = gl.getUniformLocation(program, "u_clickEffect");
    const uLightMode = gl.getUniformLocation(program, "u_lightMode");

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const targetDpr = Math.min(propsRef.current.dpr ?? window.devicePixelRatio ?? 1, 2);
      const w = Math.max(1, Math.round(rect.width * targetDpr));
      const h = Math.max(1, Math.round(rect.height * targetDpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5, active: 0, targetActive: 0 };
    let pingX = 0.5;
    let pingY = 0.5;
    let pingBorn = -10000;

    const toUv = (clientX: number, clientY: number) => {
      const r = wrap.getBoundingClientRect();
      return {
        u: (clientX - r.left) / Math.max(1, r.width),
        v: 1 - (clientY - r.top) / Math.max(1, r.height),
        inside:
          clientX >= r.left &&
          clientX <= r.right &&
          clientY >= r.top &&
          clientY <= r.bottom,
      };
    };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.mouseInteraction || reducedMotion) return;
      const { u, v, inside } = toUv(e.clientX, e.clientY);
      if (inside) {
        mouse.x = u;
        mouse.y = v;
        mouse.targetActive = 1;
      } else {
        mouse.targetActive = 0;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (propsRef.current.clickEffect === "none" || reducedMotion) return;
      const { u, v, inside } = toUv(e.clientX, e.clientY);
      if (!inside) return;
      pingX = u;
      pingY = v;
      pingBorn = performance.now();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const p = propsRef.current;
      const tSec = reducedMotion ? 0 : (now - start) * 0.001 * p.speed;
      const introProg = p.intro && !reducedMotion ? Math.min(1, (now - start) / 1000) : 1;
      mouse.active += (mouse.targetActive - mouse.active) * 0.1;
      const pingAge = pingBorn > 0 ? (now - pingBorn) * 0.001 : -1;

      const c1 = hexToVec3(p.color1, [0.32, 0.15, 1]);
      const c2 = hexToVec3(p.color2, [1, 0.62, 0.99]);
      const c3 = hexToVec3(p.color3, [1, 1, 1]);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, tSec);
      gl.uniform1f(uIntro, introProg);
      gl.uniform3fv(uC1, c1);
      gl.uniform3fv(uC2, c2);
      gl.uniform3fv(uC3, c3);
      gl.uniform1f(uSweepSpeed, p.sweepSpeed);
      gl.uniform1f(uSweepWidth, p.sweepWidth);
      gl.uniform1f(uTrail, p.trail);
      gl.uniform1f(uRipple, p.ripple);
      gl.uniform1f(uBandDensity, p.bandDensity);
      gl.uniform1f(uGlow, p.glow);
      gl.uniform1f(uVertical, p.scanDirection === "vertical" ? 1 : 0);
      gl.uniform1f(uColorSpread, p.colorSpread);
      gl.uniform1f(uScanline, p.scanline ? 1 : 0);
      gl.uniform1f(uScanlineInt, p.scanlineIntensity);
      gl.uniform1f(uReverse, p.reverse ? 1 : 0);
      gl.uniform1f(uScale, p.scale);
      gl.uniform1f(uFreq, p.frequency);
      gl.uniform1f(uLineWidth, p.lineWidth);
      gl.uniform1f(uBrightness, p.brightness);
      gl.uniform1f(uVignette, p.vignette);
      gl.uniform1f(uGrain, p.grain ? 1 : 0);
      gl.uniform1f(uGrainInt, p.grainIntensity);
      gl.uniform1f(uOpacity, p.opacity);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uMouseActive, mouse.active);
      gl.uniform1f(uMouseMode, p.mouseMode === "attract" ? -1 : 1);
      gl.uniform1f(uMouseRadius, p.mouseRadius);
      gl.uniform1f(uMouseStrength, p.mouseStrength);
      gl.uniform2f(uPingPos, pingX, pingY);
      gl.uniform1f(uPingAge, pingAge);
      gl.uniform1f(
        uClickEffect,
        p.clickEffect === "ping" ? 1 : p.clickEffect === "ripple" ? 2 : 0
      );
      gl.uniform1f(uLightMode, p.lightMode ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      setContextKey((k) => k + 1);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      window.setTimeout(() => {
        if (!canvas.isConnected) {
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }, 0);
    };
  }, [inView, contextKey]);

  return (
    <div
      ref={wrapRef}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      {inView && <canvas key={contextKey} ref={canvasRef} className="block h-full w-full" />}
    </div>
  );
}
