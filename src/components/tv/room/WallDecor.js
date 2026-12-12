import * as THREE from 'three';
import {
  createCorkboardTexture,
  createDigitalClockCanvas,
  createPersonalPosterTexture,
  createStickerTexture,
} from './roomTextures';

/**
 * Wall decorations: real flat 2D Star Wars (1983) theatrical poster photo,
 * personal Saigon/Huy mini-poster, corkboard, live real-time LED digital clock,
 * floating wall shelves with vinyls/cactus/35mm camera/design books/trophy/cube, and retro stickers.
 */
export function buildWallDecor({ group, track, trimMat }) {
  // 1. Real flat 2D Star Wars: Episode VI – Return of the Jedi (1983) poster photo
  const textureLoader = new THREE.TextureLoader();
  const starWarsTex = textureLoader.load('/asset/images/star-wars-rotj.jpg');
  starWarsTex.colorSpace = THREE.SRGBColorSpace;
  starWarsTex.anisotropy = 4;

  // Natural poster aspect ratio (252 x 396 ≈ 0.636 -> 1.88 x 2.95)
  const posterGeo = new THREE.PlaneGeometry(1.88, 2.95);
  const posterMat = new THREE.MeshLambertMaterial({ map: starWarsTex });
  track(posterGeo, posterMat, starWarsTex);
  const poster = new THREE.Mesh(posterGeo, posterMat);
  poster.position.set(-5.65, 2.05, -3.54);
  poster.rotation.z = 0.015;
  group.add(poster);

  // 2. Personal Swiss-Japanese "SAIGON · HUY DESIGN" mini poster
  const personalPosterTex = createPersonalPosterTexture();
  const personalPosterGeo = new THREE.PlaneGeometry(1.18, 1.58);
  const personalPosterMat = new THREE.MeshLambertMaterial({ map: personalPosterTex });
  track(personalPosterGeo, personalPosterMat, personalPosterTex);
  const personalPoster = new THREE.Mesh(personalPosterGeo, personalPosterMat);
  personalPoster.position.set(1.78, 2.38, -3.54);
  personalPoster.rotation.z = -0.025;
  group.add(personalPoster);

  // 3. Corkboard (mid-left, below left shelf)
  const corkTex = createCorkboardTexture();
  const corkFrameGeo = new THREE.BoxGeometry(2.36, 1.56, 0.1);
  const corkGeo = new THREE.PlaneGeometry(2.16, 1.36);
  const corkMat = new THREE.MeshLambertMaterial({ map: corkTex });
  track(corkFrameGeo, null);
  track(corkGeo, corkMat, corkTex);
  const corkFrame = new THREE.Mesh(corkFrameGeo, trimMat);
  corkFrame.position.set(-3.15, 1.35, -3.55);
  group.add(corkFrame);
  const corkMesh = new THREE.Mesh(corkGeo, corkMat);
  corkMesh.position.set(-3.15, 1.35, -3.49);
  group.add(corkMesh);

  // 4. Live Real-Time Red LED Digital Wall Clock
  const clockCanvas = createDigitalClockCanvas();
  track(null, null, clockCanvas.texture);
  const clkBoxGeo = new THREE.BoxGeometry(1.18, 0.46, 0.16);
  const clkBoxMat = new THREE.MeshLambertMaterial({ color: 0x111218, flatShading: true });
  const clkFaceGeo = new THREE.PlaneGeometry(1.02, 0.34);
  const clkFaceMat = new THREE.MeshBasicMaterial({ map: clockCanvas.texture });
  track(clkBoxGeo, clkBoxMat);
  track(clkFaceGeo, clkFaceMat);
  const clkBox = new THREE.Mesh(clkBoxGeo, clkBoxMat);
  clkBox.position.set(-3.15, 3.45, -3.52);
  group.add(clkBox);
  const clkFace = new THREE.Mesh(clkFaceGeo, clkFaceMat);
  clkFace.position.set(-3.15, 3.45, -3.43);
  group.add(clkFace);

  // 5. Floating Wooden Wall Shelves & Personal Props
  const shelfMat = new THREE.MeshLambertMaterial({ color: 0x3b2314, flatShading: true });
  const bracketGeo = new THREE.BoxGeometry(0.08, 0.24, 0.36);
  const bracketMat = new THREE.MeshLambertMaterial({ color: 0x14171f, flatShading: true });
  track(bracketGeo, shelfMat);
  track(null, bracketMat);

  // Left Shelf: vinyls + potted cactus + vintage 35mm camera
  const leftShelfGeo = new THREE.BoxGeometry(2.3, 0.1, 0.52);
  track(leftShelfGeo, null);
  const leftShelf = new THREE.Mesh(leftShelfGeo, shelfMat);
  leftShelf.position.set(-3.15, 2.42, -3.34);
  group.add(leftShelf);
  [-4.0, -2.3].forEach((bx) => {
    const br = new THREE.Mesh(bracketGeo, bracketMat);
    br.position.set(bx, 2.26, -3.4);
    group.add(br);
  });

  const vinylGeo = new THREE.BoxGeometry(0.54, 0.54, 0.03);
  track(vinylGeo, null);
  [
    { x: -3.88, z: -3.44, col: 0xd97706, rotY: 0.12 },
    { x: -3.52, z: -3.40, col: 0x0284c7, rotY: -0.08 },
  ].forEach((v) => {
    const vm = new THREE.MeshLambertMaterial({ color: v.col, flatShading: true });
    track(null, vm);
    const sleeve = new THREE.Mesh(vinylGeo, vm);
    sleeve.position.set(v.x, 2.74, v.z);
    sleeve.rotation.set(-0.14, v.rotY, 0);
    group.add(sleeve);
  });

  const potGeo = new THREE.CylinderGeometry(0.14, 0.1, 0.2, 7);
  const potMat = new THREE.MeshLambertMaterial({ color: 0xb45309, flatShading: true });
  const cacGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.34, 6);
  const cacMat = new THREE.MeshLambertMaterial({ color: 0x15803d, flatShading: true });
  track(potGeo, potMat);
  track(cacGeo, cacMat);
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.position.set(-2.92, 2.57, -3.28);
  group.add(pot);
  const cac = new THREE.Mesh(cacGeo, cacMat);
  cac.position.set(-2.92, 2.82, -3.28);
  group.add(cac);

  const camBodyGeo = new THREE.BoxGeometry(0.36, 0.22, 0.16);
  const camTopGeo = new THREE.BoxGeometry(0.36, 0.06, 0.16);
  const camLensGeo = new THREE.CylinderGeometry(0.085, 0.09, 0.14, 8);
  camLensGeo.rotateX(Math.PI / 2);
  const camSilverMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1, flatShading: true });
  track(camBodyGeo, null);
  track(camTopGeo, camSilverMat);
  track(camLensGeo, null);
  const camBody = new THREE.Mesh(camBodyGeo, bracketMat);
  camBody.position.set(-2.36, 2.58, -3.28);
  camBody.rotation.y = 0.22;
  group.add(camBody);
  const camTop = new THREE.Mesh(camTopGeo, camSilverMat);
  camTop.position.set(-2.36, 2.72, -3.28);
  camTop.rotation.y = 0.22;
  group.add(camTop);
  const camLens = new THREE.Mesh(camLensGeo, camSilverMat);
  camLens.position.set(-2.34, 2.58, -3.16);
  camLens.rotation.y = 0.22;
  group.add(camLens);

  // Center Shelf (above TV): art books + golden award trophy + color cube
  const midShelfGeo = new THREE.BoxGeometry(2.75, 0.1, 0.52);
  track(midShelfGeo, null);
  const midShelf = new THREE.Mesh(midShelfGeo, shelfMat);
  midShelf.position.set(-0.2, 3.18, -3.34);
  group.add(midShelf);
  [-1.25, 0.85].forEach((bx) => {
    const br = new THREE.Mesh(bracketGeo, bracketMat);
    br.position.set(bx, 3.02, -3.4);
    group.add(br);
  });

  const bookGeo = new THREE.BoxGeometry(0.11, 0.56, 0.36);
  track(bookGeo, null);
  [0xdc2626, 0xf59e0b, 0x2563eb, 0xf3ead8, 0x10b981, 0x1e293b].forEach((col, i) => {
    const bm = new THREE.MeshLambertMaterial({ color: col, flatShading: true });
    track(null, bm);
    const bk = new THREE.Mesh(bookGeo, bm);
    bk.position.set(-1.26 + i * 0.125, 3.51 - (i % 2) * 0.03, -3.32);
    if (i === 5) {
      bk.rotation.z = -0.22;
      bk.position.x += 0.08;
    }
    group.add(bk);
  });

  const trophyBaseGeo = new THREE.BoxGeometry(0.24, 0.08, 0.24);
  const trophyCubeGeo = new THREE.OctahedronGeometry(0.16, 0);
  const trophyGoldMat = new THREE.MeshPhongMaterial({ color: 0xfacc15, shininess: 70, flatShading: true });
  track(trophyBaseGeo, null);
  track(trophyCubeGeo, trophyGoldMat);
  const tBase = new THREE.Mesh(trophyBaseGeo, bracketMat);
  tBase.position.set(0.22, 3.27, -3.28);
  group.add(tBase);
  const tCube = new THREE.Mesh(trophyCubeGeo, trophyGoldMat);
  tCube.position.set(0.22, 3.48, -3.28);
  tCube.rotation.set(0.3, 0.5, 0);
  group.add(tCube);

  const rubikGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const rubikMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, flatShading: true });
  track(rubikGeo, rubikMat);
  const rubik = new THREE.Mesh(rubikGeo, rubikMat);
  rubik.position.set(0.78, 3.34, -3.28);
  rubik.rotation.y = 0.42;
  group.add(rubik);

  // 6. Colorful Retro Wall Stickers
  const stickerGeo = new THREE.PlaneGeometry(0.56, 0.36);
  track(stickerGeo, null);
  const stickerSpecs = [
    { x: -4.45, y: 0.72, rot: -0.14, bg: '#facc15', fg: '#111827', label: 'SAIGON', shape: 'pill' },
    { x: -4.42, y: 3.18, rot: 0.16, bg: '#ef4444', fg: '#fff7e6', label: 'DESIGN', shape: 'pill' },
    { x: -1.62, y: 2.38, rot: -0.1, bg: '#38bdf8', fg: '#0f172a', label: "HUY '86", shape: 'pill' },
    { x: 1.72, y: 1.28, rot: 0.12, bg: '#a855f7', fg: '#fff7e6', label: 'VHS ★', shape: 'circle' },
    { x: 2.28, y: 0.85, rot: -0.18, bg: '#f97316', fg: '#111827', label: 'COFFEE', shape: 'pill' },
  ];
  stickerSpecs.forEach((st) => {
    const sTex = createStickerTexture(st.bg, st.fg, st.label, st.shape);
    const sMat = new THREE.MeshLambertMaterial({ map: sTex, transparent: true });
    track(null, sMat, sTex);
    const sm = new THREE.Mesh(stickerGeo, sMat);
    sm.position.set(st.x, st.y, -3.55);
    sm.rotation.z = st.rot;
    group.add(sm);
  });

  let lastClockDraw = -1;

  return {
    update: (elapsed) => {
      if (elapsed - lastClockDraw > 0.5) {
        lastClockDraw = elapsed;
        clockCanvas.draw();
        clockCanvas.texture.needsUpdate = true;
      }
    },
  };
}
