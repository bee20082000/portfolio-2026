import * as THREE from 'three';
import { createContactShadowTexture, createGameSmokeTexture } from './room/roomTextures';
import { buildRoomShell } from './room/RoomShell';
import { buildWallDecor } from './room/WallDecor';
import { buildTVUnit } from './room/TVUnit';
import { buildDeskProps } from './room/DeskProps';
import { buildCigarettePOV } from './room/CigarettePOV';

/**
 * Orchestrates the 1980s late-night 3D room from modular 3D object components:
 *  - RoomShell:    wood walls, walnut desk, 3 moody lights, big rainy window + blinds, dust motes
 *  - WallDecor:    real Star Wars (1983) poster photo, Saigon mini-poster, corkboard, live clock, shelves & stickers
 *  - TVUnit:       1980s CRT TV + live CRT broadcast screen + VCR deck
 *  - DeskProps:    articulated desk lamp, VHS stack, clickable 3D boombox radio, coffee mug + steam, 8-bit pad
 *  - CigarettePOV: camera-attached interactive POV cigarette, Zippo lighter & volumetric smoke pool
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

  // Shared desk AO contact shadow helper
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

  // Shared chrome material & procedural smoke sprite texture
  const chromeMat = new THREE.MeshPhongMaterial({ color: 0xdbe2ec, shininess: 65, flatShading: true });
  const smokeTex = createGameSmokeTexture();
  track(null, chromeMat, smokeTex);

  // Compose modular 3D room components
  const shell = buildRoomShell({ group, track });
  const wallDecor = buildWallDecor({ group, track, trimMat: shell.trimMat });
  const tvUnit = buildTVUnit({ group, track, addDeskShadow, chromeMat });
  const deskProps = buildDeskProps({
    group,
    track,
    addDeskShadow,
    chromeMat,
    bezelMat: tvUnit.bezelMat,
    smokeTex,
  });
  const cigPov = buildCigarettePOV({ track, chromeMat, smokeTex });

  let turnedOnAt = -1;
  let lastElapsed = -1;

  const setQuality = (tier) => {
    shell.setQuality(tier);
    tvUnit.setQuality(tier);
    deskProps.setQuality(tier);
  };

  const update = (
    elapsed,
    mode = 'intro',
    pointer = null,
    radioInfo = null,
    roomPower = 1,
    scrollExit = 0,
    isCigHovered = false
  ) => {
    const dt = lastElapsed >= 0 ? Math.min(Math.max(elapsed - lastElapsed, 0), 0.05) : 0.016;
    lastElapsed = elapsed;

    const pwr = Math.max(0, Math.min(1, roomPower));
    if (pwr > 0.02 && turnedOnAt < 0) turnedOnAt = elapsed;
    else if (pwr <= 0.02) turnedOnAt = -1;
    const sinceOn = turnedOnAt >= 0 ? elapsed - turnedOnAt : 0;

    tvUnit.update(elapsed, mode, pwr, sinceOn);
    shell.update(elapsed, pwr, pointer);
    wallDecor.update(elapsed);
    deskProps.update(elapsed, pwr, radioInfo);
    cigPov.update(elapsed, dt, mode, turnedOnAt, sinceOn, scrollExit, isCigHovered);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    povGroup: cigPov.povGroup,
    tvScreenCenter: new THREE.Vector3(-0.22, 0.71, 0.8),
    radioHitTargets: deskProps.radioHitTargets,
    cigHitTargets: cigPov.cigHitTargets,
    triggerCigarettePuff: cigPov.triggerCigarettePuff,
    update,
    setQuality,
    dispose,
  };
}
