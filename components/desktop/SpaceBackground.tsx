"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// ── 배경 ──────────────────────────────────
const MOBILE_STAR_RATIO = 0.45;
const MOBILE_NEBULA_OCTAVES = 3;
const DESKTOP_NEBULA_OCTAVES = 5;
const NEBULA_SCALE = 3.2;
const NEBULA_WARP_STRENGTH = 0.8;
const NEBULA_THRESHOLD = 0.52;
const NEBULA_DENSITY_RANGE = 0.22;
const NEBULA_HIGHLIGHT_THRESHOLD = 0.7;
const NEBULA_PURPLE = [0.165, 0.039, 0.29];
const NEBULA_TEAL = [0.039, 0.227, 0.29];
const NEBULA_HIGHLIGHT = [0.14, 0.08, 0.16];
const NEBULA_FLOW_SPEED = 0.008;
const METEOR_INTERVAL_MIN = 5;
const METEOR_INTERVAL_RANGE = 8;
const METEOR_DURATION = 1.2;
const METEOR_TAIL_LENGTH = 0.18;
const METEOR_START_X_RANGE = 0.8;
const METEOR_START_Y_MIN = 0.45;
const METEOR_START_Y_RANGE = 0.4;
const METEOR_TRAVEL_X = 1.4;
const METEOR_TRAVEL_Y = 1.1;

const BG_COLOR = 0x000510;
const WARP_STAR_COUNT = 350;
const WARP_SPEED = 1.5;
const WARP_STREAK_LENGTH = 0.18;
const WARP_DAMPING = 5;
const WARP_DEPTH = 300;
const WARP_MIN_SCALE = 0.05;
const WARP_VISIBLE_THRESHOLD = 0.001;

// ── 렌더링 ────────────────────────────────
const PIXEL_SCALE = 2; // half-resolution: CSS 픽셀 2× 업스케일

// ── 카메라 ────────────────────────────────
const CAMERA_FOV = 60;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 5000;
const CAMERA_Z = 500;

// ── 별 분포 ───────────────────────────────
const STAR_SPREAD_XY = 2000; // ± 1000 범위
const STAR_SPREAD_Z = 500; // ± 250 범위

// ── near 레이어 ───────────────────────────
const NEAR_TOTAL = 150;
const NEAR_DOT_RATIO = 0.8; // dot 비율 (나머지는 cross)

// ── 시차 / LERP ───────────────────────────
const LERP = 0.04;

// ── 자이로스코프 ──────────────────────────
const GYRO_SENSITIVITY = 30; // gamma/beta 정규화 제수

// ── 앰비언트 드리프트 ─────────────────────────────
const IDLE_THRESHOLD_SECS = 1.5; // 마우스 정지 후 드리프트 시작까지 지연 (초)
const DRIFT_FADE_SECS = 1.0; // 드리프트 블렌드 전환 시간 (초)
const DRIFT_AMPLITUDE = 0.3; // 드리프트 최대 진폭 (-1~1 범위 기준)
const DRIFT_SPEED_X = 0.06; // X축 드리프트 주파수 (Hz)
const DRIFT_SPEED_Y = 0.04; // Y축 드리프트 주파수 (Hz, X와 다름)
const DRIFT_PHASE_OFFSET = 1.1; // Y축 위상 오프셋 (rad, 리사주 패턴)

// ── 트윙클 ────────────────────────────────
const TWINKLE_GROUP_SIZE = 100;
const TWINKLE_GROUP_COUNT = 3;
const TWINKLE_SPEED_MIN = 0.8;
const TWINKLE_SPEED_VARIANCE = 1.2; // 최대 속도 = MIN + VARIANCE
const TWINKLE_BRIGHTNESS_MIN = 0.4;
const TWINKLE_BRIGHTNESS_RANGE = 0.6; // 최대 밝기 = MIN + RANGE

// ── 팔레트 ────────────────────────────────
const NEAR_PALETTE = [0xffffff, 0xffffff, 0xc0c0c0, 0x00ffff];
const MID_PALETTE = [0xffffff, 0xc0c0c0, 0xc0c0c0, 0x008080];
const FAR_PALETTE = [0xc0c0c0, 0x008080, 0x008080, 0x000080];

// ── near 카운트 (NEAR_TOTAL · NEAR_DOT_RATIO 파생) ──────────
const NEAR_DOT_COUNT = Math.floor(NEAR_TOTAL * NEAR_DOT_RATIO);
const NEAR_CROSS_COUNT = NEAR_TOTAL - NEAR_DOT_COUNT;

type LayerConfigType = {
  count: number;
  size: number;
  texSize: number;
  cross?: boolean;
  palette: number[];
  parallax: number;
};

// size: render buffer 픽셀 단위 (CSS 픽셀은 PIXEL_SCALE배)
const LAYERS: LayerConfigType[] = [
  { count: 800, size: 2, texSize: 1, palette: FAR_PALETTE, parallax: 3 },
  { count: 400, size: 2, texSize: 2, palette: MID_PALETTE, parallax: 7 },
  { count: NEAR_DOT_COUNT, size: 4, texSize: 4, palette: NEAR_PALETTE, parallax: 15 },
  { count: NEAR_CROSS_COUNT, size: 5, texSize: 5, cross: true, palette: NEAR_PALETTE, parallax: 15 },
];

function createPixelStarTexture(size: number, cross = false): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  if (cross && size >= 5) {
    // 5×5 + 모양:
    // . . X . .
    // . . X . .
    // X X X X X
    // . . X . .
    // . . X . .
    const mid = Math.floor(size / 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, mid, size, 1); // 가로줄
    ctx.fillRect(mid, 0, 1, size); // 세로줄
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

function randomStarPositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * STAR_SPREAD_XY;
    positions[i * 3 + 1] = (Math.random() - 0.5) * STAR_SPREAD_XY;
    positions[i * 3 + 2] = (Math.random() - 0.5) * STAR_SPREAD_Z;
  }
  return positions;
}

function randomColorsFromPalette(count: number, palette: number[]): Float32Array {
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const hex = palette[Math.floor(Math.random() * palette.length)];
    const color = new THREE.Color(hex);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  return colors;
}

type SpaceBackgroundPropsType = {
  warpStrengthRef: RefObject<number>;
};

export default function SpaceBackground({ warpStrengthRef }: SpaceBackgroundPropsType) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMobile } = useBreakpoint();
  const reducedMotion = useReducedMotion();

  useEffect(function renderSpace() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // --- 렌더러 ---
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
    });
    renderer.setPixelRatio(1);
    renderer.setClearColor(BG_COLOR, 1);

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    // half-resolution: CSS 크기의 1/2로 렌더, imageRendering:pixelated로 2× 업스케일
    renderer.setSize(Math.floor(w / PIXEL_SCALE), Math.floor(h / PIXEL_SCALE), false);

    // --- 씬 / 카메라 ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, w / h, CAMERA_NEAR, CAMERA_FAR);
    camera.position.z = CAMERA_Z;

    const backgroundScene = new THREE.Scene();
    const backgroundCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    backgroundCamera.position.z = 1;
    const nebulaGeometry = new THREE.PlaneGeometry(2, 2);
    const nebulaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        aspect: { value: w / h },
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        uniform float time;
        uniform float aspect;
        const float NEBULA_SCALE = ${NEBULA_SCALE};
        const float WARP_STRENGTH = ${NEBULA_WARP_STRENGTH};
        const float THRESHOLD = ${NEBULA_THRESHOLD};
        const float DENSITY_RANGE = ${NEBULA_DENSITY_RANGE};
        const float HIGHLIGHT_THRESHOLD = ${NEBULA_HIGHLIGHT_THRESHOLD};
        const vec3 PURPLE = vec3(${NEBULA_PURPLE.join(", ")});
        const vec3 TEAL = vec3(${NEBULA_TEAL.join(", ")});
        const vec3 HIGHLIGHT = vec3(${NEBULA_HIGHLIGHT.join(", ")});
        float hash(vec2 point) {
          return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 point) {
          vec2 cell = floor(point);
          vec2 fraction = fract(point);
          vec2 blend = fraction * fraction * fraction * (fraction * (fraction * 6.0 - 15.0) + 10.0);
          float bottom = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x);
          float top = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x);
          return mix(bottom, top, blend.y);
        }
        float fbm(vec2 point) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int octave = 0; octave < ${isMobile ? MOBILE_NEBULA_OCTAVES : DESKTOP_NEBULA_OCTAVES}; octave++) {
            value += amplitude * noise(point);
            point = point * 2.0 + vec2(13.1, 7.7);
            amplitude *= 0.5;
          }
          return value / 0.96875;
        }
        void main() {
          vec2 point = (vUv - 0.5) * vec2(aspect, 1.0) / min(aspect, 1.0) * NEBULA_SCALE;
          point += vec2(time, time * 0.3);
          vec2 warp = vec2(fbm(point + vec2(4.2, 1.3)), fbm(point + vec2(8.3, 2.8))) - 0.5;
          vec2 cloudPoint = point + warp * WARP_STRENGTH;
          float density = fbm(cloudPoint);
          float cloud = smoothstep(THRESHOLD, THRESHOLD + DENSITY_RANGE, density);
          float tint = smoothstep(0.3, 0.7, fbm(cloudPoint + vec2(5.2, 9.1)));
          float highlight = smoothstep(HIGHLIGHT_THRESHOLD, 0.85, density);
          vec3 color = vec3(0.0, 0.0015, 0.005) + cloud * mix(PURPLE, TEAL, tint);
          color += highlight * HIGHLIGHT;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    backgroundScene.add(new THREE.Mesh(nebulaGeometry, nebulaMaterial));
    const meteorGeometry = new THREE.BufferGeometry();
    const meteorPositions = new THREE.BufferAttribute(new Float32Array(6), 3);
    meteorGeometry.setAttribute("position", meteorPositions);
    const meteorMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false });
    const meteor = new THREE.Line(meteorGeometry, meteorMaterial);
    meteor.frustumCulled = false;
    backgroundScene.add(meteor);
    let meteorWait = METEOR_INTERVAL_MIN + Math.random() * METEOR_INTERVAL_RANGE;
    let meteorElapsed = 0;
    let meteorX = 0;
    let meteorY = 0;
    renderer.autoClear = false;

    // --- 레이어별 Points 생성 ---
    const pointsObjects: THREE.Points[] = [];
    const materials: THREE.PointsMaterial[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const textures: THREE.Texture[] = [];

    for (const layer of LAYERS) {
      const texture = createPixelStarTexture(layer.texSize, layer.cross);
      textures.push(texture);

      const geometry = new THREE.BufferGeometry();
      const count = isMobile ? Math.floor(layer.count * MOBILE_STAR_RATIO) : layer.count;
      const positions = randomStarPositions(count);
      const colors = randomColorsFromPalette(count, layer.palette);
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: layer.size,
        map: texture,
        vertexColors: true,
        transparent: true,
        alphaTest: 0.5, // hard edge: alpha < 0.5 완전 투명, ≥ 0.5 완전 불투명
        opacity: 1.0,
        sizeAttenuation: false,
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);
      pointsObjects.push(points);
      materials.push(material);
      geometries.push(geometry);
    }

    const warpGeometry = new THREE.BufferGeometry();
    const warpCount = isMobile ? Math.floor(WARP_STAR_COUNT * MOBILE_STAR_RATIO) : WARP_STAR_COUNT;
    const warpPositions = new Float32Array(warpCount * 6);
    const warpSeeds = randomStarPositions(warpCount);
    const warpProgress = new Float32Array(warpCount);
    for (let index = 0; index < warpCount; index++) {
      warpProgress[index] = Math.random();
    }
    const warpPositionAttribute = new THREE.BufferAttribute(warpPositions, 3);
    warpGeometry.setAttribute("position", warpPositionAttribute);
    const warpMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const warpLines = new THREE.LineSegments(warpGeometry, warpMaterial);
    scene.add(warpLines);
    let warpIntensity = 0;

    // --- Twinkle 그룹 ---
    type TwinkleGroupType = {
      indices: number[];
      phase: number;
      speed: number;
      layerIndex: number;
    };
    const twinkleGroups: TwinkleGroupType[] = [];

    for (let g = 0; g < TWINKLE_GROUP_COUNT; g++) {
      const layerIndex = g % LAYERS.length;
      const count = geometries[layerIndex].getAttribute("position").count;
      const indices: number[] = [];
      for (let k = 0; k < TWINKLE_GROUP_SIZE; k++) {
        indices.push(Math.floor(Math.random() * count));
      }
      twinkleGroups.push({
        indices,
        phase: Math.random() * Math.PI * 2,
        speed: TWINKLE_SPEED_MIN + Math.random() * TWINKLE_SPEED_VARIANCE,
        layerIndex,
      });
    }

    // --- 마우스 / 자이로스코프 ---
    const mouse = { x: 0, y: 0 };
    const currentOffset = { x: 0, y: 0 };

    let isGyroActive = false;
    let lastMouseMoveTime = performance.now();

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      lastMouseMoveTime = performance.now();
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        isGyroActive = true;
        mouse.x = Math.max(-1, Math.min(1, e.gamma / GYRO_SENSITIVITY));
        mouse.y = Math.max(-1, Math.min(1, e.beta / GYRO_SENSITIVITY));
      }
    };
    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleDeviceOrientation);
    }

    // --- 리사이즈 처리 ---
    const handleResize = () => {
      const newW = canvas.clientWidth;
      const newH = canvas.clientHeight;
      if (newW === 0 || newH === 0) return;
      renderer.setSize(Math.floor(newW / PIXEL_SCALE), Math.floor(newH / PIXEL_SCALE), false);
      nebulaMaterial.uniforms.aspect.value = newW / newH;
      camera.aspect = newW / newH; // 시각적 비율은 CSS 크기 기준
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);

    // --- 애니메이션 루프 ---
    let animId: number;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      elapsed += delta;

      // 드리프트 블렌드 계산 (자이로 활성 시 드리프트 비활성)
      const idleSecs = (now - lastMouseMoveTime) / 1000;
      const driftBlend = isGyroActive
        ? 0
        : Math.min(1, Math.max(0, (idleSecs - IDLE_THRESHOLD_SECS) / DRIFT_FADE_SECS));

      // 드리프트 타겟 (Lissajous 느린 사인파)
      const driftX = Math.sin(elapsed * DRIFT_SPEED_X * Math.PI * 2) * DRIFT_AMPLITUDE;
      const driftY = Math.sin(elapsed * DRIFT_SPEED_Y * Math.PI * 2 + DRIFT_PHASE_OFFSET) * DRIFT_AMPLITUDE;

      // 최종 LERP 타겟: 마우스 ↔ 드리프트 블렌드
      const targetX = mouse.x * (1 - driftBlend) + driftX * driftBlend;
      const targetY = -mouse.y * (1 - driftBlend) + driftY * driftBlend;

      // LERP 오프셋
      currentOffset.x += (targetX - currentOffset.x) * LERP;
      currentOffset.y += (targetY - currentOffset.y) * LERP;

      // 레이어별 시차 적용
      for (let i = 0; i < pointsObjects.length; i++) {
        pointsObjects[i].position.x = currentOffset.x * LAYERS[i].parallax;
        pointsObjects[i].position.y = currentOffset.y * LAYERS[i].parallax;
      }

      // Twinkle: 특정 별의 밝기를 sin으로 진동
      for (const group of reducedMotion ? [] : twinkleGroups) {
        const opacity = 0.5 + 0.5 * Math.sin(elapsed * group.speed * Math.PI * 2 + group.phase);
        const posAttr = geometries[group.layerIndex].getAttribute("position") as THREE.BufferAttribute;
        const colorAttr = geometries[group.layerIndex].getAttribute("color") as THREE.BufferAttribute;

        for (const idx of group.indices) {
          if (idx < posAttr.count) {
            const brightness = TWINKLE_BRIGHTNESS_MIN + TWINKLE_BRIGHTNESS_RANGE * opacity;
            colorAttr.setXYZ(idx, brightness, brightness, brightness);
          }
        }
        colorAttr.needsUpdate = true;
      }

      const warpBlend = Math.min(1, delta * WARP_DAMPING);
      warpIntensity += (warpStrengthRef.current - warpIntensity) * warpBlend;
      warpMaterial.opacity = warpIntensity;
      warpLines.visible = warpIntensity > WARP_VISIBLE_THRESHOLD;
      if (warpLines.visible) {
        for (let index = 0; index < warpCount; index++) {
          warpProgress[index] = (warpProgress[index] + delta * WARP_SPEED * warpIntensity) % 1;
          const scale = WARP_MIN_SCALE + warpProgress[index];
          const tailScale = Math.max(0, scale - WARP_STREAK_LENGTH * warpIntensity);
          const x = warpSeeds[index * 3];
          const y = warpSeeds[index * 3 + 1];
          warpPositionAttribute.setXYZ(index * 2, x * tailScale, y * tailScale, WARP_DEPTH);
          warpPositionAttribute.setXYZ(index * 2 + 1, x * scale, y * scale, WARP_DEPTH);
        }
        warpPositionAttribute.needsUpdate = true;
      }

      if (!reducedMotion) {
        nebulaMaterial.uniforms.time.value = elapsed * NEBULA_FLOW_SPEED;
        meteorWait -= delta;
        if (meteorWait <= 0) {
          if (meteorElapsed === 0) {
            meteorX = -1 + Math.random() * METEOR_START_X_RANGE;
            meteorY = METEOR_START_Y_MIN + Math.random() * METEOR_START_Y_RANGE;
          }
          meteorElapsed += delta;
          const progress = Math.min(1, meteorElapsed / METEOR_DURATION);
          const x = meteorX + progress * METEOR_TRAVEL_X;
          const y = meteorY - progress * METEOR_TRAVEL_Y;
          meteorPositions.setXYZ(0, x - METEOR_TAIL_LENGTH, y + METEOR_TAIL_LENGTH, 0);
          meteorPositions.setXYZ(1, x, y, 0);
          meteorPositions.needsUpdate = true;
          meteorMaterial.opacity = Math.sin(progress * Math.PI);
          if (progress === 1) {
            meteorElapsed = 0;
            meteorWait = METEOR_INTERVAL_MIN + Math.random() * METEOR_INTERVAL_RANGE;
          }
        }
      }
      renderer.clear();
      renderer.render(backgroundScene, backgroundCamera);
      renderer.clearDepth();
      renderer.render(scene, camera);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
        return;
      }
      cancelAnimationFrame(animId);
      lastTime = performance.now();
      animate();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (!document.hidden) animate();

    // --- 정리 ---
    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      resizeObserver.disconnect();

      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const tex of textures) tex.dispose();
      nebulaGeometry.dispose();
      nebulaMaterial.dispose();
      meteorGeometry.dispose();
      meteorMaterial.dispose();
      warpGeometry.dispose();
      warpMaterial.dispose();
      renderer.dispose();
    };
  }, [isMobile, reducedMotion, warpStrengthRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: "block", imageRendering: "pixelated" }}
    />
  );
}
