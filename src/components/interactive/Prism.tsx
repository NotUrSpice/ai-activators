import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface PrismProps {
  animationType?: "rotate" | "hover" | "3drotate";
  timeScale?: number;
  height?: number;
  baseWidth?: number;
  scale?: number;
  hueShift?: number;
  colorFrequency?: number;
  glow?: number;
  colors?: string[];
  saturation?: number;
  noise?: number;
  interactive?: boolean;
  hoverStrength?: number;
  inertia?: number;
  intro?: boolean;
  resolution?: number;
  lightMode?: boolean;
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
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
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

// Volumetric spectral pyramid prism inspired by React Bits Prism shader
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_intro;
  uniform float u_height;
  uniform float u_baseWidth;
  uniform float u_scale;
  uniform float u_hueShift;
  uniform float u_colorFreq;
  uniform float u_glow;
  uniform float u_sat;
  uniform float u_noise;
  uniform float u_lightMode;
  uniform vec2 u_rotOffset;
  uniform float u_hasCustomColors;
  uniform vec3 u_c0;
  uniform vec3 u_c1;
  uniform vec3 u_c2;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Octahedral / 4-sided pyramid prism SDF
  float sdPrism(vec3 p, float h, float w) {
    p.y += h * 0.32;
    vec3 q = abs(p);
    float base = max(q.x + q.z, 0.0) * 0.7071;
    return max(q.y - h, base - w * max(0.0, 1.0 - (p.y + h) / (2.0 * h)));
  }

  vec3 spectralPalette(float t) {
    if (u_hasCustomColors > 0.5) {
      float f = fract(t * 0.5);
      vec3 c = mix(u_c0, u_c1, smoothstep(0.0, 0.5, f));
      return mix(c, u_c2, smoothstep(0.5, 1.0, f));
    }
    vec3 col = 0.5 + 0.5 * cos(6.28318 * (t * u_colorFreq + u_hueShift + vec3(0.0, 0.33, 0.67)));
    return col;
  }

  vec3 applySaturation(vec3 c, float sat) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(vec3(l), c, sat);
  }

  void main() {
    float aspect = u_res.x / max(1.0, u_res.y);
    vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0) * (10.0 / max(1.0, u_scale));

    vec3 ro = vec3(0.0, 0.0, 6.2);
    vec3 rd = normalize(vec3(p, -2.0));

    float yaw = u_time * 0.55 + u_rotOffset.x;
    float pitch = 0.22 + sin(u_time * 0.4) * 0.14 + u_rotOffset.y;
    mat2 rYaw = rot2(yaw);
    mat2 rPitch = rot2(pitch);

    float h = u_height * 0.48;
    float bw = u_baseWidth * 0.42;

    vec3 accum = vec3(0.0);
    float distAlong = 0.5;

    for (int i = 0; i < 36; i++) {
      vec3 pos = ro + rd * distAlong;
      pos.yz *= rPitch;
      pos.xz *= rYaw;

      float d = abs(sdPrism(pos, h, bw));
      float stepD = max(0.035, d * 0.55);

      float energy = 0.048 / (0.04 + d * d * 2.2);
      float phase = pos.y * 0.32 + pos.x * 0.24 + float(i) * 0.045 - u_time * 0.25;
      vec3 tint = spectralPalette(phase);

      accum += tint * energy * stepD * 0.65;
      distAlong += stepD;
      if (distAlong > 12.5) break;
    }

    accum = applySaturation(accum * u_glow * 1.15, u_sat);
    // Soft tone mapping
    accum = accum / (1.0 + accum * 0.45);

    if (u_noise > 0.001) {
      accum += (hash(v_uv * u_res + fract(u_time * 24.0)) - 0.5) * u_noise;
    }

    vec3 bg = u_lightMode > 0.5 ? vec3(0.95, 0.94, 0.89) : vec3(0.043, 0.043, 0.035);
    vec3 col = u_lightMode > 0.5 ? bg - accum * 0.55 : bg + accum;

    float introFade = smoothstep(0.0, 1.0, u_intro);
    col = mix(bg, col, introFade);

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

export default function Prism({
  animationType = "rotate",
  timeScale = 0.5,
  height = 3.5,
  baseWidth = 5.5,
  scale = 3.6,
  hueShift = 0,
  colorFrequency = 1,
  glow = 1,
  colors = [],
  saturation = 1.5,
  noise = 0,
  interactive = true,
  hoverStrength = 2,
  inertia = 0.05,
  intro = true,
  resolution = 0.5,
  lightMode = false,
  className,
}: PrismProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);
  const [contextKey, setContextKey] = useState(0);

  const propsRef = useRef({
    animationType,
    timeScale,
    height,
    baseWidth,
    scale,
    hueShift,
    colorFrequency,
    glow,
    colors,
    saturation,
    noise,
    interactive,
    hoverStrength,
    inertia,
    intro,
    resolution,
    lightMode,
  });
  propsRef.current = {
    animationType,
    timeScale,
    height,
    baseWidth,
    scale,
    hueShift,
    colorFrequency,
    glow,
    colors,
    saturation,
    noise,
    interactive,
    hoverStrength,
    inertia,
    intro,
    resolution,
    lightMode,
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

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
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
    const uHeight = gl.getUniformLocation(program, "u_height");
    const uBaseWidth = gl.getUniformLocation(program, "u_baseWidth");
    const uScale = gl.getUniformLocation(program, "u_scale");
    const uHueShift = gl.getUniformLocation(program, "u_hueShift");
    const uColorFreq = gl.getUniformLocation(program, "u_colorFreq");
    const uGlow = gl.getUniformLocation(program, "u_glow");
    const uSat = gl.getUniformLocation(program, "u_sat");
    const uNoise = gl.getUniformLocation(program, "u_noise");
    const uLightMode = gl.getUniformLocation(program, "u_lightMode");
    const uRotOffset = gl.getUniformLocation(program, "u_rotOffset");
    const uHasCustomColors = gl.getUniformLocation(program, "u_hasCustomColors");
    const uC0 = gl.getUniformLocation(program, "u_c0");
    const uC1 = gl.getUniformLocation(program, "u_c1");
    const uC2 = gl.getUniformLocation(program, "u_c2");

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const scaleFactor =
        Math.min(window.devicePixelRatio || 1, 2) *
        Math.max(0.25, Math.min(1, propsRef.current.resolution));
      const w = Math.max(1, Math.round(rect.width * scaleFactor));
      const h = Math.max(1, Math.round(rect.height * scaleFactor));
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
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.interactive || reducedMotion) return;
      const r = wrap.getBoundingClientRect();
      if (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      ) {
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        pointer.tx = nx * propsRef.current.hoverStrength * 0.85;
        pointer.ty = ny * propsRef.current.hoverStrength * 0.55;
      } else {
        pointer.tx = 0;
        pointer.ty = 0;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    const start = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const p = propsRef.current;
      const tSec =
        reducedMotion || p.animationType === "hover"
          ? 0
          : (now - start) * 0.001 * p.timeScale;
      const introProg = p.intro && !reducedMotion ? Math.min(1, (now - start) / 1000) : 1;
      const ease = Math.max(0.01, Math.min(0.25, p.inertia));
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;

      const hasColors = p.colors && p.colors.length > 0 ? 1 : 0;
      const c0 = hexToVec3(p.colors[0] ?? "#FF5A1F");
      const c1 = hexToVec3(p.colors[1] ?? p.colors[0] ?? "#5227FF");
      const c2 = hexToVec3(p.colors[2] ?? p.colors[1] ?? "#FFFFFF");

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, tSec);
      gl.uniform1f(uIntro, introProg);
      gl.uniform1f(uHeight, p.height);
      gl.uniform1f(uBaseWidth, p.baseWidth);
      gl.uniform1f(uScale, p.scale);
      gl.uniform1f(uHueShift, p.hueShift);
      gl.uniform1f(uColorFreq, p.colorFrequency);
      gl.uniform1f(uGlow, p.glow);
      gl.uniform1f(uSat, p.saturation);
      gl.uniform1f(uNoise, p.noise);
      gl.uniform1f(uLightMode, p.lightMode ? 1 : 0);
      gl.uniform2f(uRotOffset, pointer.x, pointer.y);
      gl.uniform1f(uHasCustomColors, hasColors);
      gl.uniform3fv(uC0, c0);
      gl.uniform3fv(uC1, c1);
      gl.uniform3fv(uC2, c2);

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
