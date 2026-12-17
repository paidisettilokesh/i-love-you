import React, { useEffect, useRef } from 'react';
import { ExperienceStage, siteConfig } from '../config/siteConfig';

interface CursorTrailProps {
  stage: ExperienceStage;
  reducedMotion?: boolean;
}

type ParticleKind = 'dot' | 'heart' | 'petal';

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rotation: number;
  vRot: number;
  kind: ParticleKind;
  color: string;
}

const POOL_SIZE = 56;
const COLORS = ['#E8B9C5', '#C8758B', '#D9C39A', '#FFF6F3'];

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  color: string,
  rotation = 0,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.7);
  ctx.bezierCurveTo(-s * 1.3, -s * 0.2, -s * 0.8, -s * 1.2, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.8, -s * 1.2, s * 1.3, -s * 0.2, 0, s * 0.7);
  ctx.fill();
  ctx.restore();
}

function drawMiniPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  color: string,
  rotation: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.42, size * 0.76, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const CursorTrail: React.FC<CursorTrailProps> = ({
  stage,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<ExperienceStage>(stage);
  stageRef.current = stage;

  useEffect(() => {
    if (!siteConfig.enableCursorEffects || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isTouchOnly =
      window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false;

    const pool: PooledParticle[] = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      rotation: 0,
      vRot: 0,
      kind: 'dot',
      color: COLORS[0],
    }));

    const spawnParticle = (
      x: number,
      y: number,
      kind: ParticleKind,
      vx: number,
      vy: number,
      size: number,
      maxLife: number,
    ) => {
      for (let i = 0; i < POOL_SIZE; i++) {
        if (!pool[i].active) {
          const p = pool[i];
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.life = 0;
          p.maxLife = maxLife;
          p.size = size;
          p.rotation = Math.random() * Math.PI * 2;
          p.vRot = (Math.random() - 0.5) * 0.04;
          p.kind = kind;
          p.color = COLORS[Math.floor(Math.random() * COLORS.length)];
          break;
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mouseX = -100;
    let mouseY = -100;
    let followerX = -100;
    let followerY = -100;
    let hasPointerMoved = false;
    let lastSpawnTime = 0;

    const handleMove = (clientX: number, clientY: number, pointerType: string) => {
      if (isTouchOnly && pointerType === 'touch') return;
      mouseX = clientX;
      mouseY = clientY;
      if (!hasPointerMoved) {
        followerX = mouseX;
        followerY = mouseY;
        hasPointerMoved = true;
      }

      const now = performance.now();
      const s = stageRef.current;
      const interval = s === 'rose' || s === 'final' ? 85 : 50;
      if (now - lastSpawnTime < interval) return;
      lastSpawnTime = now;

      const roll = Math.random();
      if (s === 'final') {
        if (roll < 0.42) {
          spawnParticle(
            mouseX + (Math.random() - 0.5) * 10,
            mouseY + (Math.random() - 0.5) * 10,
            'heart',
            (Math.random() - 0.5) * 0.35,
            -0.4 - Math.random() * 0.35,
            5.5,
            1.15,
          );
        }
      } else if (roll < 0.18) {
        spawnParticle(
          mouseX + (Math.random() - 0.5) * 8,
          mouseY + (Math.random() - 0.5) * 8,
          'petal',
          (Math.random() - 0.5) * 0.5,
          0.35 + Math.random() * 0.45,
          s === 'rose' ? 4.5 : 6,
          1.35,
        );
      } else {
        spawnParticle(
          mouseX + (Math.random() - 0.5) * 6,
          mouseY + (Math.random() - 0.5) * 6,
          'dot',
          (Math.random() - 0.5) * 0.3,
          -0.25 - Math.random() * 0.3,
          s === 'rose' ? 2.0 : 2.4,
          0.9,
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      handleMove(e.clientX, e.clientY, e.pointerType);
    };

    const onMouseMove = (e: MouseEvent) => {
      handleMove(e.clientX, e.clientY, 'mouse');
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = !!target?.closest('button, a, input');
      const count = isInteractive ? 7 : e.pointerType === 'touch' ? 4 : 3;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 0.6 + Math.random() * 0.9;
        spawnParticle(
          e.clientX,
          e.clientY,
          i % 2 === 0 ? 'heart' : 'dot',
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 0.2,
          i % 2 === 0 ? 5.5 : 2.4,
          0.75,
        );
      }
    };

    // Capture phase ensures Three.js / OrbitControls never block pointer tracking
    window.addEventListener('resize', resize, { passive: true });
    if (!isTouchOnly) {
      window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
      window.addEventListener('mousemove', onMouseMove, { capture: true, passive: true });
    }
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (!isTouchOnly && hasPointerMoved) {
        followerX += (mouseX - followerX) * 0.18;
        followerY += (mouseY - followerY) * 0.18;

        const followerScale = stageRef.current === 'rose' || stageRef.current === 'final' ? 6.5 : 8.2;
        const followerAlpha = stageRef.current === 'rose' ? 0.42 : 0.6;

        // Fast soft glow halo without expensive CPU shadowBlur
        ctx.save();
        ctx.globalAlpha = followerAlpha * 0.22;
        ctx.fillStyle = '#E8B9C5';
        ctx.beginPath();
        ctx.arc(followerX + 10, followerY + 12, followerScale * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawMiniHeart(ctx, followerX + 10, followerY + 12, followerScale, followerAlpha, '#E8B9C5');
      }

      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;

        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        const progress = p.life / p.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.68;

        if (p.kind === 'heart') {
          drawMiniHeart(ctx, p.x, p.y, p.size, alpha, p.color, p.rotation * 0.2);
        } else if (p.kind === 'petal') {
          drawMiniPetal(ctx, p.x, p.y, p.size, alpha, p.color, p.rotation);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
      window.removeEventListener('mousemove', onMouseMove, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    };
  }, [reducedMotion]);

  if (!siteConfig.enableCursorEffects || reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
};
