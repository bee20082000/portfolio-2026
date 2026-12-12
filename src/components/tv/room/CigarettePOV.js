import * as THREE from 'three';
import { createCorkFilterTexture } from './roomTextures';

/**
 * Camera-attached compact interactive 3D POV cigarette, Zippo flip-top lighter,
 * and dt-driven lightweight volumetric game-smoke particle pool (visible in Act 1 & Act 3).
 */
export function buildCigarettePOV({ track, chromeMat, smokeTex }) {
  const povGroup = new THREE.Group();

  const cigGroup = new THREE.Group();
  cigGroup.position.set(1.06, -0.58, -1.62);
  cigGroup.rotation.set(0.18, 0.56, 0.24);
  cigGroup.scale.setScalar(0.62);
  povGroup.add(cigGroup);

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

  // Compact Low-Poly Zippo Lighter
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

  // Volumetric Smoke Particle Pool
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
    track(null, sm);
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

  let dragTimer = 0;
  let hoverBlend = 0;
  let pendingExhalePuffs = 0;
  let exhaleSpawnTimer = 0;
  let ambientSmokeTimer = 0;

  const emberColdCol = new THREE.Color(0x222226);
  const emberHotCol = new THREE.Color(0xff4d1a);
  const emberDragCol = new THREE.Color(0xffd060);
  const emberTmpCol = new THREE.Color();
  const cigTipLocal = new THREE.Vector3();

  return {
    povGroup,
    cigHitTargets,
    triggerCigarettePuff: () => {
      dragTimer = 1.0;
      pendingExhalePuffs = 12;
      exhaleSpawnTimer = 0.07;
    },
    update: (elapsed, dt, mode, turnedOnAt, sinceOn, scrollExit, isCigHovered) => {
      const showPov = (mode === 'intro' || mode === 'contact') && scrollExit < 0.85;
      povGroup.visible = showPov;
      if (!showPov) return;

      const hoverTarget = isCigHovered ? 1 : 0;
      hoverBlend += (hoverTarget - hoverBlend) * Math.min(1, dt * 8);
      if (dragTimer > 0) dragTimer = Math.max(0, dragTimer - dt * 1.45);
      const dragArc = Math.sin(dragTimer * Math.PI);

      const hideDrop = Math.min(1, Math.max(0, scrollExit / 0.55));
      cigGroup.position.x = 1.06 - dragArc * 0.14;
      cigGroup.position.y = -0.58 - hideDrop * 0.8 + hoverBlend * 0.035 + dragArc * 0.11 + Math.sin(elapsed * 1.4) * 0.016;
      cigGroup.position.z = -1.62 + dragArc * 0.14;
      cigGroup.rotation.x = 0.18 + hoverBlend * 0.05 + dragArc * 0.14 + Math.sin(elapsed * 1.1) * 0.012;
      cigGroup.rotation.y = 0.56 - dragArc * 0.12;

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

      const ignite = Math.min(1, Math.max(0, (lightProg - 0.32) / 0.3));
      const emberBoost = Math.min(1, (0.28 + 0.22 * Math.sin(elapsed * 2.2)) + hoverBlend * 0.35 + dragArc * 0.95);
      emberTmpCol.copy(emberColdCol).lerp(emberHotCol, ignite);
      if (ignite > 0.5) emberTmpCol.lerp(emberDragCol, emberBoost * 0.82);
      cigEmberMat.color.copy(emberTmpCol);

      cigGroup.updateMatrix();
      cigTipLocal.set(0, 0, -1.12).applyMatrix4(cigGroup.matrix);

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
    },
  };
}
