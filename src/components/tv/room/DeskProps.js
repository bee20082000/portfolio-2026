import * as THREE from 'three';
import {
  createRadioDialTexture,
  createRoundedRectShape,
  createSpeakerGrilleTexture,
  createVHSSpineTexture,
} from './roomTextures';

/**
 * Desk props: articulated 1980s desk lamp, VHS tape stack, clickable 3D FM Boombox Radio,
 * larger realistic ceramic coffee mug with coaster + volumetric steam, and 8-bit game controller.
 */
export function buildDeskProps({ group, track, addDeskShadow, chromeMat, bezelMat, smokeTex }) {
  // 1. Iconic 1980s Articulated Desk Lamp (far left)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-4.55, -1.45, 0.25);
  lampGroup.rotation.y = 0.22;
  group.add(lampGroup);
  addDeskShadow(-4.55, 0.25, 1.55, 1.55);

  const lampMetalMat = new THREE.MeshPhongMaterial({ color: 0xd9a036, shininess: 65, flatShading: true });
  const lampJointMat = new THREE.MeshLambertMaterial({ color: 0x1e222b, flatShading: true });
  const shadeOuterMat = new THREE.MeshLambertMaterial({
    color: 0xd43b2c,
    emissive: 0x5c140c,
    emissiveIntensity: 0.95,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const shadeInnerMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2, side: THREE.BackSide });

  const basePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.58, 0),
    new THREE.Vector2(0.54, 0.11),
    new THREE.Vector2(0.42, 0.18),
    new THREE.Vector2(0.14, 0.24),
    new THREE.Vector2(0, 0.24),
  ];
  const baseGeo = new THREE.LatheGeometry(basePts, 12);
  const switchGeo = new THREE.BoxGeometry(0.1, 0.06, 0.14);
  const armLowGeo = new THREE.CylinderGeometry(0.036, 0.042, 1.38, 7);
  const armUpGeo = new THREE.CylinderGeometry(0.032, 0.036, 1.24, 7);
  const jointGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.14, 8);
  jointGeo.rotateX(Math.PI / 2);

  const shadeNeckGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.28, 12);
  const shadeConeGeo = new THREE.CylinderGeometry(0.2, 0.64, 0.72, 14, 1, true);
  const shadeRimGeo = new THREE.TorusGeometry(0.64, 0.022, 6, 14);
  shadeRimGeo.rotateX(Math.PI / 2);
  const bulbGeo = new THREE.SphereGeometry(0.18, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe6a6 });

  track(baseGeo, lampMetalMat);
  track(switchGeo, lampJointMat);
  track(armLowGeo, null);
  track(armUpGeo, null);
  track(jointGeo, null);
  track(shadeNeckGeo, shadeOuterMat);
  track(shadeConeGeo, shadeInnerMat);
  track(shadeRimGeo, null);
  track(bulbGeo, bulbMat);

  lampGroup.add(new THREE.Mesh(baseGeo, lampMetalMat));
  const lampSwitch = new THREE.Mesh(switchGeo, lampJointMat);
  lampSwitch.position.set(0.28, 0.16, 0.14);
  lampGroup.add(lampSwitch);

  const armLow = new THREE.Mesh(armLowGeo, lampMetalMat);
  armLow.position.set(-0.26, 0.86, 0);
  armLow.rotation.z = 0.36;
  lampGroup.add(armLow);

  const elbow = new THREE.Mesh(jointGeo, lampJointMat);
  elbow.position.set(-0.5, 1.48, 0);
  lampGroup.add(elbow);

  const armUp = new THREE.Mesh(armUpGeo, lampMetalMat);
  armUp.position.set(0.02, 1.84, 0);
  armUp.rotation.z = -0.92;
  lampGroup.add(armUp);

  const lampHead = new THREE.Group();
  lampHead.position.set(0.54, 2.2, 0.04);
  lampHead.rotation.z = 0.42;
  lampGroup.add(lampHead);

  const headJoint = new THREE.Mesh(jointGeo, lampJointMat);
  headJoint.scale.setScalar(0.85);
  lampHead.add(headJoint);

  const shadeNeck = new THREE.Mesh(shadeNeckGeo, shadeOuterMat);
  shadeNeck.position.set(0, -0.14, 0);
  lampHead.add(shadeNeck);

  const shadeOuter = new THREE.Mesh(shadeConeGeo, shadeOuterMat);
  shadeOuter.position.set(0, -0.62, 0);
  lampHead.add(shadeOuter);

  const shadeInner = new THREE.Mesh(shadeConeGeo, shadeInnerMat);
  shadeInner.position.set(0, -0.62, 0);
  shadeInner.scale.set(0.985, 0.99, 0.985);
  lampHead.add(shadeInner);

  const shadeRim = new THREE.Mesh(shadeRimGeo, lampMetalMat);
  shadeRim.position.set(0, -0.98, 0);
  lampHead.add(shadeRim);

  const lampBulb = new THREE.Mesh(bulbGeo, bulbMat);
  lampBulb.position.set(0, -0.64, 0);
  lampHead.add(lampBulb);

  // 2. Labeled VHS Tape Stack (far right back)
  addDeskShadow(5.45, -0.92, 1.45, 1.05);
  const vhsGeo = new THREE.BoxGeometry(1.08, 0.175, 0.68);
  track(vhsGeo, null);
  [
    { bg: '#991b1b', accent: '#facc15', title: 'MIDNIGHT', code: 'T-120' },
    { bg: '#1e3a8a', accent: '#38bdf8', title: 'SAIGON 88', code: 'HQ-SP' },
    { bg: '#b45309', accent: '#fef08a', title: 'ARCHIVE 03', code: 'HI-FI' },
    { bg: '#065f46', accent: '#a7f3d0', title: 'DEMO REEL', code: 'T-120' },
    { bg: '#27272a', accent: '#f472b6', title: 'LATE SHOW', code: 'EP-6H' },
  ].forEach((spec, i) => {
    const spineTex = createVHSSpineTexture(spec.bg, spec.accent, spec.title, spec.code);
    const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bg, roughness: 0.62 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.5 });
    const tapeEdgeMat = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.48 });
    track(null, bodyMat, spineTex);
    track(null, spineMat);
    track(null, tapeEdgeMat);
    const tape = new THREE.Mesh(vhsGeo, [tapeEdgeMat, bodyMat, bodyMat, bodyMat, spineMat, bodyMat]);
    tape.position.set(5.45 + (i % 2) * 0.04, -1.362 + i * 0.178, -0.92);
    tape.rotation.y = -0.35 + i * 0.08;
    group.add(tape);
  });

  // 3. Clickable 3D 1980s FM Stereo Boombox Radio (mid-right)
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
  const radioBodyMat = new THREE.MeshLambertMaterial({ color: 0x1d212b, flatShading: true });
  track(radioBodyGeo, radioBodyMat);
  addRadioMesh(new THREE.Mesh(radioBodyGeo, radioBodyMat));

  const radioTrimGeo = new THREE.BoxGeometry(1.88, 0.08, 0.04);
  track(radioTrimGeo, null);
  const radioTrim = addRadioMesh(new THREE.Mesh(radioTrimGeo, chromeMat));
  radioTrim.position.set(0, 0.34, 0.3);

  const spkGrilleTex = createSpeakerGrilleTexture();
  const spkGrilleGeo = new THREE.CircleGeometry(0.24, 10);
  const spkGrilleMat = new THREE.MeshLambertMaterial({ map: spkGrilleTex });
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

  const radioDeckGeo = new THREE.BoxGeometry(0.64, 0.28, 0.03);
  const radioDeckMat = new THREE.MeshStandardMaterial({ color: 0x0d0f15, roughness: 0.38, metalness: 0.25 });
  track(radioDeckGeo, radioDeckMat);
  const radioDeck = addRadioMesh(new THREE.Mesh(radioDeckGeo, radioDeckMat));
  radioDeck.position.set(0, -0.14, 0.304);

  const vuGeo = new THREE.BoxGeometry(0.065, 0.032, 0.015);
  track(vuGeo, null);
  const vuLeds = [];
  [0x34d399, 0x34d399, 0xfacc15, 0xf59e0b, 0xef4444].forEach((col, i) => {
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18 });
    track(null, m);
    const ledBar = new THREE.Mesh(vuGeo, m);
    ledBar.position.set(-0.22 + i * 0.11, 0.025, 0.315);
    radioGroup.add(ledBar);
    vuLeds.push({ mesh: ledBar, mat: m, idx: i });
  });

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

  const radioProxyGeo = new THREE.BoxGeometry(2.0, 0.9, 0.7);
  const radioProxyMat = new THREE.MeshBasicMaterial({ visible: false });
  track(radioProxyGeo, radioProxyMat);
  const radioProxy = new THREE.Mesh(radioProxyGeo, radioProxyMat);
  radioProxy.userData.isRadio = true;
  radioGroup.add(radioProxy);
  radioHitTargets.push(radioProxy);

  // 4. Larger Ceramic Coffee Mug + Coaster + Volumetric Steam (mid-left foreground)
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-3.18, -1.45, 1.48);
  mugGroup.rotation.y = 0.55;
  mugGroup.scale.setScalar(1.42);
  group.add(mugGroup);
  addDeskShadow(-3.18, 1.48, 1.08, 1.08);

  const coasterGeo = new THREE.CylinderGeometry(0.29, 0.3, 0.025, 12);
  const coasterMat = new THREE.MeshLambertMaterial({ color: 0x3b2618, flatShading: true });
  track(coasterGeo, coasterMat);
  const coaster = new THREE.Mesh(coasterGeo, coasterMat);
  coaster.position.y = 0.0125;
  mugGroup.add(coaster);

  const mugPts = [
    new THREE.Vector2(0, 0.025),
    new THREE.Vector2(0.20, 0.025),
    new THREE.Vector2(0.23, 0.48),
    new THREE.Vector2(0.195, 0.48),
    new THREE.Vector2(0.188, 0.40),
    new THREE.Vector2(0, 0.40),
  ];
  const mugGeo = new THREE.LatheGeometry(mugPts, 12);
  const mugMat = new THREE.MeshLambertMaterial({ color: 0xe8dfd0, flatShading: true });
  const handleGeo = new THREE.TorusGeometry(0.135, 0.028, 6, 10, Math.PI * 1.15);
  const coffeeGeo = new THREE.CircleGeometry(0.19, 12);
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = new THREE.MeshLambertMaterial({ color: 0x1c0d06 });
  track(mugGeo, mugMat);
  track(handleGeo, null);
  track(coffeeGeo, coffeeMat);

  mugGroup.add(new THREE.Mesh(mugGeo, mugMat));
  const mugHandle = new THREE.Mesh(handleGeo, mugMat);
  mugHandle.position.set(0.22, 0.26, 0);
  mugHandle.rotation.z = -Math.PI * 0.58;
  mugGroup.add(mugHandle);
  const coffeeLiquid = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffeeLiquid.position.set(0, 0.415, 0);
  mugGroup.add(coffeeLiquid);

  const steamPuffs = [];
  for (let i = 0; i < 8; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: 0xf4ede0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    track(null, sMat);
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

  // 5. Retro 8-bit Game Controller + Trailing Cord (right foreground)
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

  const dH = new THREE.Mesh(dpadBarHGeo, rubberMat);
  dH.position.set(-0.27, 0.082, 0.01);
  padGroup.add(dH);
  const dV = new THREE.Mesh(dpadBarVGeo, rubberMat);
  dV.position.set(-0.27, 0.082, 0.01);
  padGroup.add(dV);

  [-0.06, 0.06].forEach((sx) => {
    const sb = new THREE.Mesh(startBtnGeo, rubberMat);
    sb.position.set(sx, 0.078, 0.04);
    padGroup.add(sb);
  });

  [0.21, 0.33].forEach((bx) => {
    const btn = new THREE.Mesh(padBtnGeo, padBtnMat);
    btn.position.set(bx, 0.082, 0.035);
    padGroup.add(btn);
  });

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.22),
    new THREE.Vector3(-0.35, -0.025, -0.52),
    new THREE.Vector3(-0.82, -0.03, -0.78),
    new THREE.Vector3(-1.28, -0.02, -0.96),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 10, 0.016, 5, false);
  track(cordGeo, null);
  padGroup.add(new THREE.Mesh(cordGeo, rubberMat));

  let steamActive = 6;

  return {
    radioHitTargets,
    setQuality: (tier) => {
      steamActive = tier >= 2 ? 6 : tier === 1 ? 5 : 3;
      for (let i = 0; i < steamPuffs.length; i++) {
        steamPuffs[i].sprite.visible = i < steamActive;
      }
    },
    update: (elapsed, pwr, radioInfo) => {
      // Coffee steam wisps
      for (let i = 0; i < steamActive; i++) {
        const p = steamPuffs[i];
        const life = (elapsed * p.speed + p.phase) % 1;
        const y = 0.45 + life * 1.15;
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

      // Boombox Radio VU meter bounce, FM needle & speaker thump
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

      // Desk lamp shade & bulb power-on
      shadeOuterMat.emissiveIntensity = 0.95 * pwr;
      bulbMat.color.setHex(pwr > 0.1 ? 0xffe6a6 : 0x1e222a);
      shadeInnerMat.color.setHex(pwr > 0.1 ? 0xfff0c2 : 0x14171f);
    },
  };
}
