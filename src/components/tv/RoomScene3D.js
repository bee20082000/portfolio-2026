import * as THREE from 'three';

/**
 * Helper: creates a crisp procedural game texture (albedo or bump) with optional tiling.
 */
function makeGameTexture(w, h, drawFn, { repeatX = 1, repeatY = 1, pixelated = true, isData = false } = {}) {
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

function createRoundedRectShape(width, height, radius) {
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

/**
 * Soft radial ambient-occlusion contact shadow decal so every desk prop feels physically grounded.
 */
function createContactShadowTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(2, 3, 6, 0.85)');
    grad.addColorStop(0.55, 'rgba(2, 3, 6, 0.45)');
    grad.addColorStop(1, 'rgba(2, 3, 6, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

/**
 * Soft multi-lobe wispy steam / smoke puff sprite texture for the hot coffee mug.
 */
function createSteamPuffTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const lobes = [
      { x: 64, y: 64, r: 46, a: 0.34 },
      { x: 48, y: 56, r: 34, a: 0.24 },
      { x: 80, y: 68, r: 32, a: 0.22 },
      { x: 62, y: 46, r: 28, a: 0.2 },
    ];
    lobes.forEach(({ x, y, r, a }) => {
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(255, 246, 232, ${a})`);
      g.addColorStop(0.55, `rgba(235, 224, 212, ${a * 0.45})`);
      g.addColorStop(1, 'rgba(235, 224, 212, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

/**
 * 1980s vertical wood-slat wall paneling (albedo + bump map for realistic lamp/CRT specular depth)
 */
function createWoodPanelWallTextures() {
  const albedo = makeGameTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#241811';
    ctx.fillRect(0, 0, w, h);
    const slats = 8;
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2c1d14' : '#22160f';
      ctx.fillRect(i * sw, 0, sw - 3, h);
      for (let g = 0; g < 36; g++) {
        const gx = i * sw + ((g * 9 + i * 5) % (sw - 4));
        const gy = (g * 23) % h;
        ctx.fillStyle = g % 2 === 0 ? 'rgba(8, 5, 3, 0.32)' : 'rgba(104, 68, 44, 0.2)';
        ctx.fillRect(gx, gy, 1.5, 18 + (g % 26));
      }
      // Beveled groove
      ctx.fillStyle = '#110a07';
      ctx.fillRect((i + 1) * sw - 3, 0, 3, h);
      ctx.fillStyle = 'rgba(128, 86, 56, 0.16)';
      ctx.fillRect(i * sw, 0, 1.5, h);
    }
  }, { repeatX: 6, repeatY: 3 });

  const bump = makeGameTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b0b0b0';
    ctx.fillRect(0, 0, w, h);
    const slats = 8;
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      for (let g = 0; g < 30; g++) {
        const gx = i * sw + ((g * 9 + i * 5) % (sw - 4));
        const gy = (g * 23) % h;
        ctx.fillStyle = g % 2 === 0 ? '#929292' : '#c6c6c6';
        ctx.fillRect(gx, gy, 1.5, 20 + (g % 22));
      }
      ctx.fillStyle = '#181818';
      ctx.fillRect((i + 1) * sw - 3, 0, 3, h);
    }
  }, { repeatX: 6, repeatY: 3, isData: true });

  return { albedo, bump };
}

/**
 * Rich grained dark walnut desk plank textures (albedo + bump)
 */
function createDeskWoodTextures() {
  const albedo = makeGameTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#342014';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.25) * 0.5 + 0.5;
      ctx.fillStyle = wave > 0.5 ? 'rgba(16, 9, 5, 0.24)' : 'rgba(108, 70, 42, 0.18)';
      ctx.fillRect(0, y, w, 1.5);
    }
    // Subtle surface scratches / patina
    ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
    ctx.fillRect(0, 42, w, 1.5);
    ctx.fillRect(0, 85, w, 1.5);
  }, { repeatX: 4, repeatY: 2 });

  const bump = makeGameTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#a0a0a0';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? '#888888' : '#b4b4b4';
      ctx.fillRect(0, y, w, 1);
    }
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 42, w, 2);
    ctx.fillRect(0, 85, w, 2);
  }, { repeatX: 4, repeatY: 2, isData: true });

  return { albedo, bump };
}

/**
 * Vintage 1980s woodgrain CRT cabinet side texture
 */
function createTVWoodgrainTexture() {
  return makeGameTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3f2414';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 6 === 0 ? '#28150a' : 'rgba(124, 78, 44, 0.26)';
      ctx.fillRect(0, y, w, 1.5);
    }
  }, { repeatX: 2, repeatY: 2 });
}

/**
 * Retro VHS spine label texture
 */
function createVHSSpineTexture(bgHex, accentHex, titleText, codeText) {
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

/**
 * Glowing 1980s FM Stereo Radio Tuning Dial texture ("88 · 92 · 96 · 100 · 104 · 108 MHz")
 */
function createRadioDialTexture() {
  return makeGameTexture(256, 64, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1e1307');
    grad.addColorStop(0.5, '#3b240b');
    grad.addColorStop(1, '#1a1005');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm backlit horizontal rail
    ctx.fillStyle = 'rgba(255, 196, 86, 0.35)';
    ctx.fillRect(14, 30, w - 28, 2);

    // Tick marks & FM frequencies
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

/**
 * Perforated dark metallic speaker grille texture for the 3D 80s boombox radio
 */
function createSpeakerGrilleTexture() {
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
    // Inner woofer silhouette
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 52);
    g.addColorStop(0, 'rgba(203, 213, 225, 0.22)');
    g.addColorStop(0.35, 'rgba(15, 23, 42, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/**
 * VCR emerald VFD readout display ("00:47  PLAY  HI-FI")
 */
function createVCRDisplayTexture() {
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

/**
 * Retro 1980s midnight synth / sci-fi wall poster
 */
function createRetroPosterTexture() {
  return makeGameTexture(192, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0c1026');
    grad.addColorStop(0.55, '#3b154c');
    grad.addColorStop(1, '#100c1c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(w / 2, 100, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b154c';
    for (let y = 100; y < 148; y += 9) {
      ctx.fillRect(44, y, 104, 4);
    }

    ctx.fillStyle = '#ec4899';
    ctx.fillRect(0, 148, w, 4);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    for (let y = 160; y < h; y += 14) {
      ctx.fillRect(0, y, w, 2);
    }

    ctx.strokeStyle = '#e4cb84';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NIGHT DRIVE', w / 2, 34);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 12px monospace';
    ctx.fillText('1986 · SAIGON', w / 2, 232);
  });
}

/**
 * Corkboard with pinned notes, Polaroids & red string
 */
function createCorkboardTexture() {
  return makeGameTexture(256, 192, (ctx, w, h) => {
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 18, 8, 0.32)' : 'rgba(130, 92, 54, 0.3)';
      ctx.fillRect((i * 23) % w, (i * 37) % h, 3, 3);
    }
    // Pinned yellow sticky note
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(32, 36, 56, 56);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(28, 32, 56, 56);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(56, 38, 4, 0, Math.PI * 2);
    ctx.fill();
    // Pinned Polaroid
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
    // Pinned cream index card
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(52, 112, 96, 52);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(48, 108, 96, 52);
    ctx.fillStyle = '#475569';
    ctx.fillRect(60, 124, 68, 4);
    ctx.fillRect(60, 136, 52, 4);
    // Red string connecting pins
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 38);
    ctx.lineTo(142, 30);
    ctx.lineTo(96, 114);
    ctx.stroke();
  });
}

/**
 * Live Rainy Night Window CanvasTexture (compact 128x128 for minimal GPU upload bandwidth)
 */
function createRainWindowCanvas() {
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

/**
 * Live ticking red LED digital wall clock ("11:47")
 */
function createDigitalClockCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  const draw = (time = 0) => {
    ctx.fillStyle = '#090608';
    ctx.fillRect(0, 0, 256, 96);

    const colon = Math.floor(time * 2) % 2 === 0 ? ':' : ' ';
    const secOffset = Math.floor(time / 60);
    const minute = String((47 + secOffset) % 60).padStart(2, '0');

    ctx.fillStyle = '#ff2a3c';
    ctx.shadowColor = 'rgba(255, 42, 60, 0.85)';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`11${colon}${minute}`, 128, 50);
  };

  draw(0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, texture, draw };
}

/**
 * Live animated CRT/Analog screen renderer supporting Act 1 (Intro) & Act 3 (Contact).
 *
 * PERFORMANCE: the expensive parts (radial-gradient backdrop, large Instrument Serif text with
 * shadowBlur, chromatic-split duplicates, 150 scanline rects and the vignette) are rendered ONCE
 * into cached offscreen layers. Each live frame only blits the cached layers and draws the
 * lightweight dynamic bits (timecode, REC blink, snow flecks, scan-beam, tracking tear).
 * That removes ~95% of the per-frame 2D canvas cost versus redrawing everything at 30fps.
 */
function createCRTScreenCanvas() {
  // Compact 640x480 buffer (2.56x smaller texImage2D upload than 1024x768, still crisp & readable!)
  const W = 640;
  const H = 480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const S = W / 1024; // 0.625 coordinate scale

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };

  // Static overlay: CRT scanlines + curved-glass vignette (rendered once)
  const overlay = makeCanvas();
  {
    const o = overlay.getContext('2d');
    o.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (let y = 0; y < H; y += 4) {
      o.fillRect(0, y, W, 1.5);
    }
    const vig = o.createRadialGradient(W / 2, H / 2, W * 0.27, W / 2, H / 2, W * 0.64);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
    o.fillStyle = vig;
    o.fillRect(0, 0, W, H);
  }

  // Static content layers per mode: backdrop + all non-animated text (rendered once per mode)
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

    // Static channel OSD (top-right)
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

  let fleckCount = 64;

  const draw = (time = 0, mode = 'intro', powerOnGlitch = 0) => {
    const layer = layers[mode] || (layers[mode] = buildLayer(mode));

    // TV Power-On Glitch Burst: heavy analog snow + RGB horizontal tear slices right as TV turns on!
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

    // 1. Blit cached backdrop + static text (one cheap drawImage instead of gradients + shadowBlur text)
    ctx.globalAlpha = 1;
    ctx.drawImage(layer, glitchWindow ? jitterX * 0.5 : 0, 0);
    if (glitchWindow) {
      // Cheap analog tracking ghost (two translucent shifted copies)
      ctx.globalAlpha = 0.22;
      ctx.drawImage(layer, jitterX * 1.4 + 4, 0);
      ctx.drawImage(layer, -jitterX * 1.4 - 4, 0);
      ctx.globalAlpha = 1;
    }

    // 2. Dynamic OSD (scaled to 640x480): REC blink + running 24fps timecode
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

    // 3. Pulsing scroll cue (intro only)
    if (mode !== 'contact') {
      const pulse = 0.72 + 0.28 * Math.sin(time * 3.1);
      ctx.textAlign = 'center';
      ctx.font = 'italic 24px "Instrument Serif", Georgia, serif';
      ctx.fillStyle = `rgba(255, 210, 105, ${pulse.toFixed(2)})`;
      ctx.fillText('Scroll to zoom into the TV ↓', W / 2, 384 + Math.sin(time * 3.1) * 3);
    }

    // 4. Animated analog static micro-flecks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    for (let i = 0; i < fleckCount; i++) {
      const rx = ((Math.sin(time * 43.3 + i * 19.7) * 0.5 + 0.5) * W) | 0;
      const ry = ((Math.cos(time * 31.1 + i * 31.3) * 0.5 + 0.5) * H) | 0;
      ctx.fillRect(rx, ry, 5 + (i % 7), 2);
    }

    // 5. Rolling analog CRT phosphor scan-beam
    const barY = ((time * 165) % (H + 180)) - 90;
    const barGrad = ctx.createLinearGradient(0, barY - 68, 0, barY + 68);
    barGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    barGrad.addColorStop(0.5, `rgba(125, 211, 252, ${(0.18 * flicker).toFixed(3)})`);
    barGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, barY - 68, W, 136);

    // 6. VHS tracking tear on glitch window
    if (glitchWindow) {
      const sliceY = ((time * 430) % (H - 60)) + 30;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(0, sliceY, W, 8);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fillRect(0, sliceY + 10, W, 4);
    }

    // 7. Cached scanlines + curved-glass vignette (single blit)
    ctx.drawImage(overlay, 0, 0);
  };

  draw(0, 'intro');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      // Fonts finished loading -> rebuild cached static layers with the real typeface
      Object.keys(layers).forEach((k) => delete layers[k]);
      draw(0, 'intro');
      texture.needsUpdate = true;
    }).catch(() => { });
  }

  const setDetail = (count) => {
    fleckCount = count;
  };

  return { canvas, texture, draw, setDetail };
}

/**
 * Cork filter pixel texture for the first-person POV cigarette.
 */
function createCorkFilterTexture() {
  return makeGameTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#c9823c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 48, 16, 0.38)' : 'rgba(245, 200, 140, 0.32)';
      ctx.fillRect((i * 19) % w, (i * 29) % h, 3, 2);
    }
  });
}

/**
 * Lightweight 128x128 procedural wispy volumetric game-smoke texture (generated once at startup).
 * Layered off-center cloud lobes + subtle top-lit shading + wispy tendrils & retro game grain.
 */
function createGameSmokeTexture() {
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  // 1. Multi-lobe organic cloud silhouette (top-lit warm/bright lobes + cooler underside for 3D depth)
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

  // 2. Subtle curling wispy filaments for realistic smoke definition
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

  // 3. Soft radial edge mask + subtle indie-game dither grain so edges never clip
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

/**
 * Builds a realistic indie-game 1980s late-night room (inspired by Fears to Fathom):
 * - Bump-mapped wood-paneled walls & walnut desk + grounded AO contact shadows under every prop
 * - Beveled woodgrain 1980s CRT TV with knurled dials, RCA AV jacks, telescoping rabbit-ear antennas & VCR deck
 * - Steaming glazed ceramic coffee mug with curved handle & rising translucent smoke wisps
 * - Sculpted brass banker's lamp with glowing emerald glass shade & dangling pull-chain
 * - Multi-part retro NES-style game controller with 3D D-pad, buttons & trailing cable
 * - Labeled VHS tape stack, rainy midnight window with 3D venetian blinds, corkboard, poster & live LED clock
 */
export function buildRoomScene3D() {
  const group = new THREE.Group();
  const geometries = [];
  const materials = [];
  const textures = [];

  const track = (geo, mat, tex) => {
    if (geo) geometries.push(geo);
    if (mat) materials.push(mat);
    if (tex) textures.push(tex);
  };

  // Helper to place grounded contact AO shadows on the desk surface (y = -1.445)
  const aoTex = createContactShadowTexture();
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const aoGeo = new THREE.PlaneGeometry(1, 1);
  aoGeo.rotateX(-Math.PI / 2);
  track(aoGeo, aoMat, aoTex);

  const addDeskShadow = (x, z, sx, sz) => {
    const m = new THREE.Mesh(aoGeo, aoMat);
    m.position.set(x, -1.445, z);
    m.scale.set(sx, 1, sz);
    group.add(m);
  };

  // ── 1. RETRO LOW-POLY WOOD-PANELED ROOM WALLS (PS1 LAMBERT SHADING) ──
  const wallTex = createWoodPanelWallTextures();
  const wallMat = new THREE.MeshLambertMaterial({
    map: wallTex.albedo,
  });
  const backWallGeo = new THREE.PlaneGeometry(24, 14);
  track(backWallGeo, wallMat, wallTex.albedo);
  track(null, null, wallTex.bump);
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(0, 1.4, -3.6);
  group.add(backWall);

  const sideWallGeo = new THREE.PlaneGeometry(14, 14);
  track(sideWallGeo, null);
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.position.set(-7.6, 1.4, 1.2);
  leftWall.rotation.y = Math.PI / 2;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.position.set(7.6, 1.4, 1.2);
  rightWall.rotation.y = -Math.PI / 2;
  group.add(rightWall);

  const trimGeo = new THREE.BoxGeometry(24, 0.16, 0.14);
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x1a110b });
  track(trimGeo, trimMat);
  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.set(0, -0.35, -3.52);
  group.add(trim);

  // ── 2. MOODY LOW-KEY GAME LIGHTING (3 LIGHTS MAX FOR LOW GPU POWER) ──
  const lampLight = new THREE.PointLight(0xffa447, 15.0, 17, 1.5);
  lampLight.position.set(-3.7, 1.85, 0.9);
  group.add(lampLight);

  const tvGlowLight = new THREE.PointLight(0x38bdf8, 6.8, 12, 1.65);
  tvGlowLight.position.set(-0.15, 0.55, 2.0);
  group.add(tvGlowLight);

  const interactiveLight = new THREE.PointLight(0xffe4a0, 5.8, 14, 1.6);
  interactiveLight.position.set(0, 1.5, 3.8);
  group.add(interactiveLight);

  // ── 3. RAINY MIDNIGHT WINDOW WITH REAL 3D VENETIAN BLINDS ─────
  const rainWindow = createRainWindowCanvas();
  track(null, null, rainWindow.texture);

  const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a110b, roughness: 0.75 });
  const winFrameGeo = new THREE.BoxGeometry(3.26, 3.66, 0.24);
  const winSillGeo = new THREE.BoxGeometry(3.52, 0.12, 0.42);
  track(winFrameGeo, winFrameMat);
  track(winSillGeo, null);
  const winFrame = new THREE.Mesh(winFrameGeo, winFrameMat);
  winFrame.position.set(4.7, 1.95, -3.54);
  group.add(winFrame);
  const winSill = new THREE.Mesh(winSillGeo, winFrameMat);
  winSill.position.set(4.7, 0.14, -3.42);
  group.add(winSill);

  const winGlassGeo = new THREE.PlaneGeometry(2.84, 3.24);
  const winGlassMat = new THREE.MeshBasicMaterial({ map: rainWindow.texture });
  track(winGlassGeo, winGlassMat);
  const winGlass = new THREE.Mesh(winGlassGeo, winGlassMat);
  winGlass.position.set(4.7, 1.95, -3.41);
  group.add(winGlass);

  // Real 3D tilted venetian blind slats casting physical depth
  const blindGeo = new THREE.BoxGeometry(2.8, 0.08, 0.015);
  const blindMat = new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.62, metalness: 0.18 });
  track(blindGeo, blindMat);
  for (let b = 0; b < 17; b++) {
    const slat = new THREE.Mesh(blindGeo, blindMat);
    slat.position.set(4.7, 3.45 - b * 0.185, -3.35);
    slat.rotation.x = 0.42;
    group.add(slat);
  }

  // ── 4. WALL PROPS: SYNTH POSTER, CORKBOARD & RED LED CLOCK (ZERO OVERLAP) ──
  const posterTex = createRetroPosterTexture();
  const posterGeo = new THREE.PlaneGeometry(1.75, 2.35);
  const posterMat = new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.68 });
  track(posterGeo, posterMat, posterTex);
  const poster = new THREE.Mesh(posterGeo, posterMat);
  poster.position.set(-5.65, 1.85, -3.54);
  poster.rotation.z = 0.02;
  group.add(poster);

  const corkTex = createCorkboardTexture();
  const corkFrameGeo = new THREE.BoxGeometry(2.44, 1.72, 0.1);
  const corkGeo = new THREE.PlaneGeometry(2.24, 1.52);
  const corkMat = new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.92 });
  track(corkFrameGeo, null);
  track(corkGeo, corkMat, corkTex);
  const corkFrame = new THREE.Mesh(corkFrameGeo, trimMat);
  corkFrame.position.set(-3.2, 1.48, -3.55);
  group.add(corkFrame);
  const corkMesh = new THREE.Mesh(corkGeo, corkMat);
  corkMesh.position.set(-3.2, 1.48, -3.49);
  group.add(corkMesh);

  const clockCanvas = createDigitalClockCanvas();
  track(null, null, clockCanvas.texture);
  const clkBoxGeo = new THREE.BoxGeometry(1.18, 0.46, 0.16);
  const clkBoxMat = new THREE.MeshStandardMaterial({ color: 0x111218, roughness: 0.42, metalness: 0.25 });
  const clkFaceGeo = new THREE.PlaneGeometry(1.02, 0.34);
  const clkFaceMat = new THREE.MeshBasicMaterial({ map: clockCanvas.texture });
  track(clkBoxGeo, clkBoxMat);
  track(clkFaceGeo, clkFaceMat);
  const clkBox = new THREE.Mesh(clkBoxGeo, clkBoxMat);
  clkBox.position.set(-3.2, 3.05, -3.52);
  group.add(clkBox);
  const clkFace = new THREE.Mesh(clkFaceGeo, clkFaceMat);
  clkFace.position.set(-3.2, 3.05, -3.43);
  group.add(clkFace);

  // ── 5. LOW-POLY WALNUT WOOD DESK ──────────────────────────────
  const deskTex = createDeskWoodTextures();
  const deskGeo = new THREE.BoxGeometry(16.0, 0.34, 6.0);
  const deskMat = new THREE.MeshLambertMaterial({
    map: deskTex.albedo,
  });
  track(deskGeo, deskMat, deskTex.albedo);
  track(null, null, deskTex.bump);
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.position.set(0, -1.62, -0.35);
  group.add(desk);

  // ── 6. LOW-POLY CHUNKY 1980s CRT TV RESTING FLUSH ON VCR DECK ──
  const tvGroup = new THREE.Group();
  tvGroup.position.set(0, 0.67, -0.45);
  group.add(tvGroup);
  addDeskShadow(0, -0.35, 5.2, 2.85);

  const tvShellShape = createRoundedRectShape(4.62, 3.24, 0.14);
  const tvBodyGeo = new THREE.ExtrudeGeometry(tvShellShape, {
    depth: 2.25,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 1,
    curveSegments: 3,
  });
  tvBodyGeo.center();

  const tvWoodTex = createTVWoodgrainTexture();
  const tvWoodMat = new THREE.MeshLambertMaterial({
    map: tvWoodTex,
    flatShading: true,
  });
  const tvFrontMat = new THREE.MeshLambertMaterial({
    color: 0x16181f,
  });
  track(tvBodyGeo, tvWoodMat, tvWoodTex);
  track(null, tvFrontMat);
  const tvBody = new THREE.Mesh(tvBodyGeo, tvWoodMat);
  tvGroup.add(tvBody);

  // Recessed charcoal front faceplate
  const facePlateGeo = new THREE.BoxGeometry(4.42, 3.04, 0.12);
  track(facePlateGeo, null);
  const facePlate = new THREE.Mesh(facePlateGeo, tvFrontMat);
  facePlate.position.set(0, 0, 1.15);
  tvGroup.add(facePlate);

  // Deep CRT screen hood surround
  const bezelGeo = new THREE.BoxGeometry(3.62, 2.7, 0.12);
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x090a0e, roughness: 0.32, metalness: 0.28 });
  track(bezelGeo, bezelMat);
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.set(-0.22, 0.04, 1.19);
  tvGroup.add(bezel);

  const tvBackGeo = new THREE.BoxGeometry(3.1, 2.26, 1.15);
  track(tvBackGeo, null);
  const tvBack = new THREE.Mesh(tvBackGeo, tvFrontMat);
  tvBack.position.set(0, 0, -1.55);
  tvGroup.add(tvBack);

  // Live Running CRT Screen
  const crtCanvas = createCRTScreenCanvas();
  track(null, null, crtCanvas.texture);

  const screenGeo = new THREE.PlaneGeometry(3.45, 2.52);
  const screenMat = new THREE.MeshBasicMaterial({ map: crtCanvas.texture });
  track(screenGeo, screenMat);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(-0.22, 0.04, 1.258);
  tvGroup.add(screenMesh);

  // Low-poly curved CRT glass sheen overlay
  const glassGeo = new THREE.PlaneGeometry(3.48, 2.55, 5, 4);
  const gPos = glassGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const nx = gPos.getX(i) / (3.48 / 2);
    const ny = gPos.getY(i) / (2.55 / 2);
    const bulge = Math.max(0, 1 - (nx * nx * 0.55 + ny * ny * 0.55)) * 0.085;
    gPos.setZ(i, bulge);
  }
  glassGeo.computeVertexNormals();
  const glassMat = new THREE.MeshLambertMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.045,
  });
  track(glassGeo, glassMat);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.set(-0.22, 0.04, 1.268);
  tvGroup.add(glassMesh);

  // Low-poly VHF/UHF rotary dials with chrome accent rings
  const knobGeo = new THREE.CylinderGeometry(0.145, 0.165, 0.15, 8);
  knobGeo.rotateX(Math.PI / 2);
  const knobRingGeo = new THREE.TorusGeometry(0.16, 0.016, 5, 10);
  const knobMat = new THREE.MeshLambertMaterial({ color: 0x2a2f3a, flatShading: true });
  const chromeMat = new THREE.MeshPhongMaterial({ color: 0xdbe2ec, shininess: 65, flatShading: true });
  track(knobGeo, knobMat);
  track(knobRingGeo, chromeMat);
  [0.82, 0.3].forEach((ky) => {
    const ring = new THREE.Mesh(knobRingGeo, chromeMat);
    ring.position.set(1.86, ky, 1.22);
    tvGroup.add(ring);
    const knob = new THREE.Mesh(knobGeo, knobMat);
    knob.position.set(1.86, ky, 1.27);
    tvGroup.add(knob);
  });

  // 3-Color Front RCA AV Jacks (Yellow Video, White Audio L, Red Audio R)
  const rcaGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12);
  rcaGeo.rotateX(Math.PI / 2);
  track(rcaGeo, null);
  [0xfacc15, 0xf8fafc, 0xef4444].forEach((col, i) => {
    const rMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 });
    materials.push(rMat);
    const jack = new THREE.Mesh(rcaGeo, rMat);
    jack.position.set(1.74 + i * 0.11, -1.24, 1.22);
    tvGroup.add(jack);
  });

  // Glowing red power LED + speaker grille slots
  const ledGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
  track(ledGeo, ledMat);
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(1.86, -0.96, 1.23);
  tvGroup.add(led);

  const slotGeo = new THREE.BoxGeometry(0.38, 0.028, 0.04);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x050609, roughness: 0.9 });
  track(slotGeo, slotMat);
  for (let i = 0; i < 6; i++) {
    const slot = new THREE.Mesh(slotGeo, slotMat);
    slot.position.set(1.86, -0.18 - i * 0.105, 1.22);
    tvGroup.add(slot);
  }

  // Telescoping chrome rabbit-ear antennas with swivel base dome & tip balls
  const antDomeGeo = new THREE.SphereGeometry(0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const antGeo = new THREE.CylinderGeometry(0.013, 0.022, 1.98, 10);
  const antTipGeo = new THREE.SphereGeometry(0.032, 10, 10);
  track(antDomeGeo, null);
  track(antGeo, null);
  track(antTipGeo, null);
  const antDome = new THREE.Mesh(antDomeGeo, bezelMat);
  antDome.position.set(0, 1.66, -0.1);
  tvGroup.add(antDome);

  const antLeft = new THREE.Mesh(antGeo, chromeMat);
  antLeft.position.set(-0.52, 2.38, -0.1);
  antLeft.rotation.z = 0.44;
  tvGroup.add(antLeft);
  const tipL = new THREE.Mesh(antTipGeo, bezelMat);
  tipL.position.set(-0.94, 3.27, -0.1);
  tvGroup.add(tipL);

  const antRight = new THREE.Mesh(antGeo, chromeMat);
  antRight.position.set(0.5, 2.38, -0.1);
  antRight.rotation.z = -0.38;
  tvGroup.add(antRight);
  const tipR = new THREE.Mesh(antTipGeo, bezelMat);
  tipR.position.set(0.86, 3.3, -0.1);
  tvGroup.add(tipR);

  // Realistic VCR Deck with VFD display & metallic transport buttons
  const vcrGeo = new THREE.BoxGeometry(4.32, 0.46, 2.15);
  const vcrMat = new THREE.MeshStandardMaterial({ color: 0x111319, roughness: 0.44, metalness: 0.34 });
  const vcrSlotGeo = new THREE.BoxGeometry(1.58, 0.15, 0.05);
  const vcrDispTex = createVCRDisplayTexture();
  const vcrDispGeo = new THREE.PlaneGeometry(0.96, 0.18);
  const vcrDispMat = new THREE.MeshBasicMaterial({ map: vcrDispTex });
  const vcrBtnGeo = new THREE.BoxGeometry(0.11, 0.06, 0.06);
  track(vcrGeo, vcrMat);
  track(vcrSlotGeo, null);
  track(vcrDispGeo, vcrDispMat, vcrDispTex);
  track(vcrBtnGeo, null);

  const vcr = new THREE.Mesh(vcrGeo, vcrMat);
  vcr.position.set(0, -1.23, -0.35);
  group.add(vcr);
  const vcrSlot = new THREE.Mesh(vcrSlotGeo, slotMat);
  vcrSlot.position.set(-1.05, -1.2, 0.72);
  group.add(vcrSlot);
  const vcrDisp = new THREE.Mesh(vcrDispGeo, vcrDispMat);
  vcrDisp.position.set(0.55, -1.19, 0.732);
  group.add(vcrDisp);
  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(vcrBtnGeo, chromeMat);
    btn.position.set(1.26 + b * 0.14, -1.24, 0.72);
    group.add(btn);
  }

  // ── 7. SCULPTED EMERALD BANKER'S LAMP (FAR LEFT — ZERO OVERLAP) ──
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-4.55, -1.45, 0.15);
  group.add(lampGroup);
  addDeskShadow(-4.55, 0.15, 1.4, 1.4);

  const brassMat = new THREE.MeshPhongMaterial({ color: 0xd49c30, shininess: 60, flatShading: true });
  const greenShadeMat = new THREE.MeshLambertMaterial({
    color: 0x0e7c4d,
    emissive: 0x084027,
    emissiveIntensity: 0.95,
    flatShading: true,
  });

  // Low-poly retro weighted brass base (9 radial segments)
  const basePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.52, 0),
    new THREE.Vector2(0.46, 0.1),
    new THREE.Vector2(0.24, 0.18),
    new THREE.Vector2(0.05, 0.34),
  ];
  const baseGeo = new THREE.LatheGeometry(basePts, 9);
  const stemGeo = new THREE.CylinderGeometry(0.042, 0.048, 2.05, 6);
  const shadeGeo = new THREE.CylinderGeometry(0.3, 0.46, 1.08, 8, 1, false, 0, Math.PI);
  shadeGeo.rotateZ(Math.PI / 2);
  const bulbGeo = new THREE.SphereGeometry(0.16, 6, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe6a6 });
  const chainGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.52, 4);
  const acornGeo = new THREE.SphereGeometry(0.032, 6, 5);
  track(baseGeo, brassMat);
  track(stemGeo, null);
  track(shadeGeo, greenShadeMat);
  track(bulbGeo, bulbMat);
  track(chainGeo, null);
  track(acornGeo, null);

  lampGroup.add(new THREE.Mesh(baseGeo, brassMat));
  const lampStem = new THREE.Mesh(stemGeo, brassMat);
  lampStem.position.set(0, 1.28, 0);
  lampGroup.add(lampStem);
  const lampShade = new THREE.Mesh(shadeGeo, greenShadeMat);
  lampShade.position.set(0.24, 2.26, 0.08);
  lampShade.rotation.y = 0.24;
  lampGroup.add(lampShade);
  const lampBulb = new THREE.Mesh(bulbGeo, bulbMat);
  lampBulb.position.set(0.24, 2.1, 0.08);
  lampGroup.add(lampBulb);
  const pullChain = new THREE.Mesh(chainGeo, brassMat);
  pullChain.position.set(0.06, 1.82, 0.24);
  lampGroup.add(pullChain);
  const pullAcorn = new THREE.Mesh(acornGeo, brassMat);
  pullAcorn.position.set(0.06, 1.56, 0.24);
  lampGroup.add(pullAcorn);

  // ── 8. LABELED RETRO VHS TAPE STACK (FAR RIGHT BACK — ZERO OVERLAP) ──
  addDeskShadow(5.45, -0.92, 1.45, 1.05);
  const vhsGeo = new THREE.BoxGeometry(1.08, 0.175, 0.68);
  track(vhsGeo, null);
  const vhsSpecs = [
    { bg: '#991b1b', accent: '#facc15', title: 'MIDNIGHT', code: 'T-120' },
    { bg: '#1e3a8a', accent: '#38bdf8', title: 'SAIGON 88', code: 'HQ-SP' },
    { bg: '#b45309', accent: '#fef08a', title: 'ARCHIVE 03', code: 'HI-FI' },
    { bg: '#065f46', accent: '#a7f3d0', title: 'DEMO REEL', code: 'T-120' },
    { bg: '#27272a', accent: '#f472b6', title: 'LATE SHOW', code: 'EP-6H' },
  ];
  vhsSpecs.forEach((spec, i) => {
    const spineTex = createVHSSpineTexture(spec.bg, spec.accent, spec.title, spec.code);
    const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bg, roughness: 0.62 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.5 });
    const tapeEdgeMat = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.48 });
    materials.push(bodyMat, spineMat, tapeEdgeMat);
    textures.push(spineTex);

    const tape = new THREE.Mesh(vhsGeo, [
      tapeEdgeMat, bodyMat, bodyMat, bodyMat, spineMat, bodyMat,
    ]);
    tape.position.set(5.45 + (i % 2) * 0.04, -1.362 + i * 0.178, -0.92);
    tape.rotation.y = -0.35 + i * 0.08;
    group.add(tape);
  });

  // ── 8b. CLICKABLE 3D 1980s FM STEREO BOOMBOX RADIO (MID-RIGHT, FLUSH ON DESK) ──
  // Radio body total height = 0.76 + 0.05 bevel = 0.81 (half = 0.405) -> y = -1.45 + 0.405 = -1.045
  const radioGroup = new THREE.Group();
  radioGroup.position.set(3.85, -1.045, 0.28);
  radioGroup.rotation.y = -0.32;
  group.add(radioGroup);
  addDeskShadow(3.85, 0.28, 2.25, 0.95);

  const radioHitTargets = [];
  const addRadioMesh = (mesh) => {
    mesh.userData.isRadio = true;
    radioGroup.add(mesh);
    return mesh;
  };

  // Low-poly matte-charcoal boombox body
  const radioShape = createRoundedRectShape(1.92, 0.76, 0.06);
  const radioBodyGeo = new THREE.ExtrudeGeometry(radioShape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 1,
    curveSegments: 3,
  });
  radioBodyGeo.center();
  const radioBodyMat = new THREE.MeshLambertMaterial({
    color: 0x1d212b,
    flatShading: true,
  });
  track(radioBodyGeo, radioBodyMat);
  addRadioMesh(new THREE.Mesh(radioBodyGeo, radioBodyMat));

  // Brushed aluminum upper trim strip
  const radioTrimGeo = new THREE.BoxGeometry(1.88, 0.08, 0.04);
  track(radioTrimGeo, null);
  const radioTrim = addRadioMesh(new THREE.Mesh(radioTrimGeo, chromeMat));
  radioTrim.position.set(0, 0.34, 0.3);

  // Dual perforated speaker grilles (low-poly 10-sided)
  const spkGrilleTex = createSpeakerGrilleTexture();
  const spkGrilleGeo = new THREE.CircleGeometry(0.24, 10);
  const spkGrilleMat = new THREE.MeshLambertMaterial({
    map: spkGrilleTex,
  });
  const spkRingGeo = new THREE.TorusGeometry(0.245, 0.015, 5, 10);
  track(spkGrilleGeo, spkGrilleMat, spkGrilleTex);
  track(spkRingGeo, null);

  const radioSpeakers = [];
  [-0.64, 0.64].forEach((sx) => {
    const grille = addRadioMesh(new THREE.Mesh(spkGrilleGeo, spkGrilleMat));
    grille.position.set(sx, -0.04, 0.308);
    radioSpeakers.push(grille);
    const ring = addRadioMesh(new THREE.Mesh(spkRingGeo, chromeMat));
    ring.position.set(sx, -0.04, 0.312);
  });

  // Glowing Amber FM Tuning Dial + movable red station needle
  const radioDialTex = createRadioDialTexture();
  const radioDialGeo = new THREE.PlaneGeometry(0.68, 0.18);
  const radioDialMat = new THREE.MeshBasicMaterial({ map: radioDialTex });
  const needleGeo = new THREE.BoxGeometry(0.016, 0.16, 0.012);
  const needleMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
  track(radioDialGeo, radioDialMat, radioDialTex);
  track(needleGeo, needleMat);

  const radioDial = addRadioMesh(new THREE.Mesh(radioDialGeo, radioDialMat));
  radioDial.position.set(0, 0.16, 0.308);
  const radioNeedle = new THREE.Mesh(needleGeo, needleMat);
  radioNeedle.position.set(-0.22, 0.16, 0.316);
  radioGroup.add(radioNeedle);

  // Center cassette deck door + 5 bouncing VU Meter LEDs!
  const radioDeckGeo = new THREE.BoxGeometry(0.64, 0.28, 0.03);
  const radioDeckMat = new THREE.MeshStandardMaterial({ color: 0x0d0f15, roughness: 0.38, metalness: 0.25 });
  track(radioDeckGeo, radioDeckMat);
  const radioDeck = addRadioMesh(new THREE.Mesh(radioDeckGeo, radioDeckMat));
  radioDeck.position.set(0, -0.14, 0.304);

  const vuGeo = new THREE.BoxGeometry(0.065, 0.032, 0.015);
  track(vuGeo, null);
  const vuLeds = [];
  const vuColors = [0x34d399, 0x34d399, 0xfacc15, 0xf59e0b, 0xef4444];
  vuColors.forEach((col, i) => {
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18 });
    materials.push(m);
    const ledBar = new THREE.Mesh(vuGeo, m);
    ledBar.position.set(-0.22 + i * 0.11, 0.025, 0.315);
    radioGroup.add(ledBar);
    vuLeds.push({ mesh: ledBar, mat: m, idx: i });
  });

  // Chrome carry handle + telescoping FM antenna + rotary volume/tune knobs
  const handleBarGeo = new THREE.BoxGeometry(1.42, 0.055, 0.06);
  const handlePostGeo = new THREE.BoxGeometry(0.06, 0.18, 0.06);
  const radioAntGeo = new THREE.CylinderGeometry(0.008, 0.014, 1.35, 8);
  const radioKnobGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.06, 14);
  radioKnobGeo.rotateX(Math.PI / 2);
  track(handleBarGeo, null);
  track(handlePostGeo, null);
  track(radioAntGeo, null);
  track(radioKnobGeo, null);

  const hBar = addRadioMesh(new THREE.Mesh(handleBarGeo, chromeMat));
  hBar.position.set(0, 0.56, 0);
  [-0.68, 0.68].forEach((hx) => {
    const post = addRadioMesh(new THREE.Mesh(handlePostGeo, chromeMat));
    post.position.set(hx, 0.46, 0);
  });
  const radioAnt = new THREE.Mesh(radioAntGeo, chromeMat);
  radioAnt.position.set(0.62, 0.96, -0.2);
  radioAnt.rotation.z = -0.32;
  radioGroup.add(radioAnt);

  [-0.22, 0.22].forEach((kx) => {
    const k = addRadioMesh(new THREE.Mesh(radioKnobGeo, chromeMat));
    k.position.set(kx, 0.42, 0.16);
    k.rotation.x = Math.PI / 2;
  });

  // PERF: one invisible low-poly hit proxy instead of raycasting the extruded/beveled radio meshes
  const radioProxyGeo = new THREE.BoxGeometry(2.0, 0.9, 0.7);
  const radioProxyMat = new THREE.MeshBasicMaterial({ visible: false });
  track(radioProxyGeo, radioProxyMat);
  const radioProxy = new THREE.Mesh(radioProxyGeo, radioProxyMat);
  radioProxy.userData.isRadio = true;
  radioGroup.add(radioProxy);
  radioHitTargets.push(radioProxy);

  // ── 9. REALISTIC GLAZED CERAMIC COFFEE MUG + ANIMATED STEAM (MID-LEFT FOREGROUND) ──
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-3.18, -1.45, 1.52);
  mugGroup.rotation.y = 0.55;
  group.add(mugGroup);
  addDeskShadow(-3.18, 1.52, 0.72, 0.72);

  // Low-poly ceramic mug (10-sided PS1 faceted look)
  const mugPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.19, 0),
    new THREE.Vector2(0.22, 0.44),
    new THREE.Vector2(0.188, 0.44),
    new THREE.Vector2(0.182, 0.36),
    new THREE.Vector2(0, 0.36),
  ];
  const mugGeo = new THREE.LatheGeometry(mugPts, 10);
  const mugMat = new THREE.MeshLambertMaterial({
    color: 0xe6dccb,
    flatShading: true,
  });
  const handleGeo = new THREE.TorusGeometry(0.125, 0.026, 5, 8, Math.PI * 1.15);
  const coffeeGeo = new THREE.CircleGeometry(0.184, 10);
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = new THREE.MeshLambertMaterial({ color: 0x1c0d06 });
  track(mugGeo, mugMat);
  track(handleGeo, null);
  track(coffeeGeo, coffeeMat);

  mugGroup.add(new THREE.Mesh(mugGeo, mugMat));
  const mugHandle = new THREE.Mesh(handleGeo, mugMat);
  mugHandle.position.set(0.21, 0.23, 0);
  mugHandle.rotation.z = -Math.PI * 0.58;
  mugGroup.add(mugHandle);

  const coffeeLiquid = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffeeLiquid.position.set(0, 0.375, 0);
  mugGroup.add(coffeeLiquid);

  // Lightweight Realistic Game-Styled Volumetric Smoke Texture (shared by coffee steam & cigarette smoke!)
  const smokeTex = createGameSmokeTexture();
  track(null, null, smokeTex);

  const steamPuffs = [];
  for (let i = 0; i < 8; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: 0xf4ede0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(sMat);
    const sprite = new THREE.Sprite(sMat);
    mugGroup.add(sprite);
    steamPuffs.push({
      sprite,
      mat: sMat,
      phase: i / 8,
      speed: 0.22 + (i % 4) * 0.032,
      swirlFreq: 1.6 + (i % 3) * 0.45,
      swirlAmp: 0.048 + (i % 3) * 0.018,
      rotDir: i % 2 === 0 ? 1 : -1,
      seed: i * 2.17,
    });
  }

  // ── 10. REALISTIC RETRO 8-BIT GAME CONTROLLER + TRAILING CORD (RIGHT FOREGROUND, CLEAR OF RADIO) ──
  const padGroup = new THREE.Group();
  padGroup.position.set(2.85, -1.384, 1.62);
  padGroup.rotation.y = -0.22;
  group.add(padGroup);
  addDeskShadow(2.85, 1.62, 1.25, 0.68);

  const padBodyGeo = new THREE.BoxGeometry(0.98, 0.12, 0.44);
  const padBodyMat = new THREE.MeshLambertMaterial({ color: 0xd4d4d8 });
  const padFaceGeo = new THREE.BoxGeometry(0.86, 0.02, 0.34);
  const dpadBarHGeo = new THREE.BoxGeometry(0.19, 0.04, 0.06);
  const dpadBarVGeo = new THREE.BoxGeometry(0.06, 0.04, 0.19);
  const startBtnGeo = new THREE.BoxGeometry(0.09, 0.028, 0.035);
  const padBtnGeo = new THREE.CylinderGeometry(0.046, 0.048, 0.04, 8);
  const padBtnMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const rubberMat = new THREE.MeshLambertMaterial({ color: 0x1f222a });
  track(padBodyGeo, padBodyMat);
  track(padFaceGeo, null);
  track(dpadBarHGeo, rubberMat);
  track(dpadBarVGeo, null);
  track(startBtnGeo, null);
  track(padBtnGeo, padBtnMat);

  padGroup.add(new THREE.Mesh(padBodyGeo, padBodyMat));
  const padFace = new THREE.Mesh(padFaceGeo, bezelMat);
  padFace.position.y = 0.066;
  padGroup.add(padFace);

  // 3D Cross D-Pad (left)
  const dH = new THREE.Mesh(dpadBarHGeo, rubberMat);
  dH.position.set(-0.27, 0.082, 0.01);
  padGroup.add(dH);
  const dV = new THREE.Mesh(dpadBarVGeo, rubberMat);
  dV.position.set(-0.27, 0.082, 0.01);
  padGroup.add(dV);

  // Select / Start rubber pills (middle)
  [-0.06, 0.06].forEach((sx) => {
    const sb = new THREE.Mesh(startBtnGeo, rubberMat);
    sb.position.set(sx, 0.078, 0.04);
    padGroup.add(sb);
  });

  // A / B crimson action buttons (right)
  [0.21, 0.33].forEach((bx) => {
    const btn = new THREE.Mesh(padBtnGeo, padBtnMat);
    btn.position.set(bx, 0.082, 0.035);
    padGroup.add(btn);
  });

  // Trailing dark controller cord curving cleanly left into the front-right of the VCR (zero overlap with radio!)
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.22),
    new THREE.Vector3(-0.35, -0.025, -0.52),
    new THREE.Vector3(-0.82, -0.03, -0.78),
    new THREE.Vector3(-1.28, -0.02, -0.96),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 10, 0.016, 5, false);
  track(cordGeo, null);
  padGroup.add(new THREE.Mesh(cordGeo, rubberMat));

  // ── 11. FLOATING ATMOSPHERIC DUST MOTES ───────────────────────
  const dustCount = 55;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 11;
    dustPositions[i * 3 + 1] = -0.8 + Math.random() * 4.6;
    dustPositions[i * 3 + 2] = -2.2 + Math.random() * 5.2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xffe8b8,
    size: 0.045,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });
  track(dustGeo, dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  // ── 12. COMPACT INTERACTIVE 3D POV CIGARETTE + ZIPPO LIGHTER + CRISP LOW-POLY SMOKE ──
  const povGroup = new THREE.Group();

  const cigGroup = new THREE.Group();
  cigGroup.position.set(1.06, -0.58, -1.62);
  cigGroup.rotation.set(0.18, 0.56, 0.24);
  cigGroup.scale.setScalar(0.62); // Sleeker, smaller POV cigarette tucked cleanly on the right!
  povGroup.add(cigGroup);

  // Generous invisible low-poly hit proxy for effortless hover/click on the cigarette
  const cigHitGeo = new THREE.BoxGeometry(0.85, 0.85, 2.75);
  const cigHitMat = new THREE.MeshBasicMaterial({ visible: false });
  track(cigHitGeo, cigHitMat);
  const cigHitProxy = new THREE.Mesh(cigHitGeo, cigHitMat);
  cigHitProxy.position.z = -0.15;
  cigHitProxy.userData.isCigarette = true;
  cigGroup.add(cigHitProxy);
  const cigHitTargets = [cigHitProxy];

  const cigCorkTex = createCorkFilterTexture();
  const cigFilterGeo = new THREE.CylinderGeometry(0.095, 0.1, 0.64, 8);
  cigFilterGeo.rotateX(Math.PI / 2);
  const cigFilterMat = new THREE.MeshLambertMaterial({ map: cigCorkTex, flatShading: true });
  track(cigFilterGeo, cigFilterMat, cigCorkTex);
  const cigFilter = new THREE.Mesh(cigFilterGeo, cigFilterMat);
  cigFilter.position.z = 0.72;
  cigGroup.add(cigFilter);

  const cigBandGeo = new THREE.CylinderGeometry(0.096, 0.096, 0.036, 8);
  cigBandGeo.rotateX(Math.PI / 2);
  const cigBandMat = new THREE.MeshLambertMaterial({ color: 0xe4cb84, flatShading: true });
  track(cigBandGeo, cigBandMat);
  const cigBand = new THREE.Mesh(cigBandGeo, cigBandMat);
  cigBand.position.z = 0.38;
  cigGroup.add(cigBand);

  const cigPaperGeo = new THREE.CylinderGeometry(0.09, 0.095, 1.24, 8);
  cigPaperGeo.rotateX(Math.PI / 2);
  const cigPaperMat = new THREE.MeshLambertMaterial({ color: 0xf1ece2, flatShading: true });
  track(cigPaperGeo, cigPaperMat);
  const cigPaper = new THREE.Mesh(cigPaperGeo, cigPaperMat);
  cigPaper.position.z = -0.25;
  cigGroup.add(cigPaper);

  const cigAshGeo = new THREE.CylinderGeometry(0.084, 0.09, 0.18, 8);
  cigAshGeo.rotateX(Math.PI / 2);
  const cigAshMat = new THREE.MeshLambertMaterial({ color: 0x3f3f46, flatShading: true });
  track(cigAshGeo, cigAshMat);
  const cigAsh = new THREE.Mesh(cigAshGeo, cigAshMat);
  cigAsh.position.z = -0.96;
  cigGroup.add(cigAsh);

  const cigEmberGeo = new THREE.ConeGeometry(0.082, 0.13, 7);
  cigEmberGeo.rotateX(-Math.PI / 2);
  const cigEmberMat = new THREE.MeshBasicMaterial({ color: 0x222226 });
  track(cigEmberGeo, cigEmberMat);
  const cigEmber = new THREE.Mesh(cigEmberGeo, cigEmberMat);
  cigEmber.position.z = -1.1;
  cigGroup.add(cigEmber);

  // Compact Low-Poly 3D Flip-Top Zippo Lighter
  const lighterGroup = new THREE.Group();
  lighterGroup.position.set(0.58, -2.0, -2.25);
  lighterGroup.rotation.set(0.14, 0.38, -0.18);
  lighterGroup.scale.setScalar(0.68);
  povGroup.add(lighterGroup);

  const lBodyGeo = new THREE.BoxGeometry(0.68, 0.9, 0.26);
  const lChimneyGeo = new THREE.BoxGeometry(0.3, 0.32, 0.18);
  const lWheelGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.075, 8);
  lWheelGeo.rotateX(Math.PI / 2);
  const lLidGeo = new THREE.BoxGeometry(0.68, 0.36, 0.26);
  const lDarkMat = new THREE.MeshLambertMaterial({ color: 0x262b36, flatShading: true });
  track(lBodyGeo, null);
  track(lChimneyGeo, lDarkMat);
  track(lWheelGeo, null);
  track(lLidGeo, null);

  const lBody = new THREE.Mesh(lBodyGeo, chromeMat);
  lBody.position.y = -0.28;
  lighterGroup.add(lBody);
  const lChimney = new THREE.Mesh(lChimneyGeo, lDarkMat);
  lChimney.position.set(-0.04, 0.3, 0);
  lighterGroup.add(lChimney);
  const lWheel = new THREE.Mesh(lWheelGeo, chromeMat);
  lWheel.position.set(0.19, 0.28, 0);
  lighterGroup.add(lWheel);

  const lLidPivot = new THREE.Group();
  lLidPivot.position.set(-0.34, 0.17, 0);
  lighterGroup.add(lLidPivot);
  const lLid = new THREE.Mesh(lLidGeo, chromeMat);
  lLid.position.set(0.34, 0.18, 0);
  lLidPivot.add(lLid);

  const lFlameGroup = new THREE.Group();
  lFlameGroup.position.set(-0.04, 0.53, 0);
  lFlameGroup.scale.set(0.001, 0.001, 0.001);
  lighterGroup.add(lFlameGroup);

  const lOuterFlameGeo = new THREE.ConeGeometry(0.1, 0.42, 6);
  const lOuterFlameMat = new THREE.MeshBasicMaterial({ color: 0xff7b1c, transparent: true, opacity: 0.9 });
  const lInnerFlameGeo = new THREE.ConeGeometry(0.05, 0.24, 6);
  const lInnerFlameMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  track(lOuterFlameGeo, lOuterFlameMat);
  track(lInnerFlameGeo, lInnerFlameMat);
  const lOuterFlame = new THREE.Mesh(lOuterFlameGeo, lOuterFlameMat);
  lOuterFlame.position.y = 0.19;
  lFlameGroup.add(lOuterFlame);
  const lInnerFlame = new THREE.Mesh(lInnerFlameGeo, lInnerFlameMat);
  lInnerFlame.position.y = 0.12;
  lFlameGroup.add(lInnerFlame);

  // Realistic Lightweight Game-Styled Cigarette Smoke Particle Pool (dt-driven, wispy volumetric sprites!)
  const smokeWarmCol = new THREE.Color(0xeae2d6);
  const smokeCoolCol = new THREE.Color(0xaec2dc);
  const cigSmokePool = [];
  for (let i = 0; i < 22; i++) {
    const sm = new THREE.SpriteMaterial({
      map: smokeTex,
      color: 0xdbe4f0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(sm);
    const sprite = new THREE.Sprite(sm);
    sprite.visible = false;
    povGroup.add(sprite);
    cigSmokePool.push({
      mesh: sprite,
      mat: sm,
      active: false,
      age: 0,
      maxAge: 2.2,
      vx: 0,
      vy: 0,
      vz: 0,
      rot: 0,
      rotVel: 0,
      baseScale: 0.12,
      growScale: 0.55,
      stretchY: 1.18,
      maxOpacity: 0.5,
      swaySeed: i * 1.73,
    });
  }

  let smokePoolCursor = 0;
  const spawnCigSmokePuff = (origin, isBigBurst = false) => {
    const p = cigSmokePool[smokePoolCursor];
    smokePoolCursor = (smokePoolCursor + 1) % cigSmokePool.length;
    p.active = true;
    p.age = 0;
    p.maxAge = isBigBurst ? 2.1 + Math.random() * 1.0 : 1.9 + Math.random() * 0.75;
    p.mesh.position.set(
      origin.x + (Math.random() - 0.5) * (isBigBurst ? 0.06 : 0.018),
      origin.y + (Math.random() - 0.5) * 0.018,
      origin.z + (Math.random() - 0.5) * (isBigBurst ? 0.06 : 0.018)
    );
    p.vx = (Math.random() - 0.5) * (isBigBurst ? 0.22 : 0.05) - (isBigBurst ? 0.13 : 0.035);
    p.vy = isBigBurst ? 0.46 + Math.random() * 0.26 : 0.29 + Math.random() * 0.12;
    p.vz = (Math.random() - 0.5) * (isBigBurst ? 0.14 : 0.04) - (isBigBurst ? 0.07 : 0.018);
    p.rot = Math.random() * Math.PI * 2;
    p.rotVel = (Math.random() - 0.5) * (isBigBurst ? 1.15 : 0.75);
    p.baseScale = isBigBurst ? 0.14 + Math.random() * 0.08 : 0.075 + Math.random() * 0.035;
    p.growScale = isBigBurst ? 0.68 + Math.random() * 0.34 : 0.36 + Math.random() * 0.18;
    p.stretchY = isBigBurst ? 1.05 + Math.random() * 0.22 : 1.28 + Math.random() * 0.22;
    p.maxOpacity = isBigBurst ? 0.54 : 0.34;
    p.mat.rotation = p.rot;
    p.mat.color.copy(smokeWarmCol);
    p.mesh.scale.set(0.01, 0.01, 1);
    p.mesh.visible = true;
  };

  let dragTimer = 0; // >0 while taking an active click puff drag
  let hoverBlend = 0;
  let pendingExhalePuffs = 0;
  let exhaleSpawnTimer = 0;
  let ambientSmokeTimer = 0;

  const triggerCigarettePuff = () => {
    dragTimer = 1.0;
    pendingExhalePuffs = 12;
    exhaleSpawnTimer = 0.07;
  };

  const emberColdCol = new THREE.Color(0x222226);
  const emberHotCol = new THREE.Color(0xff4d1a);
  const emberDragCol = new THREE.Color(0xffd060);
  const emberTmpCol = new THREE.Color();
  const cigTipLocal = new THREE.Vector3();

  // ── LIVE UPDATE LOOP ──────────────────────────────────────────
  let lastDraw = -1;
  let lastWindowDraw = -1;
  let lastClockDraw = -1;
  let crtInterval = 0.1; // 10fps crisp retro CRT (cuts texImage2D GPU bandwidth dramatically!)
  let windowInterval = 0.125; // 8fps rain
  let steamActive = 6;

  const setQuality = (tier) => {
    crtInterval = tier >= 2 ? 0.1 : tier === 1 ? 0.12 : 0.16;
    windowInterval = tier >= 2 ? 0.125 : tier === 1 ? 0.16 : 0.25;
    steamActive = tier >= 2 ? 6 : tier === 1 ? 5 : 3;
    crtCanvas.setDetail(tier >= 2 ? 28 : tier === 1 ? 20 : 12);
    for (let i = 0; i < steamPuffs.length; i++) {
      steamPuffs[i].sprite.visible = i < steamActive;
    }
  };
  let lastMode = 'intro';
  let turnedOnAt = -1;
  let lastElapsed = -1;

  const update = (elapsed, mode = 'intro', pointer = null, radioInfo = null, roomPower = 1, scrollExit = 0, isCigHovered = false) => {
    const dt = lastElapsed >= 0 ? Math.min(Math.max(elapsed - lastElapsed, 0), 0.05) : 0.016;
    lastElapsed = elapsed;
    const pwr = Math.max(0, Math.min(1, roomPower));
    if (pwr > 0.02 && turnedOnAt < 0) {
      turnedOnAt = elapsed;
    } else if (pwr <= 0.02) {
      turnedOnAt = -1;
    }
    const sinceOn = turnedOnAt >= 0 ? elapsed - turnedOnAt : 0;

    // 1. TV Screen: pitch BLACK with NO text while loading (pwr <= 0.02), then glitches into broadcast text!
    if (pwr > 0.02) {
      const glitchAmount = mode === 'intro' ? Math.max(0, 1 - sinceOn / 0.58) : 0;
      if (glitchAmount > 0.01 || mode !== lastMode || elapsed - lastDraw > crtInterval) {
        lastDraw = elapsed;
        lastMode = mode;
        crtCanvas.draw(elapsed, mode, glitchAmount);
        crtCanvas.texture.needsUpdate = true;
      }
      const screenBright = 0.15 + pwr * 0.85;
      screenMat.color.setRGB(screenBright, screenBright, screenBright);
    } else {
      screenMat.color.setRGB(0, 0, 0);
    }

    // 2. Live rainy midnight window (~8fps) + ticking LED clock (2fps!)
    if (elapsed - lastWindowDraw > windowInterval) {
      lastWindowDraw = elapsed;
      rainWindow.draw(elapsed);
      rainWindow.texture.needsUpdate = true;
    }
    if (elapsed - lastClockDraw > 0.5) {
      lastClockDraw = elapsed;
      clockCanvas.draw(elapsed);
      clockCanvas.texture.needsUpdate = true;
    }

    // 3. Realistic Lightweight Game-Styled Coffee Steam Wisps
    for (let i = 0; i < steamActive; i++) {
      const p = steamPuffs[i];
      const life = (elapsed * p.speed + p.phase) % 1;
      const y = 0.42 + life * 1.15;
      const swirlX = Math.sin(elapsed * p.swirlFreq + p.seed + life * 4.2) * (0.03 + life * p.swirlAmp * 2.1);
      const swirlZ = Math.cos(elapsed * (p.swirlFreq * 0.8) + p.seed) * (0.02 + life * p.swirlAmp * 1.4);
      const sx = 0.18 + life * 0.46;
      const sy = (0.24 + life * 0.54) * (1.15 - life * 0.18);

      p.sprite.position.set(swirlX, y, swirlZ);
      p.sprite.scale.set(sx, sy, 1);
      p.mat.rotation = p.seed + life * 1.35 * p.rotDir;
      const fadeIn = Math.min(1, life / 0.18);
      const fadeOut = Math.max(0, 1 - Math.max(0, (life - 0.42) / 0.58));
      p.mat.opacity = fadeIn * fadeOut * 0.42 * pwr;
    }

    // 3b. Compact Interactive 3D POV Cigarette & Lighter Choreography (Act 1 AND Act 3!)
    const showPov = (mode === 'intro' || mode === 'contact') && scrollExit < 0.85;
    povGroup.visible = showPov;
    if (showPov) {
      // Smooth hover response + tactile click-to-drag motion (zero sudden jumps!)
      const hoverTarget = isCigHovered ? 1 : 0;
      hoverBlend += (hoverTarget - hoverBlend) * Math.min(1, dt * 8);
      if (dragTimer > 0) {
        dragTimer = Math.max(0, dragTimer - dt * 1.45);
      }
      // Bell curve for smooth lift-to-lips & lower-back motion on click
      const dragArc = Math.sin(dragTimer * Math.PI);

      const hideDrop = Math.min(1, Math.max(0, scrollExit / 0.55));
      cigGroup.position.x = 1.06 - dragArc * 0.14;
      cigGroup.position.y = -0.58 - hideDrop * 0.8 + hoverBlend * 0.035 + dragArc * 0.11 + Math.sin(elapsed * 1.4) * 0.016;
      cigGroup.position.z = -1.62 + dragArc * 0.14;
      cigGroup.rotation.x = 0.18 + hoverBlend * 0.05 + dragArc * 0.14 + Math.sin(elapsed * 1.1) * 0.012;
      cigGroup.rotation.y = 0.56 - dragArc * 0.12;

      // Lighter lights the cigarette right after clicking "TURN ON THE TV" in Act 1; already lit in Act 3!
      const lightProg = mode === 'contact' ? 1 : turnedOnAt >= 0 ? Math.min(1, Math.max(0, (sinceOn - 0.1) / 1.75)) : 0;
      const liftIn = Math.min(1, lightProg / 0.24);
      const dropOut = lightProg > 0.72 ? Math.min(1, (lightProg - 0.72) / 0.28) : 0;
      const lighterUp = mode === 'intro' ? liftIn * (1 - dropOut) * (1 - hideDrop) : 0;

      lighterGroup.visible = lighterUp > 0.01;
      lighterGroup.position.y = -1.95 + lighterUp * 1.02;
      lighterGroup.position.x = 0.64 - (1 - lighterUp) * 0.35;
      lLidPivot.rotation.z = Math.min(1, Math.max(0, (lightProg - 0.08) / 0.16)) * (1 - dropOut) * 2.15;

      const flameIn = Math.min(1, Math.max(0, (lightProg - 0.2) / 0.1));
      const flameOut = lightProg > 0.66 ? Math.max(0, 1 - (lightProg - 0.66) / 0.08) : 1;
      const flameAmp = mode === 'intro' ? flameIn * flameOut * (1 - hideDrop) : 0;
      if (flameAmp > 0.01) {
        const flicker = 0.86 + Math.sin(elapsed * 34) * 0.14 + Math.cos(elapsed * 21) * 0.08;
        lFlameGroup.scale.set(flameAmp * 0.85, flameAmp * (0.85 + flicker * 0.26), flameAmp * 0.85);
        lFlameGroup.rotation.z = Math.sin(elapsed * 18) * 0.14;
      } else {
        lFlameGroup.scale.set(0.001, 0.001, 0.001);
      }

      // Cigarette ember flares molten orange-gold smoothly on hover or click drag!
      const ignite = Math.min(1, Math.max(0, (lightProg - 0.32) / 0.3));
      const emberBoost = Math.min(1, (0.28 + 0.22 * Math.sin(elapsed * 2.2)) + hoverBlend * 0.35 + dragArc * 0.95);
      emberTmpCol.copy(emberColdCol).lerp(emberHotCol, ignite);
      if (ignite > 0.5) {
        emberTmpCol.lerp(emberDragCol, emberBoost * 0.82);
      }
      cigEmberMat.color.copy(emberTmpCol);

      cigGroup.updateMatrix();
      cigTipLocal.set(0, 0, -1.12).applyMatrix4(cigGroup.matrix);

      // Spawn wispy game-styled smoke particles smoothly (dt-driven, never teleports!)
      const isLit = lightProg > 0.42 && hideDrop < 0.7;
      if (isLit) {
        ambientSmokeTimer -= dt;
        const spawnGap = hoverBlend > 0.3 ? 0.16 : 0.28;
        if (ambientSmokeTimer <= 0) {
          ambientSmokeTimer = spawnGap;
          spawnCigSmokePuff(cigTipLocal, hoverBlend > 0.5);
        }
        if (pendingExhalePuffs > 0) {
          exhaleSpawnTimer -= dt;
          if (exhaleSpawnTimer <= 0) {
            exhaleSpawnTimer = 0.05;
            pendingExhalePuffs -= 1;
            spawnCigSmokePuff(cigTipLocal, true);
          }
        }
      }

      // Advance all active wispy smoke particles (warm near ember -> cool midnight haze as it curls & expands)
      for (let i = 0; i < cigSmokePool.length; i++) {
        const p = cigSmokePool[i];
        if (!p.active) continue;
        p.age += dt;
        if (p.age >= p.maxAge) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        const t = p.age / p.maxAge;
        const curl = Math.sin(elapsed * 2.3 + p.swaySeed + t * 4.2) * (0.05 + t * 0.12) * dt;
        p.mesh.position.x += p.vx * dt + curl;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy *= 1 - dt * 0.28;
        p.rot += p.rotVel * dt;
        p.mat.rotation = p.rot;

        const fadeIn = Math.min(1, t / 0.16);
        const fadeOut = Math.max(0, 1 - Math.max(0, (t - 0.38) / 0.62));
        const sc = p.baseScale + Math.pow(t, 0.82) * p.growScale;
        const stretch = 1 + (p.stretchY - 1) * (1 - t * 0.65);
        p.mesh.scale.set(Math.max(0.01, sc * fadeIn), Math.max(0.01, sc * stretch * fadeIn), 1);
        p.mat.color.copy(smokeWarmCol).lerp(smokeCoolCol, Math.min(1, t * 1.35));
        p.mat.opacity = fadeIn * fadeOut * fadeOut * p.maxOpacity * (1 - hideDrop);
      }
    }

    // 3c. Live 3D Boombox Radio VU meter bounce, FM needle position & subtle speaker thump
    const radioPlaying = Boolean(radioInfo && radioInfo.isPlaying);
    const dialPos = radioInfo && typeof radioInfo.dialPos === 'number' ? radioInfo.dialPos : 0.14;
    const targetNeedleX = -0.26 + dialPos * 0.52;
    radioNeedle.position.x += (targetNeedleX - radioNeedle.position.x) * 0.14;

    if (radioPlaying) {
      const beat = Math.pow(Math.sin(elapsed * 7.4) * 0.5 + 0.5, 2) * 0.7 + Math.sin(elapsed * 15.2) * 0.2 + 0.25;
      vuLeds.forEach(({ mat, idx }) => {
        const threshold = (idx + 1) / vuLeds.length;
        mat.opacity = beat >= threshold * 0.82 ? 0.98 : 0.16;
      });
      const thump = 1 + beat * 0.035;
      radioSpeakers.forEach((s) => s.scale.set(thump, thump, 1));
    } else {
      vuLeds.forEach(({ mat }) => {
        mat.opacity = 0.14 * pwr;
      });
      radioSpeakers.forEach((s) => s.scale.set(1, 1, 1));
    }

    // 4. Room lighting power-on: dim dark (0) during standby -> full warm 80s room when TV turns on!
    lampLight.intensity = 15.0 * pwr;
    greenShadeMat.emissiveIntensity = 0.95 * pwr;
    bulbMat.color.setHex(pwr > 0.1 ? 0xffe6a6 : 0x1e222a);
    ledMat.color.setHex(pwr > 0.1 ? 0xff3b3b : 0x2b1212);
    tvGlowLight.intensity = (6.2 + Math.sin(elapsed * 23) * 0.4 + Math.sin(elapsed * 7.5) * 0.5) * pwr;

    // 5. Slow floating dust motes drift
    dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.18;
    dustPoints.position.x = Math.cos(elapsed * 0.22) * 0.14;
    dustMat.opacity = 0.4 * pwr;

    // 6. Interactive cursor-driven flashlight / warm studio light sweep (off while dark standby)
    interactiveLight.intensity = 5.8 * pwr;
    const px = pointer && Math.abs(pointer.x) <= 1.2 ? pointer.x : Math.sin(elapsed * 0.5) * 0.4;
    const py = pointer && Math.abs(pointer.y) <= 1.2 ? pointer.y : Math.cos(elapsed * 0.4) * 0.25;
    interactiveLight.position.x += (px * 5.2 - interactiveLight.position.x) * 0.08;
    interactiveLight.position.y += ((1.4 + py * 2.2) - interactiveLight.position.y) * 0.08;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    povGroup,
    tvScreenCenter: new THREE.Vector3(-0.22, 0.71, 0.8),
    radioHitTargets,
    cigHitTargets,
    triggerCigarettePuff,
    update,
    setQuality,
    dispose,
  };
}
