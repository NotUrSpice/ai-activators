import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

export interface GridDistortionProps {
  /** Image source URL or data URI to render and distort on the WebGL quad. */
  imageSrc: string;
  /** Number of cells per side in the displacement simulation grid. */
  grid?: number;
  /** Normalized cursor influence radius (relative to canvas size). */
  radius?: number;
  /** Distortion force multiplier. */
  strength?: number;
  /** Per-frame spring relaxation damping factor (0..1, closer to 1 lingers longer). */
  relaxation?: number;
  /** Pointer interaction mode. */
  mode?: "drag" | "push" | "pull";
  /** Radial falloff softness (0 = crisp inverse-square/linear, >0 = broader cosine curve). */
  softness?: number;
  /** RGB chromatic aberration intensity coupled to grid displacement. */
  chroma?: number;
  /** Ambient autonomous wave amplitude when idle. */
  idle?: number;
  /** Spawn an expanding radial ripple when clicked. */
  clickRipple?: boolean;
  /** Play an initial sweep distortion on mount. */
  intro?: boolean;
  /** Device pixel ratio cap. */
  dpr?: number;
  /** Image fit inside canvas ("cover" matches React Bits default; "contain" avoids cropping). */
  fit?: "cover" | "contain";
  /** Optional className for container sizing. */
  className?: string;
  /** Optional click handler fired alongside clickRipple. */
  onDistortClick?: () => void;
  /** Optional hover state callback. */
  onHoverChange?: (hovering: boolean) => void;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Uses 16-bit split encoding in RGBA (R+B = dx, G+A = dy) with manual bilinear
// filtering in GLSL so WebGL1 needs zero float-texture extensions while avoiding quantization stepping.
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_image;
  uniform sampler2D u_disp;
  uniform float u_grid;
  uniform vec2 u_resolution;
  uniform float u_imageAspect;
  uniform float u_fitContain;
  uniform float u_chroma;
  uniform float u_maxDisp;

  vec2 decodeDisp(vec4 texel) {
    float xNorm = (texel.r * 255.0 * 256.0 + texel.b * 255.0) / 65535.0;
    float yNorm = (texel.g * 255.0 * 256.0 + texel.a * 255.0) / 65535.0;
    return (vec2(xNorm, yNorm) - 0.5) * 2.0 * u_maxDisp;
  }

  vec2 sampleDisp(vec2 uv) {
    vec2 gridCoord = clamp(uv, 0.0, 1.0) * (u_grid - 1.0);
    vec2 f = fract(gridCoord);
    vec2 i0 = floor(gridCoord);
    vec2 i1 = min(i0 + 1.0, vec2(u_grid - 1.0));
    float invG = 1.0 / u_grid;

    vec2 uv00 = (i0 + 0.5) * invG;
    vec2 uv10 = (vec2(i1.x, i0.y) + 0.5) * invG;
    vec2 uv01 = (vec2(i0.x, i1.y) + 0.5) * invG;
    vec2 uv11 = (i1 + 0.5) * invG;

    vec2 d00 = decodeDisp(texture2D(u_disp, uv00));
    vec2 d10 = decodeDisp(texture2D(u_disp, uv10));
    vec2 d01 = decodeDisp(texture2D(u_disp, uv01));
    vec2 d11 = decodeDisp(texture2D(u_disp, uv11));

    vec2 d0 = mix(d00, d10, f.x);
    vec2 d1 = mix(d01, d11, f.x);
    return mix(d0, d1, f.y);
  }

  vec2 fitImageUv(vec2 uv) {
    float canvasAspect = u_resolution.x / max(1.0, u_resolution.y);
    vec2 centered = uv - 0.5;
    if (u_fitContain > 0.5) {
      if (canvasAspect > u_imageAspect) {
        centered.x *= canvasAspect / max(0.001, u_imageAspect);
      } else {
        centered.y *= u_imageAspect / max(0.001, canvasAspect);
      }
    } else {
      if (canvasAspect > u_imageAspect) {
        centered.y *= u_imageAspect / max(0.001, canvasAspect);
      } else {
        centered.x *= canvasAspect / max(0.001, u_imageAspect);
      }
    }
    return centered + 0.5;
  }

  void main() {
    vec2 disp = sampleDisp(v_uv);
    vec2 baseUv = fitImageUv(v_uv);

    if (u_chroma > 0.001) {
      float shift = u_chroma * 0.45;
      vec2 uvR = clamp(baseUv - disp * (1.0 + shift), 0.001, 0.999);
      vec2 uvG = clamp(baseUv - disp, 0.001, 0.999);
      vec2 uvB = clamp(baseUv - disp * (1.0 - shift), 0.001, 0.999);
      float r = texture2D(u_image, uvR).r;
      float g = texture2D(u_image, uvG).g;
      float b = texture2D(u_image, uvB).b;
      float a = texture2D(u_image, uvG).a;
      gl_FragColor = vec4(r, g, b, a);
    } else {
      vec2 sampleUv = clamp(baseUv - disp, 0.001, 0.999);
      gl_FragColor = texture2D(u_image, sampleUv);
    }
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const MAX_DISP_UV = 0.25;

export default function GridDistortion({
  imageSrc,
  grid = 15,
  radius = 0.18,
  strength = 0.15,
  relaxation = 0.96,
  mode = "drag",
  softness = 0,
  chroma = 0,
  idle = 0.3,
  clickRipple = false,
  intro = false,
  dpr,
  fit = "cover",
  className,
  onDistortClick,
  onHoverChange,
}: GridDistortionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = useState(false);
  const [contextKey, setContextKey] = useState(0);
  const [glReady, setGlReady] = useState(false);
  const retryCountRef = useRef(0);

  const propsRef = useRef({
    grid,
    radius,
    strength,
    relaxation,
    mode,
    softness,
    chroma,
    idle,
    clickRipple,
    intro,
    dpr,
    fit,
    onDistortClick,
    onHoverChange,
  });
  propsRef.current = {
    grid,
    radius,
    strength,
    relaxation,
    mode,
    softness,
    chroma,
    idle,
    clickRipple,
    intro,
    dpr,
    fit,
    onDistortClick,
    onHoverChange,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { rootMargin: "320px 0px 320px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) {
      setGlReady(false);
      return;
    }
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) {
      setGlReady(false);
      if (retryCountRef.current < 4) {
        const retryTimer = window.setTimeout(() => {
          retryCountRef.current += 1;
          setContextKey((k) => k + 1);
        }, 180);
        return () => window.clearTimeout(retryTimer);
      }
      return;
    }
    retryCountRef.current = 0;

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

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uImage = gl.getUniformLocation(program, "u_image");
    const uDisp = gl.getUniformLocation(program, "u_disp");
    const uGrid = gl.getUniformLocation(program, "u_grid");
    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uImgAspect = gl.getUniformLocation(program, "u_imageAspect");
    const uFitContain = gl.getUniformLocation(program, "u_fitContain");
    const uChroma = gl.getUniformLocation(program, "u_chroma");
    const uMaxDisp = gl.getUniformLocation(program, "u_maxDisp");

    // Image texture
    const imgTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, imgTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // Transparent fallback pixel until image loads
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );

    let imageAspect = 1.6;
    let imageLoaded = false;
    let aborted = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    const uploadTexture = () => {
      if (aborted) return;
      imageAspect = (img.naturalWidth || 16) / Math.max(1, img.naturalHeight || 10);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageLoaded = true;
      setGlReady(true);
    };
    img.onload = uploadTexture;
    img.src = imageSrc;
    if (img.complete && img.naturalWidth > 0) {
      uploadTexture();
    }

    // Displacement simulation buffers
    let gridSize = Math.max(4, Math.min(64, Math.round(propsRef.current.grid)));
    let field = new Float32Array(gridSize * gridSize * 2);
    let encoded = new Uint8Array(gridSize * gridSize * 4);

    const dispTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, dispTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gridSize,
      gridSize,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      encoded
    );

    gl.uniform1i(uImage, 0);
    gl.uniform1i(uDisp, 1);

    const mouse = {
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      vx: 0,
      vy: 0,
      inside: false,
    };

    const ripples: Array<{ x: number; y: number; born: number; amp: number }> = [];
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const startTime = performance.now();
    if (propsRef.current.intro && !prefersReducedMotion) {
      ripples.push({ x: 0.5, y: 0.5, born: startTime, amp: 0.9 });
    }

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const targetDpr = Math.min(propsRef.current.dpr ?? window.devicePixelRatio ?? 1, 2);
      const w = Math.max(1, Math.round(rect.width * targetDpr));
      const h = Math.max(1, Math.round(rect.height * targetDpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const toUv = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const u = (clientX - rect.left) / Math.max(1, rect.width);
      const v = 1 - (clientY - rect.top) / Math.max(1, rect.height);
      return {
        u: Math.max(0, Math.min(1, u)),
        v: Math.max(0, Math.min(1, v)),
      };
    };

    const onPointerEnter = (e: PointerEvent) => {
      const { u, v } = toUv(e.clientX, e.clientY);
      mouse.x = u;
      mouse.y = v;
      mouse.prevX = u;
      mouse.prevY = v;
      mouse.inside = true;
      propsRef.current.onHoverChange?.(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const { u, v } = toUv(e.clientX, e.clientY);
      if (!mouse.inside) {
        mouse.prevX = u;
        mouse.prevY = v;
        mouse.inside = true;
        propsRef.current.onHoverChange?.(true);
      }
      const dx = u - mouse.prevX;
      const dy = v - mouse.prevY;
      mouse.vx = dx;
      mouse.vy = dy;
      mouse.x = u;
      mouse.y = v;
      mouse.prevX = u;
      mouse.prevY = v;
    };

    const onPointerLeave = () => {
      mouse.inside = false;
      mouse.vx = 0;
      mouse.vy = 0;
      propsRef.current.onHoverChange?.(false);
    };

    const onClick = (e: MouseEvent) => {
      const { u, v } = toUv(e.clientX, e.clientY);
      if (propsRef.current.clickRipple && !prefersReducedMotion) {
        ripples.push({ x: u, y: v, born: performance.now(), amp: 1.0 });
      }
      propsRef.current.onDistortClick?.();
    };

    container.addEventListener("pointerenter", onPointerEnter);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("click", onClick);

    let rafId = 0;
    const render = (now: number) => {
      const p = propsRef.current;
      const desiredGrid = Math.max(4, Math.min(64, Math.round(p.grid)));
      if (desiredGrid !== gridSize) {
        gridSize = desiredGrid;
        field = new Float32Array(gridSize * gridSize * 2);
        encoded = new Uint8Array(gridSize * gridSize * 4);
      }

      const elapsed = (now - startTime) * 0.001;
      const relax = prefersReducedMotion ? 0.85 : Math.max(0.5, Math.min(0.995, p.relaxation));
      const aspect = canvas.width / Math.max(1, canvas.height);

      // Decay existing displacement
      for (let i = 0; i < field.length; i++) {
        field[i] *= relax;
      }

      // Intro + Click expanding ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rip = ripples[r];
        const age = (now - rip.born) * 0.001;
        if (age > 1.25) {
          ripples.splice(r, 1);
          continue;
        }
        const waveR = age * 0.95;
        const ringWidth = 0.14;
        const fade = Math.max(0, 1 - age / 1.25) * rip.amp * p.strength * 0.55;

        for (let gy = 0; gy < gridSize; gy++) {
          const v = gy / (gridSize - 1);
          for (let gx = 0; gx < gridSize; gx++) {
            const u = gx / (gridSize - 1);
            const dx = (u - rip.x) * aspect;
            const dy = v - rip.y;
            const d = Math.hypot(dx, dy);
            const ring = Math.exp(-Math.pow((d - waveR) / ringWidth, 2));
            if (ring > 0.02 && d > 0.001) {
              const idx = (gy * gridSize + gx) * 2;
              field[idx] += (dx / d) * ring * fade;
              field[idx + 1] += (dy / d) * ring * fade;
            }
          }
        }
      }

      // Interactive pointer impulse
      if (mouse.inside && !prefersReducedMotion) {
        const maxDist = Math.max(0.03, p.radius);
        const soft = Math.max(0, p.softness);

        for (let gy = 0; gy < gridSize; gy++) {
          const v = gy / (gridSize - 1);
          for (let gx = 0; gx < gridSize; gx++) {
            const u = gx / (gridSize - 1);
            const dx = (u - mouse.x) * aspect;
            const dy = v - mouse.y;
            const dist = Math.hypot(dx, dy);

            if (dist < maxDist) {
              const t = 1 - dist / maxDist;
              const falloff = soft > 0 ? Math.pow(t, 1 + soft * 2) : t * t;
              const idx = (gy * gridSize + gx) * 2;

              if (p.mode === "drag") {
                const factor = falloff * p.strength * 6.5;
                field[idx] += mouse.vx * factor;
                field[idx + 1] += mouse.vy * factor;
              } else {
                const dir = p.mode === "pull" ? -1 : 1;
                const invD = dist > 0.001 ? 1 / dist : 0;
                const push = dir * falloff * p.strength * 0.06;
                field[idx] += dx * invD * push;
                field[idx + 1] += dy * invD * push;
              }
            }
          }
        }
      }

      // Damp mouse velocity between pointer events so holding still settles cleanly
      mouse.vx *= 0.65;
      mouse.vy *= 0.65;

      // Ambient idle wave
      const idleAmp = prefersReducedMotion ? 0 : p.idle * p.strength * 0.045;

      // Pack Float32 displacement into 16-bit RGBA bytes
      for (let gy = 0; gy < gridSize; gy++) {
        const v = gy / (gridSize - 1);
        for (let gx = 0; gx < gridSize; gx++) {
          const u = gx / (gridSize - 1);
          const idx = (gy * gridSize + gx) * 2;

          let dx = field[idx];
          let dy = field[idx + 1];

          if (idleAmp > 0) {
            dx += Math.sin(u * 6.2 + elapsed * 1.45 + v * 2.1) * idleAmp;
            dy += Math.cos(v * 5.8 - elapsed * 1.2 + u * 2.4) * idleAmp;
          }

          // Clamp within [-MAX_DISP_UV, MAX_DISP_UV]
          const nx = Math.max(0, Math.min(1, dx / (2 * MAX_DISP_UV) + 0.5));
          const ny = Math.max(0, Math.min(1, dy / (2 * MAX_DISP_UV) + 0.5));
          const qx = Math.round(nx * 65535);
          const qy = Math.round(ny * 65535);

          const pIdx = (gy * gridSize + gx) * 4;
          encoded[pIdx] = (qx >> 8) & 255;
          encoded[pIdx + 1] = (qy >> 8) & 255;
          encoded[pIdx + 2] = qx & 255;
          encoded[pIdx + 3] = qy & 255;
        }
      }

      if (imageLoaded) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, dispTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gridSize,
          gridSize,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          encoded
        );

        gl.uniform1f(uGrid, gridSize);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uImgAspect, imageAspect);
        gl.uniform1f(uFitContain, p.fit === "contain" ? 1 : 0);
        gl.uniform1f(uChroma, p.chroma);
        gl.uniform1f(uMaxDisp, MAX_DISP_UV);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(rafId);
      setGlReady(false);
      setContextKey((k) => k + 1);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      aborted = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointerenter", onPointerEnter);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteTexture(imgTex);
      gl.deleteTexture(dispTex);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!canvas.isConnected) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }, [imageSrc, inView, contextKey]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full touch-pan-y overflow-hidden select-none",
        className
      )}
    >
      <img
        src={imageSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200",
          fit === "contain" ? "object-contain" : "object-cover",
          glReady ? "opacity-0" : "opacity-100"
        )}
      />
      {inView && (
        <canvas
          key={contextKey}
          ref={canvasRef}
          className={cn(
            "relative block h-full w-full transition-opacity duration-200",
            glReady ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}
