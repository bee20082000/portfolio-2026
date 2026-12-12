import * as THREE from 'three';
import {
  createCRTScreenCanvas,
  createRoundedRectShape,
  createTVWoodgrainTexture,
  createVCRDisplayTexture,
} from './roomTextures';

/**
 * 1980s CRT TV resting flush on VCR deck: woodgrain shell, live CRT broadcast canvas,
 * curved glass sheen, rotary VHF/UHF dials, RCA jacks, rabbit-ear antennas & VCR deck.
 */
export function buildTVUnit({ group, track, addDeskShadow, chromeMat }) {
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
  const tvWoodMat = new THREE.MeshLambertMaterial({ map: tvWoodTex, flatShading: true });
  const tvFrontMat = new THREE.MeshLambertMaterial({ color: 0x16181f });
  track(tvBodyGeo, tvWoodMat, tvWoodTex);
  track(null, tvFrontMat);
  tvGroup.add(new THREE.Mesh(tvBodyGeo, tvWoodMat));

  const facePlateGeo = new THREE.BoxGeometry(4.42, 3.04, 0.12);
  track(facePlateGeo, null);
  const facePlate = new THREE.Mesh(facePlateGeo, tvFrontMat);
  facePlate.position.set(0, 0, 1.15);
  tvGroup.add(facePlate);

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

  // Subtle curved CRT glass sheen overlay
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

  // VHF/UHF rotary dials
  const knobGeo = new THREE.CylinderGeometry(0.145, 0.165, 0.15, 8);
  knobGeo.rotateX(Math.PI / 2);
  const knobRingGeo = new THREE.TorusGeometry(0.16, 0.016, 5, 10);
  const knobMat = new THREE.MeshLambertMaterial({ color: 0x2a2f3a, flatShading: true });
  track(knobGeo, knobMat);
  track(knobRingGeo, null);
  [0.82, 0.3].forEach((ky) => {
    const ring = new THREE.Mesh(knobRingGeo, chromeMat);
    ring.position.set(1.86, ky, 1.22);
    tvGroup.add(ring);
    const knob = new THREE.Mesh(knobGeo, knobMat);
    knob.position.set(1.86, ky, 1.27);
    tvGroup.add(knob);
  });

  // Front RCA AV jacks
  const rcaGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12);
  rcaGeo.rotateX(Math.PI / 2);
  track(rcaGeo, null);
  [0xfacc15, 0xf8fafc, 0xef4444].forEach((col, i) => {
    const rMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 });
    track(null, rMat);
    const jack = new THREE.Mesh(rcaGeo, rMat);
    jack.position.set(1.74 + i * 0.11, -1.24, 1.22);
    tvGroup.add(jack);
  });

  // Glowing power LED + speaker grille slots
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

  // Rabbit-ear antennas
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

  // VCR Deck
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

  let lastDraw = -1;
  let lastMode = 'intro';
  let crtInterval = 0.1;

  return {
    bezelMat,
    setQuality: (tier) => {
      crtInterval = tier >= 2 ? 0.1 : tier === 1 ? 0.12 : 0.16;
      crtCanvas.setDetail(tier >= 2 ? 28 : tier === 1 ? 20 : 12);
    },
    update: (elapsed, mode, pwr, sinceOn) => {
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
      ledMat.color.setHex(pwr > 0.1 ? 0xff3b3b : 0x2b1212);
    },
  };
}
