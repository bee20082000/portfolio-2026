import * as THREE from 'three';

// ── Compact Collector-Edition Retro Japanese CD Game Jewel Case ──
export const CD_CASE_W = 2.52;
export const CD_CASE_H = 2.26;
export const CD_CASE_D = 0.17;
export const CD_STICKER_MAX_W = 1.92;
export const CD_STICKER_MAX_H = 1.84;
export const CD_COVER_ASPECT = 16 / 10;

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

function createNormalizedUVGeometry(width, height, radius = 0.03) {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, 16);
  const posAttr = geo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvArr[i * 2] = (px + width / 2) / width;
    uvArr[i * 2 + 1] = (py + height / 2) / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return geo;
}

/**
 * Fits a cover sticker mesh to the exact natural aspect ratio of its image/video
 * inside the jewel case's sticker bounds (100% full cover visible, ZERO cropping, ZERO distortion).
 */
export function fitStickerToAspect(item, mediaWidth, mediaHeight) {
  if (!item || !item.coverMesh || !mediaWidth || !mediaHeight) return;
  const mediaAspect = mediaWidth / mediaHeight;
  const boxAspect = CD_STICKER_MAX_W / CD_STICKER_MAX_H;

  let w;
  let h;
  if (mediaAspect >= boxAspect) {
    w = CD_STICKER_MAX_W;
    h = CD_STICKER_MAX_W / mediaAspect;
  } else {
    h = CD_STICKER_MAX_H;
    w = CD_STICKER_MAX_H * mediaAspect;
  }

  item.coverMesh.scale.set(w, h, 1);
  if (item.stickerBackingMesh) {
    item.stickerBackingMesh.scale.set(w + 0.055, h + 0.055, 1);
  }
}

export function applyCoverCrop(texture) {
  if (!texture) return;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  texture.offset.set(0, 0);
  texture.needsUpdate = true;
}

/**
 * Generates a crisp aspect-matched CanvasTexture fallback for projects without cover files yet.
 */
export function createPlaceholderLabelTexture(work, targetAspect = CD_COVER_ASPECT) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round(1024 / targetAspect);
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  if (work.id === 'maggi') {
    grad.addColorStop(0, '#FFD100');
    grad.addColorStop(1, '#D9141E');
  } else if (work.id === 'nescafe_ice_roast') {
    grad.addColorStop(0, '#0EA5E9');
    grad.addColorStop(1, '#0F172A');
  } else if (work.id === 'nutifood') {
    grad.addColorStop(0, '#10B981');
    grad.addColorStop(1, '#064E3B');
  } else if (work.id === 'mitsubishi') {
    grad.addColorStop(0, '#DC2626');
    grad.addColorStop(1, '#111116');
  } else {
    grad.addColorStop(0, '#1D4ED8');
    grad.addColorStop(1, '#091638');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 247, 230, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  ctx.fillStyle = '#FFF7E6';
  ctx.font = 'bold 78px "Dela Gothic One", Georgia, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(work.name.toUpperCase(), canvas.width / 2, canvas.height / 2 - 22);

  ctx.fillStyle = 'rgba(255, 247, 230, 0.84)';
  ctx.font = '600 26px monospace';
  ctx.fillText(`EDITION ${work.year || '2026'} · SPECIAL DISC`, canvas.width / 2, canvas.height / 2 + 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural holographic CD disc texture (iridescent silver/cyan/magenta/gold optical sheen).
 */
function createHolographicDiscTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const baseGrad = ctx.createRadialGradient(cx, cy, 48, cx, cy, 250);
  baseGrad.addColorStop(0, '#1a1e2e');
  baseGrad.addColorStop(0.24, '#cbd5e1');
  baseGrad.addColorStop(0.32, '#94a3b8');
  baseGrad.addColorStop(0.62, '#e2e8f0');
  baseGrad.addColorStop(0.95, '#cbd5e1');
  baseGrad.addColorStop(1, '#475569');

  ctx.beginPath();
  ctx.arc(cx, cy, 250, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Pure metallic silver-grey anisotropic light reflection wedges (no rainbow colors)
  const slices = [
    { angle: -0.5, color: 'rgba(255, 255, 255, 0.34)' },
    { angle: 0.45, color: 'rgba(71, 85, 105, 0.32)' },
    { angle: 1.55, color: 'rgba(226, 232, 240, 0.28)' },
    { angle: 2.65, color: 'rgba(255, 255, 255, 0.34)' },
    { angle: 3.65, color: 'rgba(71, 85, 105, 0.32)' },
    { angle: 4.7, color: 'rgba(203, 213, 225, 0.26)' },
  ];
  slices.forEach(({ angle, color }) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 246, angle, angle + 0.65);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  });

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let r = 82; r <= 238; r += 14) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural Japanese CD Game Case left Obi / Spine Strip texture ("NTSC-J · VOL.01 · CD-ROM").
 */
function createJapaneseObiTexture(index, accentHex = '#E4CB84') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090B12';
  ctx.fillRect(0, 0, 128, 1024);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(122, 0, 6, 1024);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 12, 1024);

  ctx.strokeStyle = '#E4CB84';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 34, 80, 96);
  ctx.fillStyle = '#E4CB84';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('NTSC', 64, 72);
  ctx.fillText('J-CD', 64, 106);

  ctx.save();
  ctx.translate(66, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(255, 247, 230, 0.82)';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HUY ARCHIVE · VOL.${String(index + 1).padStart(2, '0')}`, 0, 0);
  ctx.restore();

  ctx.fillStyle = accentHex;
  ctx.fillRect(26, 892, 76, 10);
  ctx.fillStyle = 'rgba(255, 247, 230, 0.72)';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SLPS-${String(index + 1).padStart(2, '0')}`, 64, 944);
  ctx.fillStyle = 'rgba(255, 247, 230, 0.45)';
  ctx.font = '600 15px monospace';
  ctx.fillText('CD-ROM', 64, 976);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Shared low-poly geometry & fast retro-game materials factory for all 17 CD Jewel Cases.
 */
export function createSharedCassetteAssets() {
  const cdShellShape = createRoundedRectShape(CD_CASE_W, CD_CASE_H, 0.065);
  const cdShellGeo = new THREE.ExtrudeGeometry(cdShellShape, {
    depth: CD_CASE_D,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 8,
  });
  cdShellGeo.center();

  const cdAcrylicMat = new THREE.MeshPhongMaterial({
    color: 0x151a28,
    shininess: 110,
    specular: 0x94a3b8,
    transparent: true,
    opacity: 0.72,
  });

  // Unit 1x1 sticker geometry — scaled dynamically per project to preserve 100% full cover ratio
  const cdCoverGeo = new THREE.PlaneGeometry(1, 1);
  const cdStickerBackingMat = new THREE.MeshLambertMaterial({ color: 0x070910 });
  const cdObiGeo = new THREE.PlaneGeometry(0.25, CD_CASE_H - 0.16);

  const cdGlassGeo = new THREE.PlaneGeometry(CD_CASE_W - 0.06, CD_CASE_H - 0.06);
  const cdGlassMat = new THREE.MeshPhongMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.07,
    shininess: 110,
    depthWrite: false,
  });

  // Smooth round reflective metallic silver-grey CD disc peeking from right edge
  const cdDiscGeo = new THREE.CircleGeometry(0.94, 40);
  const cdDiscTex = createHolographicDiscTexture();
  const cdDiscMat = new THREE.MeshStandardMaterial({
    map: cdDiscTex,
    color: 0xd8dee9,
    transparent: true,
    metalness: 0.86,
    roughness: 0.16,
    side: THREE.DoubleSide,
  });

  const cdHingeGeo = new THREE.BoxGeometry(0.04, 0.17, 0.05);
  const cdHingeMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });

  // PERF: single invisible low-poly hit proxy (covers case + sliding disc) so the hover raycaster
  // never tests the high-poly beveled extrude shell, glass sheet, obi and disc meshes.
  const cdHitGeo = new THREE.BoxGeometry(CD_CASE_W + 0.64, CD_CASE_H, 0.3);
  cdHitGeo.translate(0.32, 0, 0);
  const cdHitMat = new THREE.MeshBasicMaterial({ visible: false });

  const dispose = () => {
    cdShellGeo.dispose();
    cdAcrylicMat.dispose();
    cdCoverGeo.dispose();
    cdStickerBackingMat.dispose();
    cdObiGeo.dispose();
    cdGlassGeo.dispose();
    cdGlassMat.dispose();
    cdDiscGeo.dispose();
    cdDiscTex.dispose();
    cdDiscMat.dispose();
    cdHingeGeo.dispose();
    cdHingeMat.dispose();
    cdHitGeo.dispose();
    cdHitMat.dispose();
  };

  return {
    cdShellGeo,
    cdAcrylicMat,
    cdCoverGeo,
    cdStickerBackingMat,
    cdObiGeo,
    cdGlassGeo,
    cdGlassMat,
    cdDiscGeo,
    cdDiscMat,
    cdHingeGeo,
    cdHingeMat,
    cdHitGeo,
    cdHitMat,
    dispose,
  };
}

/**
 * Instantiates a compact Retro Japanese CD Game Jewel Case for every project
 * (both static image covers and live looping video/GIF covers).
 */
export function createDarkMatteCassette(shared, workId, work = null, index = 0) {
  const group = new THREE.Group();

  const shell = new THREE.Mesh(shared.cdShellGeo, shared.cdAcrylicMat);
  shell.userData.workId = workId;
  group.add(shell);

  // Compact holographic CD disc peeking from right edge
  const discMesh = new THREE.Mesh(shared.cdDiscGeo, shared.cdDiscMat);
  discMesh.position.set(0.42, 0, -0.02);
  discMesh.userData.workId = workId;
  group.add(discMesh);

  // Subtle dark border backing behind the inset cover sticker
  const stickerBackingMesh = new THREE.Mesh(shared.cdCoverGeo, shared.cdStickerBackingMat);
  stickerBackingMesh.position.set(0.125, 0, CD_CASE_D / 2 + 0.022);
  stickerBackingMesh.scale.set(CD_STICKER_MAX_W + 0.055, CD_STICKER_MAX_W / CD_COVER_ASPECT + 0.055, 1);
  stickerBackingMesh.userData.workId = workId;
  group.add(stickerBackingMesh);

  // Full-ratio inset cover sticker (kept crisp & unlit-bright for clear portfolio readability)
  const coverMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const coverMesh = new THREE.Mesh(shared.cdCoverGeo, coverMaterial);
  coverMesh.position.set(0.125, 0, CD_CASE_D / 2 + 0.026);
  coverMesh.scale.set(CD_STICKER_MAX_W, CD_STICKER_MAX_W / CD_COVER_ASPECT, 1);
  coverMesh.userData.workId = workId;
  group.add(coverMesh);

  // Left-side Japanese Obi / Spine Strip
  const obiTex = createJapaneseObiTexture(index, work?.tagBg || '#E4CB84');
  const obiMat = new THREE.MeshLambertMaterial({ map: obiTex });
  const obiMesh = new THREE.Mesh(shared.cdObiGeo, obiMat);
  obiMesh.position.set(-1.08, 0, CD_CASE_D / 2 + 0.026);
  obiMesh.userData.workId = workId;
  group.add(obiMesh);

  // Crystal specular gloss front sheet
  const glassMesh = new THREE.Mesh(shared.cdGlassGeo, shared.cdGlassMat);
  glassMesh.position.set(0, 0, CD_CASE_D / 2 + 0.032);
  group.add(glassMesh);

  // Metallic jewel-case hinge pins
  [-0.84, 0.84].forEach((hy) => {
    const hinge = new THREE.Mesh(shared.cdHingeGeo, shared.cdHingeMat);
    hinge.position.set(-CD_CASE_W / 2 + 0.008, hy, CD_CASE_D / 2 + 0.008);
    group.add(hinge);
  });

  const hitProxy = new THREE.Mesh(shared.cdHitGeo, shared.cdHitMat);
  hitProxy.userData.workId = workId;
  group.add(hitProxy);

  return {
    group,
    kind: 'cd',
    coverAspect: CD_COVER_ASPECT,
    coverMesh,
    stickerBackingMesh,
    coverMaterial,
    discMesh,
    hitTargets: [hitProxy],
    dispose: () => {
      coverMaterial.dispose();
      obiTex.dispose();
      obiMat.dispose();
    },
  };
}
