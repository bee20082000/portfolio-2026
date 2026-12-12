import * as THREE from 'three';

/**
 * Helper: creates a crisp procedural game texture with optional tiling & pixelation.
 */
export function makeGameTexture(w, h, drawFn, { repeatX = 1, repeatY = 1, pixelated = true, isData = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = !pixelated;
  drawFn(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  if (!isData) tex.colorSpace = THREE.SRGBColorSpace;
  if (pixelated) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
  }
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export function createContactShadowTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(2, 3, 6, 0.85)');
    grad.addColorStop(0.55, 'rgba(2, 3, 6, 0.45)');
    grad.addColorStop(1, 'rgba(2, 3, 6, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createWoodPanelWallTextures() {
  const albedo = makeGameTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#231710';
    ctx.fillRect(0, 0, w, h);
    const slats = 6;
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2c1c13' : '#21150e';
      ctx.fillRect(Math.floor(i * sw), 0, Math.floor(sw) - 2, h);
      for (let g = 0; g < 10; g++) {
        const gx = Math.floor(i * sw) + ((g * 7 + i * 3) % Math.max(4, Math.floor(sw) - 3));
        const gy = (g * 19) % h;
        ctx.fillStyle = g % 2 === 0 ? 'rgba(8, 5, 3, 0.34)' : 'rgba(104, 68, 44, 0.22)';
        ctx.fillRect(gx, gy, 2, 14 + (g % 18));
      }
      ctx.fillStyle = '#0f0906';
      ctx.fillRect(Math.floor((i + 1) * sw) - 2, 0, 2, h);
    }
  }, { repeatX: 5, repeatY: 3, pixelated: true });
  return { albedo };
}

export function createDeskWoodTextures() {
  const albedo = makeGameTexture(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#331f13';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(16, 9, 5, 0.26)' : 'rgba(110, 72, 42, 0.16)';
      ctx.fillRect(0, y, w, 2);
    }
    ctx.fillStyle = 'rgba(18, 10, 5, 0.5)';
    ctx.fillRect(0, 20, w, 2);
    ctx.fillRect(0, 42, w, 2);
  }, { repeatX: 4, repeatY: 2, pixelated: true });
  return { albedo };
}

export function createTVWoodgrainTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3f2414';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 6 === 0 ? '#28150a' : 'rgba(124, 78, 44, 0.26)';
      ctx.fillRect(0, y, w, 1.5);
    }
  }, { repeatX: 2, repeatY: 2 });
}

export function createVHSSpineTexture(bgHex, accentHex, titleText, codeText) {
  return makeGameTexture(256, 48, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 26, h);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, 0, w, 3);
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 18px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText, 38, h / 2);
    ctx.fillStyle = 'rgba(255,247,230,0.72)';
    ctx.font = '600 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(codeText, w - 12, h / 2);
  });
}

export function createRadioDialTexture() {
  return makeGameTexture(256, 64, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1e1307');
    grad.addColorStop(0.5, '#3b240b');
    grad.addColorStop(1, '#1a1005');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 196, 86, 0.35)';
    ctx.fillRect(14, 30, w - 28, 2);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    const freqs = ['88', '92', '96', '100', '104', '108'];
    freqs.forEach((f, idx) => {
      const x = 24 + (idx / (freqs.length - 1)) * (w - 48);
      ctx.fillRect(x - 1, 24, 2, 12);
      ctx.fillText(f, x, 18);
    });
    ctx.fillStyle = 'rgba(255, 224, 150, 0.65)';
    ctx.font = '600 10px monospace';
    ctx.fillText('FM STEREO  ·  MHz', w / 2, 52);
  });
}

export function createSpeakerGrilleTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#14171f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#07080c';
    for (let y = 6; y < h; y += 8) {
      for (let x = 6; x < w; x += 8) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 52);
    g.addColorStop(0, 'rgba(203, 213, 225, 0.22)');
    g.addColorStop(0.35, 'rgba(15, 23, 42, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createVCRDisplayTexture() {
  return makeGameTexture(256, 48, (ctx, w, h) => {
    ctx.fillStyle = '#050c09';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#34d399';
    ctx.shadowColor = 'rgba(52, 211, 153, 0.85)';
    ctx.shadowBlur = 8;
    ctx.font = 'bold 24px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('▶ 00:47', 16, h / 2 + 1);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('HI-FI', 184, h / 2 + 1);
  });
}

export function createPersonalPosterTexture() {
  return makeGameTexture(128, 172, (ctx, w, h) => {
    ctx.fillStyle = '#f3ead8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w / 2, 66, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(14, 110, w - 28, 4);
    ctx.fillRect(14, 120, 48, 3);
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SAIGON', 14, 142);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('HUY · DESIGN', 14, 158);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }, { pixelated: true });
}

export function createStickerTexture(bg, fg, label, shape = 'pill') {
  return makeGameTexture(96, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fffdf7';
    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 24, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(4, 10, w - 8, h - 20);
      ctx.fillStyle = bg;
      ctx.fillRect(8, 14, w - 16, h - 28);
    }
    ctx.fillStyle = fg;
    ctx.font = '900 15px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 1);
  }, { pixelated: true });
}

export function createCorkboardTexture() {
  return makeGameTexture(256, 192, (ctx, w, h) => {
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 18, 8, 0.32)' : 'rgba(130, 92, 54, 0.3)';
      ctx.fillRect((i * 23) % w, (i * 37) % h, 3, 3);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(32, 36, 56, 56);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(28, 32, 56, 56);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(56, 38, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(112, 28, 68, 80);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(108, 24, 68, 80);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(116, 32, 52, 52);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(144, 52, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(52, 112, 96, 52);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(48, 108, 96, 52);
    ctx.fillStyle = '#475569';
    ctx.fillRect(60, 124, 68, 4);
    ctx.fillRect(60, 136, 52, 4);

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 38);
    ctx.lineTo(142, 30);
    ctx.lineTo(96, 114);
    ctx.stroke();
  });
}

export function createRainWindowCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const draw = (time = 0) => {
    const w = canvas.width;
    const h = canvas.height;
    const lightning = Math.sin(time * 0.73) > 0.985 ? 0.35 : 0;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, lightning > 0 ? '#2b4785' : '#071024');
    sky.addColorStop(0.65, lightning > 0 ? '#3b5fa6' : '#0f2042');
    sky.addColorStop(1, '#040915');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(219, 234, 254, 0.78)';
    ctx.beginPath();
    ctx.arc(91, 32, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#030710';
    [12, 34, 59, 81, 106, 122].forEach((tx, idx) => {
      const th = 36 + (idx % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(tx, h - th);
      ctx.lineTo(tx - 13, h);
      ctx.lineTo(tx + 13, h);
      ctx.closePath();
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.38)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 19 + time * 8) % w);
      const ry = ((i * 27 + time * 125) % (h + 16)) - 8;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 2, ry + 8);
      ctx.stroke();
    }
  };

  draw(0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  return { canvas, texture, draw };
}

export function createDigitalClockCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  const draw = () => {
    ctx.fillStyle = '#090608';
    ctx.fillRect(0, 0, 256, 96);

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const colon = Math.floor(now.getMilliseconds() / 500) % 2 === 0 ? ':' : ' ';

    ctx.fillStyle = '#ff2a3c';
    ctx.shadowColor = 'rgba(255, 42, 60, 0.85)';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${hours}${colon}${minutes}`, 128, 50);
  };

  draw();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, texture, draw };
}

export function createCRTScreenCanvas() {
  const W = 640;
  const H = 480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const S = W / 1024;

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };

  const overlay = makeCanvas();
  {
    const o = overlay.getContext('2d');
    o.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (let y = 0; y < H; y += 4) o.fillRect(0, y, W, 1.5);
    const vig = o.createRadialGradient(W / 2, H / 2, W * 0.27, W / 2, H / 2, W * 0.64);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
    o.fillStyle = vig;
    o.fillRect(0, 0, W, H);
  }

  const layers = {};
  const buildLayer = (mode) => {
    const layer = makeCanvas();
    const c = layer.getContext('2d');
    c.scale(S, S);
    const VW = 1024;
    const VH = 768;

    const bg = c.createRadialGradient(VW * 0.5, VH * 0.45, 40, VW * 0.5, VH * 0.5, VW * 0.66);
    bg.addColorStop(0, mode === 'contact' ? '#173A7E' : '#123274');
    bg.addColorStop(0.55, '#081636');
    bg.addColorStop(1, '#020612');
    c.fillStyle = bg;
    c.fillRect(0, 0, VW, VH);

    c.save();
    c.textAlign = 'right';
    c.font = '600 22px monospace';
    c.shadowColor = 'rgba(160, 255, 129, 0.55)';
    c.shadowBlur = 8;
    c.fillStyle = '#A0FF81';
    c.fillText(mode === 'contact' ? 'CH 99 · HOTLINE' : 'CH 00 · AV-1', VW - 58, 66);
    c.fillStyle = '#FFD269';
    c.font = '600 18px monospace';
    c.fillText('STEREO · HI-FI', VW - 58, 96);
    c.restore();

    const drawTitle = (text, y, size) => {
      c.save();
      c.textAlign = 'center';
      c.font = `400 ${size}px "Instrument Serif", Georgia, serif`;
      c.fillStyle = 'rgba(255, 72, 176, 0.38)';
      c.fillText(text, VW / 2 - 2.8, y);
      c.fillStyle = 'rgba(56, 189, 248, 0.38)';
      c.fillText(text, VW / 2 + 2.8, y);
      c.fillStyle = '#FFF7E6';
      c.shadowColor = 'rgba(255, 247, 230, 0.4)';
      c.shadowBlur = 14;
      c.fillText(text, VW / 2, y);
      c.restore();
    };

    if (mode === 'contact') {
      c.save();
      c.textAlign = 'center';
      c.font = 'italic 42px "Instrument Serif", Georgia, serif';
      c.fillStyle = '#FFD269';
      c.shadowColor = 'rgba(0, 0, 0, 0.85)';
      c.shadowBlur = 8;
      c.fillText('Fin · End of Broadcast', VW / 2, 178);
      c.restore();

      drawTitle('Get in touch.', 292, 110);

      c.save();
      c.textAlign = 'center';
      c.shadowColor = 'rgba(0, 0, 0, 0.9)';
      c.shadowBlur = 6;
      c.font = '400 46px "Instrument Serif", Georgia, serif';
      c.fillStyle = '#FFF7E6';
      c.fillText('Huy Nguyen — Creative Designer', VW / 2, 390);
      c.font = 'bold 34px monospace';
      c.fillStyle = '#FFD269';
      c.fillText('huy.nguyen20800@gmail.com', VW / 2, 466);
      c.fillStyle = '#A0FF81';
      c.fillText('079 373 6688  ·  SAIGON', VW / 2, 526);
      c.font = 'italic 34px "Instrument Serif", Georgia, serif';
      c.fillStyle = 'rgba(255, 247, 230, 0.9)';
      c.fillText('LinkedIn · Resume available below', VW / 2, 610);
      c.restore();
    } else {
      c.save();
      c.textAlign = 'center';
      c.font = 'italic 42px "Instrument Serif", Georgia, serif';
      c.fillStyle = '#FFD269';
      c.shadowColor = 'rgba(0, 0, 0, 0.85)';
      c.shadowBlur = 8;
      c.fillText('Saigon · Creative Designer', VW / 2, 194);
      c.restore();

      drawTitle('Hi, I am Huy.', 322, 128);

      c.save();
      c.textAlign = 'center';
      c.shadowColor = 'rgba(0, 0, 0, 0.9)';
      c.shadowBlur = 6;
      c.font = '400 42px "Instrument Serif", Georgia, serif';
      c.fillStyle = '#FFF7E6';
      c.fillText('I craft bold key visuals, packaging, and campaigns —', VW / 2, 422);
      c.fillStyle = '#FFD269';
      c.font = 'italic 44px "Instrument Serif", Georgia, serif';
      c.fillText('turning quiet brands into unforgettable stories.', VW / 2, 478);
      c.restore();
    }
    return layer;
  };

  let fleckCount = 28;

  const draw = (time = 0, mode = 'intro', powerOnGlitch = 0) => {
    const layer = layers[mode] || (layers[mode] = buildLayer(mode));

    if (powerOnGlitch > 0.01) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#040814';
      ctx.fillRect(0, 0, W, H);

      const reveal = 1 - powerOnGlitch;
      if (reveal > 0.18) {
        ctx.globalAlpha = reveal;
        const tearX = Math.sin(time * 140) * 34 * powerOnGlitch;
        ctx.drawImage(layer, tearX, 0);
        ctx.globalAlpha = 1;
      }

      const bandH = Math.max(10, H * (1 - powerOnGlitch * 0.88));
      ctx.fillStyle = `rgba(186, 230, 253, ${(powerOnGlitch * 0.42).toFixed(3)})`;
      ctx.fillRect(0, (H - bandH) / 2, W, bandH);

      for (let i = 0; i < 120; i++) {
        const sx = ((Math.sin(time * 91.7 + i * 17.3) * 0.5 + 0.5) * W) | 0;
        const sy = ((Math.cos(time * 67.3 + i * 29.1) * 0.5 + 0.5) * H) | 0;
        const sw = 18 + (i % 7) * 26;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(56, 189, 248, 0.48)' : i % 3 === 1 ? 'rgba(255, 72, 176, 0.36)' : 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(sx, sy, sw, 3 + (i % 4));
      }
      ctx.drawImage(overlay, 0, 0);
      return;
    }

    const flicker = 0.95 + 0.05 * Math.sin(time * 47);
    const glitchWindow = Math.sin(time * 1.6) > 0.94;
    const jitterX = glitchWindow ? Math.sin(time * 110) * 8 : 0;

    ctx.globalAlpha = 1;
    ctx.drawImage(layer, glitchWindow ? jitterX * 0.5 : 0, 0);
    if (glitchWindow) {
      ctx.globalAlpha = 0.22;
      ctx.drawImage(layer, jitterX * 1.4 + 4, 0);
      ctx.drawImage(layer, -jitterX * 1.4 - 4, 0);
      ctx.globalAlpha = 1;
    }

    ctx.textAlign = 'left';
    ctx.font = '600 14px monospace';
    const recBlink = Math.floor(time * 2.2) % 2 === 0;
    ctx.fillStyle = recBlink ? '#FF4D4D' : 'rgba(255, 77, 77, 0.22)';
    ctx.fillText('● PLAY', 36, 42);

    const totalSec = Math.floor(time);
    const mins = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    const frames = String(Math.floor((time % 1) * 24)).padStart(2, '0');
    ctx.fillStyle = 'rgba(160, 255, 129, 0.88)';
    ctx.font = '600 12px monospace';
    ctx.fillText(`SP  00:${mins}:${secs}:${frames}`, 36, 62);

    if (mode !== 'contact') {
      const pulse = 0.72 + 0.28 * Math.sin(time * 3.1);
      ctx.textAlign = 'center';
      ctx.font = 'italic 24px "Instrument Serif", Georgia, serif';
      ctx.fillStyle = `rgba(255, 210, 105, ${pulse.toFixed(2)})`;
      ctx.fillText('Scroll to zoom into the TV ↓', W / 2, 384 + Math.sin(time * 3.1) * 3);
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    for (let i = 0; i < fleckCount; i++) {
      const rx = ((Math.sin(time * 43.3 + i * 19.7) * 0.5 + 0.5) * W) | 0;
      const ry = ((Math.cos(time * 31.1 + i * 31.3) * 0.5 + 0.5) * H) | 0;
      ctx.fillRect(rx, ry, 5 + (i % 7), 2);
    }

    const barY = ((time * 165) % (H + 180)) - 90;
    const barGrad = ctx.createLinearGradient(0, barY - 68, 0, barY + 68);
    barGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    barGrad.addColorStop(0.5, `rgba(125, 211, 252, ${(0.18 * flicker).toFixed(3)})`);
    barGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, barY - 68, W, 136);

    if (glitchWindow) {
      const sliceY = ((time * 430) % (H - 60)) + 30;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(0, sliceY, W, 8);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fillRect(0, sliceY + 10, W, 4);
    }

    ctx.drawImage(overlay, 0, 0);
  };

  draw(0, 'intro');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      Object.keys(layers).forEach((k) => delete layers[k]);
      draw(0, 'intro');
      texture.needsUpdate = true;
    }).catch(() => {});
  }

  return {
    canvas,
    texture,
    draw,
    setDetail: (count) => {
      fleckCount = count;
    },
  };
}

export function createCorkFilterTexture() {
  return makeGameTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#c9823c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 48, 16, 0.38)' : 'rgba(245, 200, 140, 0.32)';
      ctx.fillRect((i * 19) % w, (i * 29) % h, 3, 2);
    }
  });
}

export function createGameSmokeTexture() {
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const lobes = [
    { x: 64, y: 62, r: 44, c: [228, 234, 242], a: 0.32 },
    { x: 48, y: 50, r: 34, c: [250, 252, 255], a: 0.36 },
    { x: 78, y: 54, r: 32, c: [242, 246, 252], a: 0.30 },
    { x: 58, y: 76, r: 34, c: [176, 188, 206], a: 0.28 },
    { x: 74, y: 74, r: 28, c: [164, 178, 198], a: 0.24 },
    { x: 42, y: 68, r: 24, c: [204, 214, 228], a: 0.22 },
    { x: 84, y: 44, r: 22, c: [245, 248, 255], a: 0.20 },
    { x: 54, y: 38, r: 20, c: [255, 255, 255], a: 0.22 },
  ];

  for (const l of lobes) {
    const g = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
    g.addColorStop(0, `rgba(${l.c[0]}, ${l.c[1]}, ${l.c[2]}, ${l.a})`);
    g.addColorStop(0.55, `rgba(${l.c[0]}, ${l.c[1]}, ${l.c[2]}, ${(l.a * 0.48).toFixed(3)})`);
    g.addColorStop(1, `rgba(${l.c[0]}, ${l.c[1]}, ${l.c[2]}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const ang = i * 1.05 + 0.4;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(180, 196, 218, 0.1)';
    ctx.lineWidth = 5 + (i % 3) * 3;
    ctx.beginPath();
    ctx.arc(64 + Math.cos(ang) * 14, 64 + Math.sin(ang) * 14, 18 + (i % 3) * 7, ang, ang + 1.9);
    ctx.stroke();
  }
  ctx.restore();

  const img = ctx.getImageData(0, 0, S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const idx = (y * S + x) * 4;
      const a = d[idx + 3];
      if (a === 0) continue;
      const dx = (x - S / 2) / (S / 2);
      const dy = (y - S / 2) / (S / 2);
      const dist = Math.hypot(dx, dy);
      const edge = Math.max(0, 1 - Math.max(0, (dist - 0.58) / 0.42));
      const grain = 0.88 + (((x * 37 + y * 17) ^ (x * y)) & 15) / 15 * 0.24;
      d[idx + 3] = Math.min(255, Math.floor(a * edge * edge * grain));
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}
