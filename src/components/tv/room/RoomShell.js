import * as THREE from 'three';
import {
  createDeskWoodTextures,
  createRainWindowCanvas,
  createWoodPanelWallTextures,
} from './roomTextures';

/**
 * Low-poly 1980s room shell: wood-slat walls, walnut desk, 3 moody lights,
 * bigger rainy midnight window with 3D venetian blinds, and floating dust motes.
 */
export function buildRoomShell({ group, track }) {
  // 1. Low-poly wood-paneled walls
  const wallTex = createWoodPanelWallTextures();
  const wallMat = new THREE.MeshLambertMaterial({ map: wallTex.albedo });
  const backWallGeo = new THREE.PlaneGeometry(24, 14);
  track(backWallGeo, wallMat, wallTex.albedo);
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

  // 2. Moody low-key game lighting (3 point lights max for low GPU load)
  const lampLight = new THREE.PointLight(0xffa447, 15.0, 17, 1.5);
  lampLight.position.set(-3.7, 1.85, 0.9);
  group.add(lampLight);

  const tvGlowLight = new THREE.PointLight(0x38bdf8, 6.8, 12, 1.65);
  tvGlowLight.position.set(-0.15, 0.55, 2.0);
  group.add(tvGlowLight);

  const interactiveLight = new THREE.PointLight(0xffe4a0, 5.8, 14, 1.6);
  interactiveLight.position.set(0, 1.5, 3.8);
  group.add(interactiveLight);

  // 3. Bigger rainy midnight window with 3D venetian blinds
  const rainWindow = createRainWindowCanvas();
  track(null, null, rainWindow.texture);

  const winFrameMat = new THREE.MeshLambertMaterial({ color: 0x1a110b, flatShading: true });
  const winFrameGeo = new THREE.BoxGeometry(4.55, 4.55, 0.24);
  const winSillGeo = new THREE.BoxGeometry(4.85, 0.14, 0.48);
  track(winFrameGeo, winFrameMat);
  track(winSillGeo, null);
  const winFrame = new THREE.Mesh(winFrameGeo, winFrameMat);
  winFrame.position.set(4.85, 2.08, -3.54);
  group.add(winFrame);
  const winSill = new THREE.Mesh(winSillGeo, winFrameMat);
  winSill.position.set(4.85, -0.18, -3.40);
  group.add(winSill);

  const winGlassGeo = new THREE.PlaneGeometry(4.14, 4.14);
  const winGlassMat = new THREE.MeshBasicMaterial({ map: rainWindow.texture });
  track(winGlassGeo, winGlassMat);
  const winGlass = new THREE.Mesh(winGlassGeo, winGlassMat);
  winGlass.position.set(4.85, 2.08, -3.41);
  group.add(winGlass);

  const blindGeo = new THREE.BoxGeometry(4.1, 0.08, 0.015);
  const blindMat = new THREE.MeshLambertMaterial({ color: 0x1c2028, flatShading: true });
  track(blindGeo, blindMat);
  for (let b = 0; b < 20; b++) {
    const slat = new THREE.Mesh(blindGeo, blindMat);
    slat.position.set(4.85, 3.98 - b * 0.2, -3.35);
    slat.rotation.x = 0.42;
    group.add(slat);
  }

  // 4. Low-poly walnut desk
  const deskTex = createDeskWoodTextures();
  const deskGeo = new THREE.BoxGeometry(16.0, 0.34, 6.0);
  const deskMat = new THREE.MeshLambertMaterial({ map: deskTex.albedo, flatShading: true });
  track(deskGeo, deskMat, deskTex.albedo);
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.position.set(0, -1.62, -0.35);
  group.add(desk);

  // 5. Floating atmospheric dust motes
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

  let lastWindowDraw = -1;
  let windowInterval = 0.125;

  return {
    trimMat,
    setQuality: (tier) => {
      windowInterval = tier >= 2 ? 0.125 : tier === 1 ? 0.16 : 0.25;
    },
    update: (elapsed, pwr, pointer) => {
      if (elapsed - lastWindowDraw > windowInterval) {
        lastWindowDraw = elapsed;
        rainWindow.draw(elapsed);
        rainWindow.texture.needsUpdate = true;
      }

      lampLight.intensity = 15.0 * pwr;
      tvGlowLight.intensity = (6.2 + Math.sin(elapsed * 23) * 0.4 + Math.sin(elapsed * 7.5) * 0.5) * pwr;

      dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.18;
      dustPoints.position.x = Math.cos(elapsed * 0.22) * 0.14;
      dustMat.opacity = 0.4 * pwr;

      interactiveLight.intensity = 5.8 * pwr;
      const px = pointer && Math.abs(pointer.x) <= 1.2 ? pointer.x : Math.sin(elapsed * 0.5) * 0.4;
      const py = pointer && Math.abs(pointer.y) <= 1.2 ? pointer.y : Math.cos(elapsed * 0.4) * 0.25;
      interactiveLight.position.x += (px * 5.2 - interactiveLight.position.x) * 0.08;
      interactiveLight.position.y += ((1.4 + py * 2.2) - interactiveLight.position.y) * 0.08;
    },
  };
}
