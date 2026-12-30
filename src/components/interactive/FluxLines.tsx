import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface FluxLinesProps {
  colors?: [string, string, string] | string[];
  glow?: number;
  rimWidth?: number;
  lineWidth?: number;
  flowDirection?: "down" | "up" | "left" | "right";
  mouseInteraction?: boolean;
  clickSwirl?: boolean;
  speed?: number;
  scale?: number;
  turbulence?: number;
  fluidity?: number;
  sharpness?: number;
  shimmer?: number;
  mouseStrength?: number;
  mouseRadius?: number;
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
  uniform vec3 u_c0;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform float u_glow;
  uniform float u_rimWidth;
  uniform float u_lineWidth;
  uniform vec2 u_flowDir;
  uniform float u_scale;
  uniform float u_turbulence;
  uniform float u_fluidity;
  uniform float u_sharpness;
  uniform float u_shimmer;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_mouseStrength;
  uniform float u_mouseRadius;
  uniform vec2 u_swirlPos;
  uniform float u_swirlAge;
  uniform float u_lightMode;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0) * u_scale;

    // Pointer repulsion & swirl distortion
    vec2 uvAspect = vec2(v_uv.x * aspect, v_uv.y);
    vec2 mouseAspect = vec2(u_mouse.x * aspect, u_mouse.y);

    if (u_mouseActive > 0.01) {
      vec2 md = uvAspect - mouseAspect;
      float dist = length(md);
      float rad = max(0.05, u_mouseRadius);
      if (dist < rad) {
        float w = pow(1.0 - dist / rad, 2.0);
        vec2 perp = vec2(-md.y, md.x);
        p += (normalize(md + 0.0001) * 0.25 + perp * 0.6) * w * u_mouseStrength * u_mouseActive * 0.45;
      }
    }

    if (u_swirlAge >= 0.0 && u_swirlAge < 1.8) {
      vec2 swirlAspect = vec2(u_swirlPos.x * aspect, u_swirlPos.y);
      vec2 sd = uvAspect - swirlAspect;
      float sDist = length(sd);
      float fade = (1.0 - u_swirlAge / 1.8);
      float ring = exp(-pow(sDist / 0.35, 2.0)) * fade;
      vec2 tang = vec2(-sd.y, sd.x);
      p += tang * ring * 1.35 * sin(u_swirlAge * 5.0);
    }

    float t = u_time;
    vec2 flow = u_flowDir * t * 0.42;

    // Double domain-warped FBM for organic topological flux streams
    vec2 q = vec2(
      fbm(p + flow + vec2(0.0, 0.0)),
      fbm(p + flow * 0.85 + vec2(5.2, 1.3))
    );
    vec2 r = vec2(
      fbm(p + (u_turbulence * 1.65) * q + vec2(1.7, 9.2) + flow * (0.4 + u_fluidity * 2.0)),
      fbm(p + (u_turbulence * 1.65) * q + vec2(8.3, 2.8) - flow * (0.3 + u_fluidity * 1.6))
    );
    float field = fbm(p + (1.2 + u_fluidity * 2.5) * r + flow * 0.55);

    // Contour ribbon bands from continuous scalar field
    float bands = field * 11.0;
    float frac = abs(fract(bands) - 0.5) * 2.0; // 0 at crest, 1 between lines

    float wWidth = max(0.04, 0.24 * u_lineWidth);
    float sharp = max(1.0, u_sharpness);

    float coreLine = pow(max(0.0, 1.0 - frac / wWidth), sharp);
    float rimGlow = pow(max(0.0, 1.0 - frac / (wWidth + u_rimWidth * 1.4)), max(1.0, sharp * 0.65));
    float aura = exp(-frac * (2.6 / max(0.35, u_glow))) * 0.42 * u_glow;

    // Travelling shimmer wave along contours
    float shimmerWave = 0.72 + 0.28 * sin(field * 18.0 - t * 3.2 + p.y * 2.4);
    float shimmerBoost = mix(1.0, shimmerWave * 1.35, clamp(u_shimmer * 0.5, 0.0, 1.0));

    vec3 bg = u_lightMode > 0.5 ? vec3(0.95, 0.94, 0.89) : vec3(0.035, 0.039, 0.045);

    vec3 col = bg;
    col = mix(col, u_c0, clamp(aura, 0.0, 0.95));
    col = mix(col, u_c1, clamp(rimGlow * 0.92 * shimmerBoost, 0.0, 1.0));
    col = mix(col, u_c2, clamp(coreLine * 0.88 * shimmerBoost, 0.0, 1.0));

    // Subtle pointer illumination
    if (u_mouseActive > 0.01) {
      float mDist = length(uvAspect - mouseAspect);
      float mGlow = exp(-pow(mDist / max(0.08, u_mouseRadius), 2.0)) * 0.22 * u_mouseActive;
      col += u_c1 * mGlow;
    }

    // Intro fade-in + subtle edge vignette
    float introAlpha = smoothstep(0.0, 1.0, u_intro);
    float vig = 1.0 - smoothstep(0.45, 1.15, length(v_uv - 0.5) * 1.25) * 0.35;
    col = mix(bg, col * vig, introAlpha);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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

export default function FluxLines({
  colors = ["#233172", "#3b82f6", "#ffffff"],
  glow = 2,
  rimWidth = 0.2,
  lineWidth = 1,
  flowDirection = "down",
  mouseInteraction = true,
  clickSwirl = true,
  speed = 0.5,
  scale = 1.6,
  turbulence = 1,
  fluidity = 0.1,
  sharpness = 2.5,
  shimmer = 1.5,
  mouseStrength = 1,
  mouseRadius = 0.35,
  intro = true,
  lightMode = false,
  dpr,
  className,
}: FluxLinesProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);
  const [contextKey, setContextKey] = useState(0);

  const propsRef = useRef({
    colors,
    glow,
    rimWidth,
    lineWidth,
    flowDirection,
    mouseInteraction,
    clickSwirl,
    speed,
    scale,
    turbulence,
    fluidity,
    sharpness,
    shimmer,
    mouseStrength,
    mouseRadius,
    intro,
    lightMode,
    dpr,
  });
  propsRef.current = {
    colors,
    glow,
    rimWidth,
    lineWidth,
    flowDirection,
    mouseInteraction,
    clickSwirl,
    speed,
    scale,
    turbulence,
    fluidity,
    sharpness,
    shimmer,
    mouseStrength,
    mouseRadius,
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

    const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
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
    const uC0 = gl.getUniformLocation(program, "u_c0");
    const uC1 = gl.getUniformLocation(program, "u_c1");
    const uC2 = gl.getUniformLocation(program, "u_c2");
    const uGlow = gl.getUniformLocation(program, "u_glow");
    const uRim = gl.getUniformLocation(program, "u_rimWidth");
    const uLine = gl.getUniformLocation(program, "u_lineWidth");
    const uDir = gl.getUniformLocation(program, "u_flowDir");
    const uScale = gl.getUniformLocation(program, "u_scale");
    const uTurb = gl.getUniformLocation(program, "u_turbulence");
    const uFluid = gl.getUniformLocation(program, "u_fluidity");
    const uSharp = gl.getUniformLocation(program, "u_sharpness");
    const uShimmer = gl.getUniformLocation(program, "u_shimmer");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uMouseActive = gl.getUniformLocation(program, "u_mouseActive");
    const uMouseStr = gl.getUniformLocation(program, "u_mouseStrength");
    const uMouseRad = gl.getUniformLocation(program, "u_mouseRadius");
    const uSwirlPos = gl.getUniformLocation(program, "u_swirlPos");
    const uSwirlAge = gl.getUniformLocation(program, "u_swirlAge");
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
    let swirlX = 0.5;
    let swirlY = 0.5;
    let swirlBorn = -10000;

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
      if (!propsRef.current.clickSwirl || reducedMotion) return;
      const { u, v, inside } = toUv(e.clientX, e.clientY);
      if (!inside) return;
      swirlX = u;
      swirlY = v;
      swirlBorn = performance.now();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const p = propsRef.current;
      const tSec = reducedMotion ? 0 : (now - start) * 0.001 * p.speed;
      const introProg = p.intro && !reducedMotion ? Math.min(1, (now - start) / 1100) : 1;
      mouse.active += (mouse.targetActive - mouse.active) * 0.08;
      const swirlAge = swirlBorn > 0 ? (now - swirlBorn) * 0.001 : -1;

      const c0 = hexToVec3(p.colors[0] ?? "#233172", [0.14, 0.19, 0.45]);
      const c1 = hexToVec3(p.colors[1] ?? "#3b82f6", [0.23, 0.51, 0.96]);
      const c2 = hexToVec3(p.colors[2] ?? "#ffffff", [1, 1, 1]);

      const dirVec: [number, number] =
        p.flowDirection === "up"
          ? [0, 1]
          : p.flowDirection === "left"
          ? [-1, 0]
          : p.flowDirection === "right"
          ? [1, 0]
          : [0, -1];

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, tSec);
      gl.uniform1f(uIntro, introProg);
      gl.uniform3fv(uC0, c0);
      gl.uniform3fv(uC1, c1);
      gl.uniform3fv(uC2, c2);
      gl.uniform1f(uGlow, p.glow);
      gl.uniform1f(uRim, p.rimWidth);
      gl.uniform1f(uLine, p.lineWidth);
      gl.uniform2f(uDir, dirVec[0], dirVec[1]);
      gl.uniform1f(uScale, p.scale);
      gl.uniform1f(uTurb, p.turbulence);
      gl.uniform1f(uFluid, p.fluidity);
      gl.uniform1f(uSharp, p.sharpness);
      gl.uniform1f(uShimmer, p.shimmer);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uMouseActive, mouse.active);
      gl.uniform1f(uMouseStr, p.mouseStrength);
      gl.uniform1f(uMouseRad, p.mouseRadius);
      gl.uniform2f(uSwirlPos, swirlX, swirlY);
      gl.uniform1f(uSwirlAge, swirlAge);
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
