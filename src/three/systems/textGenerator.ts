import * as THREE from 'three';
import { getPersonalizedMessages } from '../../config/messages';
import { getNameBloomProfile } from './nameBloom';

export interface TextAtlasResult {
  texture: THREE.CanvasTexture;
  cellCount: number;
  cols: number;
  rows: number;
}

/**
 * Generates a 1024x1024 botanical petal CanvasTexture:
 * - Deep crimson base, natural red blade, muted rose-pink upper edge
 * - Subtle organic petal veins radiating from the base
 * - Fine, curved personalized typography woven into the petal surface
 *   (subtle from a distance, clearly readable when zoomed in)
 */
export function createPetalTypographicTexture(
  visitorName: string,
  variantIndex: number,
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const profile = getNameBloomProfile(visitorName);

    // 1. Botanical petal gradient (bottom claw = deep crimson/burgundy, top lip = natural rose-pink)
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    if (variantIndex % 3 === 0) {
      grad.addColorStop(0, profile.accentSet.baseDark);
      grad.addColorStop(0.28, '#540B21');
      grad.addColorStop(0.68, profile.accentSet.midCrimson);
      grad.addColorStop(0.92, '#A92C4E');
      grad.addColorStop(1, profile.accentSet.rimRose);
    } else if (variantIndex % 3 === 1) {
      grad.addColorStop(0, '#270713');
      grad.addColorStop(0.32, '#5F0E26');
      grad.addColorStop(0.72, '#8E1D3D');
      grad.addColorStop(0.94, profile.accentSet.rimRose);
      grad.addColorStop(1, profile.accentSet.highlight);
    } else {
      grad.addColorStop(0, '#220610');
      grad.addColorStop(0.3, '#4A1428');
      grad.addColorStop(0.7, '#821937');
      grad.addColorStop(0.92, '#B64462');
      grad.addColorStop(1, profile.accentSet.rimRose);
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // 2. Subtle radial petal veins fanning from base claw
    ctx.save();
    ctx.lineCap = 'round';
    for (let v = -9; v <= 9; v++) {
      const spread = v / 9;
      ctx.beginPath();
      ctx.moveTo(size * 0.5 + spread * 24, size);
      ctx.quadraticCurveTo(
        size * 0.5 + spread * size * 0.24,
        size * 0.52,
        size * 0.5 + spread * size * 0.46,
        size * 0.04,
      );
      ctx.strokeStyle =
        v % 2 === 0 ? 'rgba(20, 4, 10, 0.14)' : 'rgba(232, 185, 197, 0.06)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    // 3. Soft velvety highlight along the upper rolled edge
    const rimGlow = ctx.createRadialGradient(
      size * 0.5,
      size * 0.1,
      16,
      size * 0.5,
      size * 0.15,
      size * 0.55,
    );
    rimGlow.addColorStop(0, 'rgba(255, 246, 243, 0.12)');
    rimGlow.addColorStop(0.55, 'rgba(200, 117, 139, 0.05)');
    rimGlow.addColorStop(1, 'rgba(16, 11, 14, 0)');
    ctx.fillStyle = rimGlow;
    ctx.fillRect(0, 0, size, size);

    // 4. Fine, curved personalized typography across the petal surface
    //    Subtle contrast preserves the natural rose look from afar while remaining crisp on zoom.
    const messages = getPersonalizedMessages(visitorName);
    const rows = 30;
    const rowHeight = size / rows;

    for (let r = 0; r < rows; r++) {
      const y = size - (r + 0.5) * rowHeight;
      const vNorm = r / rows;
      const fontSize = Math.round(14 + ((r + variantIndex) % 3) * 2.5 + vNorm * 3.5);
      const isSerif = (r + variantIndex) % 2 === 0;
      ctx.font = isSerif
        ? `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`
        : `400 ${Math.max(12, fontSize - 2)}px "Plus Jakarta Sans", sans-serif`;

      const msgA = messages[(r + variantIndex * 3) % messages.length];
      const msgB = messages[(r + variantIndex * 3 + 5) % messages.length];
      const sep = '   ·   ';
      const lineText = `${msgA}${sep}${msgB}${sep}${msgA}${sep}${msgB}`;

      ctx.save();
      ctx.translate(size * 0.5, y);
      const tilt = ((r % 2 === 0 ? 1 : -1) * 0.025) + (variantIndex % 3 - 1) * 0.015;
      ctx.rotate(tilt);

      // Subtle botanical contrast: low opacity at base, slightly clearer on upper petal blade
      const alpha = 0.18 + vNorm * 0.24;
      if ((r + variantIndex) % 6 === 0) {
        ctx.fillStyle = `rgba(217, 195, 154, ${Math.min(0.46, alpha + 0.05)})`; // Champagne
      } else if ((r + variantIndex) % 3 === 0) {
        ctx.fillStyle = `rgba(255, 246, 243, ${Math.min(0.44, alpha + 0.04)})`; // Warm ivory
      } else {
        ctx.fillStyle = `rgba(232, 185, 197, ${alpha})`; // Soft blush
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lineText, ((r * 67 + variantIndex * 43) % 160) - 80, 0);
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a 2048x2048 Texture Atlas of 64 personalized romantic phrases (4 cols x 16 rows)
 * used during the Stage 3 cinematic text-assembly transition.
 */
export function createTextFragmentAtlas(visitorName: string): TextAtlasResult {
  const width = 2048;
  const height = 2048;
  const cols = 4;
  const rows = 16;
  const cellW = width / cols;
  const cellH = height / rows;
  const cellCount = cols * rows;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    const messages = getPersonalizedMessages(visitorName);

    for (let i = 0; i < cellCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = col * cellW + cellW / 2;
      const cy = row * cellH + cellH / 2;

      const text = messages[i % messages.length];
      const styleVariant = i % 3;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (styleVariant === 0) {
        ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
      } else if (styleVariant === 1) {
        ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
      } else {
        ctx.font = 'italic 600 30px "Cormorant Garamond", Georgia, serif';
      }

      ctx.shadowColor = 'rgba(200, 117, 139, 0.5)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFF6F3';
      ctx.fillText(text, cx, cy, cellW - 24);
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  return { texture, cellCount, cols, rows };
}
