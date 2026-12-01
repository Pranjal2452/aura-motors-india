import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Realistic Procedural 3D Indian Vehicle Studio Builder
 * Supports all 16 cars in the AURA Motors fleet with sculpted lofted bodywork,
 * recessed wheel arches, multi-spoke wheels with brake rotors & calipers,
 * interior cabin (seats, dashboard, steering wheel), transparent glasshouse,
 * brand-specific grilles & LED signatures, and HSRP Indian number plates.
 *
 * Coordinate convention: +X = Front, -X = Rear, +Y = Up, ±Z = Width.
 */

// ----------------------------------------------------------------------------
// 1. PROCEDURAL TEXTURES (HSRP Number Plate & Soft Ground Contact Shadow)
// ----------------------------------------------------------------------------
function createPlateTexture(plateText) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(4, 4, 24, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('IND', 16, 44);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 23px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText || 'MH 02 AU 0001', 142, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(256, 128, 30, 256, 128, 240);
  grad.addColorStop(0, 'rgba(20, 18, 16, 0.58)');
  grad.addColorStop(0.55, 'rgba(20, 18, 16, 0.28)');
  grad.addColorStop(0.85, 'rgba(20, 18, 16, 0.08)');
  grad.addColorStop(1, 'rgba(20, 18, 16, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ----------------------------------------------------------------------------
// 2. AUTOMOTIVE PBR MATERIAL SUITE
// ----------------------------------------------------------------------------
function createMaterials(paintHex, accentHex = '#b91c1c') {
  const paint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(paintHex),
    metalness: 0.48,
    roughness: 0.20,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.9,
    envMapIntensity: 1.25
  });

  const glossBlack = new THREE.MeshPhysicalMaterial({
    color: 0x141416,
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.2
  });

  const matteTrim = new THREE.MeshStandardMaterial({
    color: 0x202124,
    metalness: 0.10,
    roughness: 0.78
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: 0x161719,
    metalness: 0.03,
    roughness: 0.88
  });

  const alloy = new THREE.MeshStandardMaterial({
    color: 0xdcdfe3,
    metalness: 0.90,
    roughness: 0.16,
    envMapIntensity: 1.2
  });

  const darkAlloy = new THREE.MeshStandardMaterial({
    color: 0x2d3036,
    metalness: 0.82,
    roughness: 0.24,
    envMapIntensity: 1.1
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xf4f4f5,
    metalness: 0.96,
    roughness: 0.07,
    envMapIntensity: 1.3
  });

  const brakeDisc = new THREE.MeshStandardMaterial({
    color: 0xa1a1aa,
    metalness: 0.85,
    roughness: 0.32
  });

  const interiorLeather = new THREE.MeshStandardMaterial({
    color: 0x292524,
    metalness: 0.08,
    roughness: 0.65
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.56,
    envMapIntensity: 1.4
  });

  const skyroofGlass = new THREE.MeshPhysicalMaterial({
    color: 0x090d14,
    metalness: 0.15,
    roughness: 0.03,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85,
    envMapIntensity: 1.5
  });

  const headlight = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfffbeb),
    emissiveIntensity: 1.85,
    roughness: 0.08
  });

  const evLed = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: new THREE.Color(0xbae6fd),
    emissiveIntensity: 1.65,
    roughness: 0.10
  });

  const taillight = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xdc2626),
    emissiveIntensity: 1.35,
    roughness: 0.15
  });

  const amber = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.8,
    roughness: 0.2
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    metalness: 0.45,
    roughness: 0.30
  });

  return {
    paint,
    glossBlack,
    matteTrim,
    rubber,
    alloy,
    darkAlloy,
    chrome,
    brakeDisc,
    interiorLeather,
    glass,
    skyroofGlass,
    headlight,
    evLed,
    taillight,
    amber,
    accentMat
  };
}

// ----------------------------------------------------------------------------
// 3. SMOOTH PARAMETRIC LOFTED CAR SHELL BUILDER
// ----------------------------------------------------------------------------
/**
 * Builds a smooth 3D sculpted vehicle hull from longitudinal cross-section stations.
 * Each station specifies { x, yBot, yMid, yTop, wBot, wMid, wTop, crown }.
 * Cross-section perimeter goes clockwise looking from +X:
 *   TopCenter -> TopRight -> ShoulderRight -> MidRight -> BotRight ->
 *   BotCenter -> BotLeft -> MidLeft -> ShoulderLeft -> TopLeft
 */
function buildLoftedHull(stations, material) {
  // Interpolate intermediate stations using cosine smoothing for organic automotive curves
  const denseStations = [];
  const subSteps = 2;
  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    const steps = a.sharp ? 1 : subSteps;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const mu = (1 - Math.cos(t * Math.PI)) / 2;
      const lerp = (k) => a[k] + (b[k] - a[k]) * (a.sharp ? t : mu);
      denseStations.push({
        x: a.x + (b.x - a.x) * t,
        yBot: lerp('yBot'),
        yMid: lerp('yMid'),
        yTop: lerp('yTop'),
        wBot: lerp('wBot'),
        wMid: lerp('wMid'),
        wTop: lerp('wTop'),
        crown: lerp('crown')
      });
    }
  }
  denseStations.push(stations[stations.length - 1]);

  function getRing(st) {
    const { x, yBot, yMid, yTop, wBot, wMid, wTop, crown } = st;
    const yRoofCenter = yTop + (crown || 0);
    // 12 points around cross section (smooth rounded upper shoulder & sculpted sides)
    return [
      [x, yRoofCenter, 0],
      [x, yTop + (crown || 0) * 0.55, wTop * 0.56],
      [x, yTop, wTop],
      [x, yMid + (yTop - yMid) * 0.45, wMid * 0.98],
      [x, yMid, wMid],
      [x, yBot + 0.03, wBot],
      [x, yBot, wBot * 0.72],
      [x, yBot, 0],
      [x, yBot, -wBot * 0.72],
      [x, yBot + 0.03, -wBot],
      [x, yMid, -wMid],
      [x, yMid + (yTop - yMid) * 0.45, -wMid * 0.98],
      [x, yTop, -wTop],
      [x, yTop + (crown || 0) * 0.55, -wTop * 0.56]
    ];
  }

  const rings = denseStations.map(getRing);
  const M = rings[0].length;
  const positions = [];
  const indices = [];

  rings.forEach((ring) => {
    ring.forEach((p) => positions.push(p[0], p[1], p[2]));
  });

  // Side quads between consecutive stations
  for (let i = 0; i < rings.length - 1; i++) {
    const rowA = i * M;
    const rowB = (i + 1) * M;
    for (let j = 0; j < M; j++) {
      const jNext = (j + 1) % M;
      const a = rowA + j;
      const d = rowA + jNext;
      const b = rowB + j;
      const c = rowB + jNext;
      // Verified outward winding: (a, d, b) and (d, c, b)
      indices.push(a, d, b);
      indices.push(d, c, b);
    }
  }

  // Rear cap (-X outward)
  const rearSt = denseStations[0];
  const rearCenterIdx = positions.length / 3;
  positions.push(rearSt.x - 0.02, (rearSt.yBot + rearSt.yTop) * 0.5, 0);
  for (let j = 0; j < M; j++) {
    const jNext = (j + 1) % M;
    indices.push(rearCenterIdx, jNext, j);
  }

  // Front cap (+X outward)
  const frontSt = denseStations[denseStations.length - 1];
  const frontCenterIdx = positions.length / 3;
  const lastRow = (rings.length - 1) * M;
  positions.push(frontSt.x + 0.02, (frontSt.yBot + frontSt.yTop) * 0.5, 0);
  for (let j = 0; j < M; j++) {
    const jNext = (j + 1) % M;
    indices.push(frontCenterIdx, lastRow + j, lastRow + jNext);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ----------------------------------------------------------------------------
// 4. HIGH-DETAIL WHEEL + BRAKE ASSEMBLY + ARCH FLARES
// ----------------------------------------------------------------------------
function buildWheel({ radius, width, spokes = 10, wheelStyle = 'sport', mats }) {
  const group = new THREE.Group();

  // Tire profile via LatheGeometry rotated so axis is Z
  const halfW = width * 0.5;
  const rRim = radius * 0.65;
  const rShoulder = radius * 0.94;
  const tirePts = [
    new THREE.Vector2(rRim, -halfW * 0.88),
    new THREE.Vector2(radius * 0.82, -halfW * 0.98),
    new THREE.Vector2(rShoulder, -halfW * 0.92),
    new THREE.Vector2(radius, -halfW * 0.72),
    new THREE.Vector2(radius, halfW * 0.72),
    new THREE.Vector2(rShoulder, halfW * 0.92),
    new THREE.Vector2(radius * 0.82, halfW * 0.98),
    new THREE.Vector2(rRim, halfW * 0.88)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 36);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  group.add(tire);

  // Off-road tread blocks
  if (wheelStyle === 'offroad') {
    const lugCount = 24;
    const lugGeo = new THREE.BoxGeometry(0.048, 0.025, width * 0.82);
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, mats.rubber);
      lug.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      lug.rotation.z = a + Math.PI / 2;
      group.add(lug);
    }
  }

  // Deep alloy wheel barrel
  const barrelGeo = new THREE.CylinderGeometry(rRim, rRim, width * 0.84, 32, 1, true);
  barrelGeo.rotateX(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, mats.darkAlloy);
  group.add(barrel);

  // Inner backing + ventilated brake rotor disc
  const discGeo = new THREE.CylinderGeometry(rRim * 0.78, rRim * 0.78, 0.028, 28);
  discGeo.rotateX(Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, mats.brakeDisc);
  group.add(disc);

  // Brake Caliper positioned at ~10 o'clock
  const calGeo = new THREE.BoxGeometry(rRim * 0.34, rRim * 0.48, width * 0.36);
  const caliper = new THREE.Mesh(calGeo, mats.accentMat);
  caliper.position.set(rRim * 0.52, rRim * 0.25, 0);
  group.add(caliper);

  // Outer machined rim ring & spokes on both sides
  const faceMat = wheelStyle === 'offroad' ? mats.darkAlloy : mats.alloy;
  const lipGeo = new THREE.TorusGeometry(rRim * 0.96, 0.015, 10, 32);

  [-1, 1].forEach((side) => {
    const zFace = side * (halfW * 0.78);
    const lip = new THREE.Mesh(lipGeo, wheelStyle === 'offroad' ? mats.darkAlloy : mats.chrome);
    lip.position.z = zFace;
    group.add(lip);

    if (wheelStyle === 'aero') {
      // Aero EV dual-tone wheel blades
      const bladeGeo = new THREE.BoxGeometry(0.11, rRim * 0.88, 0.02);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? mats.alloy : mats.glossBlack);
        blade.position.set(Math.cos(a) * rRim * 0.48, Math.sin(a) * rRim * 0.48, zFace);
        blade.rotation.z = a + 0.35;
        group.add(blade);
      }
    } else {
      // Multi-spoke / Y-spoke alloy blades
      const spokeW = wheelStyle === 'offroad' ? 0.044 : 0.024;
      const spokeGeo = new THREE.BoxGeometry(spokeW, rRim * 0.90, 0.022);
      const count = spokes;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const offsetAngle = i % 2 === 0 ? 0.10 : -0.10;
        const spoke = new THREE.Mesh(spokeGeo, faceMat);
        spoke.position.set(Math.cos(a) * rRim * 0.48, Math.sin(a) * rRim * 0.48, zFace);
        spoke.rotation.z = a + Math.PI / 2 + (count >= 10 ? offsetAngle : 0);
        group.add(spoke);
      }
    }

    // Center hub + lug ring
    const hubGeo = new THREE.CylinderGeometry(rRim * 0.24, rRim * 0.26, 0.036, 20);
    hubGeo.rotateX(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, mats.glossBlack);
    hub.position.z = zFace + side * 0.01;
    const capRing = new THREE.Mesh(new THREE.TorusGeometry(rRim * 0.16, 0.008, 8, 18), mats.chrome);
    capRing.position.z = zFace + side * 0.028;
    group.add(hub, capRing);
  });

  return group;
}

/**
 * Adds recessed dark inner wheel wells and sculpted wheel-arch flares.
 */
function addWheelArches(car, frontX, rearX, wheelR, halfW, archMat, isBoxy = false) {
  [-1, 1].forEach((side) => {
    [frontX, rearX].forEach((wx) => {
      // Dark inner wheel well liner
      const wellGeo = new THREE.CylinderGeometry(wheelR + 0.075, wheelR + 0.075, 0.34, 24, 1, false, 0, Math.PI);
      wellGeo.rotateX(Math.PI / 2);
      wellGeo.rotateZ(Math.PI / 2);
      const well = new THREE.Mesh(wellGeo, archMat);
      well.position.set(wx, wheelR + 0.01, side * (halfW - 0.14));
      car.add(well);

      // Sculpted outer wheel arch lip
      if (isBoxy) {
        const flare = new THREE.Mesh(new RoundedBoxGeometry(wheelR * 2.25, 0.16, 0.16, 3, 0.035), archMat);
        flare.position.set(wx, wheelR * 2 + 0.06, side * (halfW + 0.02));
        car.add(flare);
      } else {
        const archGeo = new THREE.TorusGeometry(wheelR + 0.075, 0.048, 10, 24, Math.PI);
        const arch = new THREE.Mesh(archGeo, archMat);
        arch.position.set(wx, wheelR + 0.01, side * (halfW - 0.015));
        car.add(arch);
      }
    });
  });
}

// ----------------------------------------------------------------------------
// 5. INTERIOR CABIN + TRANSPARENT GLASSHOUSE + ROOF + MIRRORS + PLATES
// ----------------------------------------------------------------------------
function addInteriorCabin(car, cabinSpec, mats) {
  const { frontSeatsX, rearSeatsX, floorY, cabinWidth } = cabinSpec;

  // Cabin floor & center console
  const consoleBox = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.24, 0.20, 2, 0.03), mats.matteTrim);
  consoleBox.position.set((frontSeatsX + rearSeatsX) * 0.5 + 0.18, floorY + 0.14, 0);
  car.add(consoleBox);

  // Dashboard + Infotainment Screen + Steering Wheel
  const dash = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.24, cabinWidth * 0.88, 2, 0.04), mats.matteTrim);
  dash.position.set(frontSeatsX + 0.34, floorY + 0.34, 0);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.32), mats.alloy);
  screen.position.set(frontSeatsX + 0.22, floorY + 0.45, 0);
  // Steering wheel on Indian Right-Hand Drive (RHD -> -Z side!)
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), mats.glossBlack);
  wheelRim.rotation.y = Math.PI / 2;
  wheelRim.rotation.x = 0.25;
  wheelRim.position.set(frontSeatsX + 0.18, floorY + 0.42, -cabinWidth * 0.26);
  car.add(dash, screen, wheelRim);

  // Front Bucket Seats + Headrests
  [-1, 1].forEach((side) => {
    const zPos = side * (cabinWidth * 0.26);
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.10, 0.36, 2, 0.03), mats.interiorLeather);
    cushion.position.set(frontSeatsX, floorY + 0.16, zPos);
    const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.46, 0.34, 2, 0.03), mats.interiorLeather);
    backrest.position.set(frontSeatsX - 0.17, floorY + 0.40, zPos);
    backrest.rotation.z = 0.22;
    const headrest = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.14, 0.18, 2, 0.03), mats.interiorLeather);
    headrest.position.set(frontSeatsX - 0.22, floorY + 0.68, zPos);
    car.add(cushion, backrest, headrest);
  });

  // Rear Bench Seat
  const rearCushion = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.12, cabinWidth * 0.80, 2, 0.03), mats.interiorLeather);
  rearCushion.position.set(rearSeatsX, floorY + 0.18, 0);
  const rearBack = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.44, cabinWidth * 0.78, 2, 0.03), mats.interiorLeather);
  rearBack.position.set(rearSeatsX - 0.16, floorY + 0.42, 0);
  rearBack.rotation.z = 0.20;
  car.add(rearCushion, rearBack);
}

function addPlatesAndMirrors(car, plateText, spec, mats) {
  const { frontPlatePos, rearPlatePos, mirrorPos, halfW, mirrorMat } = spec;

  const tex = createPlateTexture(plateText);
  const pMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  const pGeo = new THREE.BoxGeometry(0.02, 0.12, 0.46);
  const fGeo = new THREE.BoxGeometry(0.015, 0.14, 0.48);

  const fp = new THREE.Mesh(pGeo, pMat);
  fp.position.set(...frontPlatePos);
  const ff = new THREE.Mesh(fGeo, mats.matteTrim);
  ff.position.set(frontPlatePos[0] - 0.005, frontPlatePos[1], frontPlatePos[2]);

  const rp = new THREE.Mesh(pGeo, pMat);
  rp.position.set(...rearPlatePos);
  const rf = new THREE.Mesh(fGeo, mats.matteTrim);
  rf.position.set(rearPlatePos[0] + 0.005, rearPlatePos[1], rearPlatePos[2]);

  car.add(fp, ff, rp, rf);

  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.10), mats.matteTrim);
    stalk.position.set(mirrorPos[0], mirrorPos[1], side * (halfW - 0.04));

    const housing = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.095, 0.18, 3, 0.03), mirrorMat);
    housing.position.set(mirrorPos[0] - 0.02, mirrorPos[1] + 0.02, side * (halfW + 0.06));
    housing.rotation.y = side * -0.15;
    housing.castShadow = true;

    const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.11), mats.headlight);
    indicator.position.set(mirrorPos[0] + 0.045, mirrorPos[1] + 0.02, side * (halfW + 0.07));
    car.add(stalk, housing, indicator);
  });
}

// ----------------------------------------------------------------------------
// 6. GENERIC SCULPTED BODY BUILDER DRIVEN BY VEHICLE BLUEPRINT
// ----------------------------------------------------------------------------
function buildSUVOrCrossover(cfg, mats) {
  const car = new THREE.Group();
  const {
    halfL, halfW, wheelX, wheelR, wheelW,
    roofHeight, beltY, hoodY, beltW, roofW,
    rearGlassX, roofFrontX, hoodRearX,
    dualToneRoof, skyroof, roofRails, coupeBack,
    wheelStyle, spokes, plate, grilleType
  } = cfg;

  // 1. Sculpted Lower Body (hood -> doors -> rear quarter)
  const lowerStations = [
    { x: -halfL, yBot: 0.34, yMid: 0.56, yTop: beltY - 0.04, wBot: halfW * 0.78, wMid: halfW * 0.88, wTop: beltW * 0.86, crown: 0.01 },
    { x: -halfL + 0.25, yBot: 0.27, yMid: 0.58, yTop: beltY, wBot: halfW * 0.88, wMid: halfW * 0.99, wTop: beltW * 0.96, crown: 0.02 },
    { x: wheelX.rear, yBot: 0.26, yMid: 0.62, yTop: beltY + 0.01, wBot: halfW * 0.90, wMid: halfW * 1.02, wTop: beltW * 0.98, crown: 0.02 },
    { x: 0, yBot: 0.25, yMid: 0.60, yTop: beltY, wBot: halfW * 0.88, wMid: halfW * 0.97, wTop: beltW * 0.97, crown: 0.02 },
    { x: hoodRearX, yBot: 0.25, yMid: 0.62, yTop: beltY, wBot: halfW * 0.90, wMid: halfW * 1.01, wTop: beltW * 0.96, crown: 0.03 },
    { x: wheelX.front, yBot: 0.26, yMid: 0.62, yTop: hoodY + 0.04, wBot: halfW * 0.89, wMid: halfW * 1.02, wTop: beltW * 0.94, crown: 0.04 },
    { x: halfL - 0.20, yBot: 0.28, yMid: 0.58, yTop: hoodY - 0.04, wBot: halfW * 0.84, wMid: halfW * 0.94, wTop: beltW * 0.86, crown: 0.03 },
    { x: halfL, yBot: 0.34, yMid: 0.54, yTop: hoodY - 0.14, wBot: halfW * 0.72, wMid: halfW * 0.84, wTop: beltW * 0.74, crown: 0.01 }
  ];
  car.add(buildLoftedHull(lowerStations, mats.paint));

  // 2. Interior Cabin inside Glasshouse
  addInteriorCabin(car, {
    frontSeatsX: hoodRearX - 0.42,
    rearSeatsX: wheelX.rear + 0.34,
    floorY: 0.42,
    cabinWidth: beltW * 1.55
  }, mats);

  // 3. Tapered Transparent Glass Greenhouse
  const rearTopX = coupeBack ? rearGlassX + 0.42 : rearGlassX + 0.18;
  const glassStations = [
    { x: rearGlassX, yBot: beltY - 0.02, yMid: beltY + 0.08, yTop: beltY + 0.10, wBot: beltW * 0.88, wMid: beltW * 0.86, wTop: beltW * 0.82, crown: 0.01 },
    { x: rearTopX, yBot: beltY - 0.02, yMid: (beltY + roofHeight) * 0.5, yTop: roofHeight - 0.02, wBot: beltW * 0.92, wMid: (beltW + roofW) * 0.46, wTop: roofW * 0.96, crown: 0.03 },
    { x: roofFrontX, yBot: beltY - 0.02, yMid: (beltY + roofHeight) * 0.5, yTop: roofHeight - 0.02, wBot: beltW * 0.92, wMid: (beltW + roofW) * 0.46, wTop: roofW * 0.96, crown: 0.03 },
    { x: hoodRearX, yBot: hoodY - 0.02, yMid: hoodY + 0.04, yTop: hoodY + 0.06, wBot: beltW * 0.90, wMid: beltW * 0.88, wTop: beltW * 0.84, crown: 0.02 }
  ];
  car.add(buildLoftedHull(glassStations, mats.glass));

  // 4. Sculpted Painted or Gloss-Black Roof Canopy + Pillars
  const roofMat = dualToneRoof ? mats.glossBlack : mats.paint;
  const roofCap = buildLoftedHull([
    { x: rearTopX - 0.04, yBot: roofHeight - 0.04, yMid: roofHeight - 0.01, yTop: roofHeight + 0.01, wBot: roofW * 0.98, wMid: roofW * 0.96, wTop: roofW * 0.88, crown: 0.035 },
    { x: (rearTopX + roofFrontX) * 0.5, yBot: roofHeight - 0.04, yMid: roofHeight, yTop: roofHeight + 0.02, wBot: roofW * 1.02, wMid: roofW * 0.98, wTop: roofW * 0.90, crown: 0.04 },
    { x: roofFrontX + 0.02, yBot: roofHeight - 0.04, yMid: roofHeight - 0.01, yTop: roofHeight + 0.01, wBot: roofW * 0.96, wMid: roofW * 0.94, wTop: roofW * 0.86, crown: 0.03 }
  ], roofMat);
  car.add(roofCap);

  // Structural A, B & C/D Pillars for realistic framing
  [-1, 1].forEach((side) => {
    // A-pillar
    const aLen = Math.hypot(hoodRearX - roofFrontX, roofHeight - hoodY);
    const aAng = Math.atan2(roofHeight - hoodY, hoodRearX - roofFrontX);
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(aLen, 0.055, 0.055), roofMat);
    aPillar.position.set((hoodRearX + roofFrontX) * 0.5, (hoodY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.45));
    aPillar.rotation.z = -aAng;
    aPillar.rotation.y = side * -0.14;

    // B-pillar
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, roofHeight - beltY, 0.04), mats.glossBlack);
    bPillar.position.set((roofFrontX + rearTopX) * 0.52, (beltY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.465));
    bPillar.rotation.x = side * -0.22;

    // C/D-pillar
    const cLen = Math.hypot(rearTopX - rearGlassX, roofHeight - beltY);
    const cAng = Math.atan2(roofHeight - beltY, rearTopX - rearGlassX);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.14, 0.06), roofMat);
    cPillar.position.set((rearGlassX + rearTopX) * 0.5, (beltY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.45));
    cPillar.rotation.z = cAng;
    cPillar.rotation.y = side * 0.12;

    car.add(aPillar, bPillar, cPillar);
  });

  // Panoramic Skyroof
  if (skyroof) {
    const srLen = Math.abs(roofFrontX - rearTopX) * 0.72;
    const sr = new THREE.Mesh(new RoundedBoxGeometry(srLen, 0.035, roofW * 1.38, 2, 0.012), mats.skyroofGlass);
    sr.position.set((roofFrontX + rearTopX) * 0.5, roofHeight + 0.03, 0);
    car.add(sr);
  }

  // Roof Rails & Shark-Fin Antenna + Rear Spoiler
  if (roofRails) {
    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(new RoundedBoxGeometry(Math.abs(roofFrontX - rearTopX) * 0.88, 0.042, 0.045, 2, 0.015), mats.alloy);
      rail.position.set((roofFrontX + rearTopX) * 0.5, roofHeight + 0.045, side * (roofW * 0.82));
      car.add(rail);
    });
  }
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 4), roofMat);
  fin.position.set(rearTopX + 0.24, roofHeight + 0.055, 0);
  fin.rotation.z = 0.4;
  const spoiler = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.045, roofW * 1.82, 2, 0.018), roofMat);
  spoiler.position.set(rearTopX - 0.10, roofHeight, 0);
  spoiler.rotation.z = 0.12;
  car.add(fin, spoiler);

  // Lower Body Cladding, Splitters & Wheel Arches
  addWheelArches(car, wheelX.front, wheelX.rear, wheelR, halfW, mats.matteTrim, false);

  [-1, 1].forEach((side) => {
    const skirt = new THREE.Mesh(new RoundedBoxGeometry(wheelX.front - wheelX.rear - wheelR * 1.8, 0.09, 0.08, 2, 0.02), mats.matteTrim);
    skirt.position.set((wheelX.front + wheelX.rear) * 0.5, 0.27, side * (halfW - 0.03));
    car.add(skirt);
  });

  // Front Bumper Skid Plate & Rear Diffuser + Exhausts
  const fSkid = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.08, halfW * 1.32, 2, 0.02), mats.alloy);
  fSkid.position.set(halfL - 0.02, 0.30, 0);
  const rDiffuser = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.12, halfW * 1.38, 2, 0.02), mats.matteTrim);
  rDiffuser.position.set(-halfL + 0.01, 0.33, 0);
  car.add(fSkid, rDiffuser);

  if (cfg.hasExhaust !== false) {
    [-1, 1].forEach((side) => {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.10, 16), mats.chrome);
      tip.rotation.z = Math.PI / 2;
      tip.position.set(-halfL - 0.02, 0.33, side * (halfW * 0.62));
      car.add(tip);
    });
  }

  // Brand-Specific Front Grille & LED Headlight Signature
  addFrontFascia(car, halfL, hoodY, halfW, grilleType, mats);

  // Brand-Specific Rear Tail Light Signature
  addRearFascia(car, halfL, beltY, halfW, grilleType, mats);

  // Side Mirrors & HSRP Plates
  addPlatesAndMirrors(car, plate, {
    frontPlatePos: [halfL + 0.03, 0.49, 0],
    rearPlatePos: [-halfL - 0.03, 0.68, 0],
    mirrorPos: [hoodRearX - 0.18, beltY + 0.04, 0],
    halfW: beltW,
    mirrorMat: dualToneRoof ? mats.glossBlack : mats.paint
  }, mats);

  // 4 Road Wheels
  const wheels = [];
  [wheelX.front, wheelX.rear].forEach((wx) => {
    [-1, 1].forEach((side) => {
      const w = buildWheel({ radius: wheelR, width: wheelW, spokes: spokes || 10, wheelStyle, mats });
      w.position.set(wx, wheelR, side * (halfW - 0.03));
      car.add(w);
      wheels.push(w);
    });
  });

  return { group: car, wheels };
}

// ----------------------------------------------------------------------------
// 7. DEDICATED SEDAN & HATCHBACK SCULPTED BUILDERS
// ----------------------------------------------------------------------------
function buildSedan(cfg, mats) {
  const car = new THREE.Group();
  const {
    halfL, halfW, wheelX, wheelR, wheelW,
    roofHeight, beltY, hoodY, beltW, roofW,
    trunkX, rearGlassX, roofFrontX, hoodRearX,
    skyroof, wheelStyle, spokes, plate, grilleType
  } = cfg;

  // Sculpted 3-box Notchback Sedan Hull
  const lowerStations = [
    { x: -halfL, yBot: 0.25, yMid: 0.48, yTop: beltY - 0.04, wBot: halfW * 0.78, wMid: halfW * 0.88, wTop: beltW * 0.86, crown: 0.01 },
    { x: trunkX, yBot: 0.18, yMid: 0.52, yTop: beltY + 0.02, wBot: halfW * 0.90, wMid: halfW * 0.99, wTop: beltW * 0.96, crown: 0.02 },
    { x: wheelX.rear, yBot: 0.18, yMid: 0.54, yTop: beltY + 0.01, wBot: halfW * 0.92, wMid: halfW * 1.02, wTop: beltW * 0.98, crown: 0.02 },
    { x: 0, yBot: 0.17, yMid: 0.52, yTop: beltY, wBot: halfW * 0.90, wMid: halfW * 0.96, wTop: beltW * 0.96, crown: 0.02 },
    { x: hoodRearX, yBot: 0.17, yMid: 0.54, yTop: beltY, wBot: halfW * 0.91, wMid: halfW * 1.00, wTop: beltW * 0.95, crown: 0.03 },
    { x: wheelX.front, yBot: 0.18, yMid: 0.52, yTop: hoodY + 0.03, wBot: halfW * 0.90, wMid: halfW * 1.01, wTop: beltW * 0.93, crown: 0.035 },
    { x: halfL - 0.20, yBot: 0.19, yMid: 0.46, yTop: hoodY - 0.06, wBot: halfW * 0.84, wMid: halfW * 0.93, wTop: beltW * 0.84, crown: 0.02 },
    { x: halfL, yBot: 0.23, yMid: 0.42, yTop: hoodY - 0.18, wBot: halfW * 0.72, wMid: halfW * 0.82, wTop: beltW * 0.72, crown: 0.01 }
  ];
  car.add(buildLoftedHull(lowerStations, mats.paint));

  addInteriorCabin(car, {
    frontSeatsX: hoodRearX - 0.45,
    rearSeatsX: wheelX.rear + 0.40,
    floorY: 0.28,
    cabinWidth: beltW * 1.54
  }, mats);

  // Sedan Glasshouse ending at Trunk Deck
  const glassStations = [
    { x: rearGlassX, yBot: beltY - 0.02, yMid: beltY + 0.05, yTop: beltY + 0.07, wBot: beltW * 0.88, wMid: beltW * 0.85, wTop: beltW * 0.80, crown: 0.01 },
    { x: rearGlassX + 0.52, yBot: beltY - 0.02, yMid: (beltY + roofHeight) * 0.5, yTop: roofHeight - 0.02, wBot: beltW * 0.92, wMid: (beltW + roofW) * 0.46, wTop: roofW * 0.95, crown: 0.03 },
    { x: roofFrontX, yBot: beltY - 0.02, yMid: (beltY + roofHeight) * 0.5, yTop: roofHeight - 0.02, wBot: beltW * 0.92, wMid: (beltW + roofW) * 0.46, wTop: roofW * 0.95, crown: 0.03 },
    { x: hoodRearX, yBot: hoodY - 0.02, yMid: hoodY + 0.03, yTop: hoodY + 0.05, wBot: beltW * 0.90, wMid: beltW * 0.86, wTop: beltW * 0.82, crown: 0.02 }
  ];
  car.add(buildLoftedHull(glassStations, mats.glass));

  // Painted Roof Panel + Pillars
  const roofCap = buildLoftedHull([
    { x: rearGlassX + 0.48, yBot: roofHeight - 0.04, yMid: roofHeight - 0.01, yTop: roofHeight + 0.01, wBot: roofW * 0.98, wMid: roofW * 0.95, wTop: roofW * 0.86, crown: 0.03 },
    { x: (rearGlassX + 0.48 + roofFrontX) * 0.5, yBot: roofHeight - 0.04, yMid: roofHeight, yTop: roofHeight + 0.015, wBot: roofW * 1.01, wMid: roofW * 0.97, wTop: roofW * 0.88, crown: 0.035 },
    { x: roofFrontX + 0.02, yBot: roofHeight - 0.04, yMid: roofHeight - 0.01, yTop: roofHeight + 0.01, wBot: roofW * 0.96, wMid: roofW * 0.93, wTop: roofW * 0.84, crown: 0.025 }
  ], mats.paint);
  car.add(roofCap);

  [-1, 1].forEach((side) => {
    const aLen = Math.hypot(hoodRearX - roofFrontX, roofHeight - hoodY);
    const aAng = Math.atan2(roofHeight - hoodY, hoodRearX - roofFrontX);
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(aLen, 0.05, 0.05), mats.paint);
    aPillar.position.set((hoodRearX + roofFrontX) * 0.5, (hoodY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.45));
    aPillar.rotation.z = -aAng;
    aPillar.rotation.y = side * -0.14;

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.10, roofHeight - beltY, 0.035), mats.glossBlack);
    bPillar.position.set((roofFrontX + rearGlassX + 0.48) * 0.5, (beltY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.46));
    bPillar.rotation.x = side * -0.22;

    const cLen = Math.hypot(0.54, roofHeight - beltY);
    const cAng = Math.atan2(roofHeight - beltY, 0.54);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.11, 0.055), mats.paint);
    cPillar.position.set(rearGlassX + 0.27, (beltY + roofHeight) * 0.5, side * ((beltW + roofW) * 0.45));
    cPillar.rotation.z = cAng;
    cPillar.rotation.y = side * 0.14;

    car.add(aPillar, bPillar, cPillar);
  });

  if (skyroof) {
    const sr = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.03, roofW * 1.25, 2, 0.01), mats.skyroofGlass);
    sr.position.set((roofFrontX + rearGlassX + 0.48) * 0.5, roofHeight + 0.025, 0);
    car.add(sr);
  }

  // Subtle Trunk Lip Spoiler
  const lip = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.035, beltW * 1.65, 2, 0.01), mats.glossBlack);
  lip.position.set(-halfL + 0.08, beltY - 0.01, 0);
  car.add(lip);

  addWheelArches(car, wheelX.front, wheelX.rear, wheelR, halfW, mats.matteTrim, false);

  // Sporty Side Skirts & Twin Chrome Exhausts
  [-1, 1].forEach((side) => {
    const skirt = new THREE.Mesh(new RoundedBoxGeometry(wheelX.front - wheelX.rear - wheelR * 1.8, 0.06, 0.07, 2, 0.015), mats.paint);
    skirt.position.set((wheelX.front + wheelX.rear) * 0.5, 0.19, side * (halfW - 0.03));
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.10, 16), mats.chrome);
    tip.rotation.z = Math.PI / 2;
    tip.position.set(-halfL - 0.02, 0.24, side * (halfW * 0.58));
    car.add(skirt, tip);
  });

  addFrontFascia(car, halfL, hoodY, halfW, grilleType, mats);
  addRearFascia(car, halfL, beltY, halfW, grilleType, mats);

  addPlatesAndMirrors(car, plate, {
    frontPlatePos: [halfL + 0.03, 0.36, 0],
    rearPlatePos: [-halfL - 0.03, 0.54, 0],
    mirrorPos: [hoodRearX - 0.18, beltY + 0.02, 0],
    halfW: beltW,
    mirrorMat: mats.paint
  }, mats);

  const wheels = [];
  [wheelX.front, wheelX.rear].forEach((wx) => {
    [-1, 1].forEach((side) => {
      const w = buildWheel({ radius: wheelR, width: wheelW, spokes: spokes || 10, wheelStyle, mats });
      w.position.set(wx, wheelR, side * (halfW - 0.03));
      car.add(w);
      wheels.push(w);
    });
  });

  return { group: car, wheels };
}

// ----------------------------------------------------------------------------
// 8. DEDICATED MAHINDRA THAR 4x4 HARDTOP (ICONIC BOXY 4WD)
// ----------------------------------------------------------------------------
function buildThar4x4(mats) {
  const car = new THREE.Group();
  const halfW = 0.88;
  const wheelR = 0.405;
  const wheelW = 0.27;
  const wx = 1.24;

  // Sculpted Jeep Lower Tub with slight fender taper
  car.add(buildLoftedHull([
    { x: -1.72, yBot: 0.34, yMid: 0.72, yTop: 1.13, wBot: 0.78, wMid: 0.82, wTop: 0.81, crown: 0.01 },
    { x: 0.54, yBot: 0.34, yMid: 0.72, yTop: 1.13, wBot: 0.79, wMid: 0.83, wTop: 0.81, crown: 0.015 },
    { x: 0.65, yBot: 0.34, yMid: 0.72, yTop: 1.10, wBot: 0.74, wMid: 0.76, wTop: 0.72, crown: 0.025 },
    { x: 1.80, yBot: 0.34, yMid: 0.70, yTop: 1.06, wBot: 0.72, wMid: 0.74, wTop: 0.68, crown: 0.02 }
  ], mats.paint));

  // Hood Latches & Power Bulge
  [-1, 1].forEach((side) => {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.05), mats.glossBlack);
    latch.position.set(1.62, 1.02, side * 0.70);
    const ind = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.05, 0.09, 2, 0.01), mats.amber);
    ind.position.set(1.40, 1.08, side * 0.86);
    car.add(latch, ind);
  });

  // Interior Roll Cage & Seats visible inside Hardtop
  addInteriorCabin(car, { frontSeatsX: 0.08, rearSeatsX: -0.92, floorY: 0.52, cabinWidth: 1.32 }, mats);

  // Removable Matte-Black Hardtop Glass + Frame
  const roofY = 1.79;
  car.add(buildLoftedHull([
    { x: -1.68, yBot: 1.11, yMid: 1.46, yTop: roofY - 0.02, wBot: 0.79, wMid: 0.77, wTop: 0.73, crown: 0.02 },
    { x: 0.24, yBot: 1.11, yMid: 1.46, yTop: roofY - 0.02, wBot: 0.79, wMid: 0.77, wTop: 0.73, crown: 0.02 },
    { x: 0.55, yBot: 1.09, yMid: 1.12, yTop: 1.15, wBot: 0.79, wMid: 0.78, wTop: 0.76, crown: 0.01 }
  ], mats.glass));

  // Matte-Black Hardtop Roof & Pillars + Body-colored Windshield Frame
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.98, 0.08, 1.50, 3, 0.03), mats.matteTrim);
  roof.position.set(-0.72, roofY - 0.01, 0);
  roof.castShadow = true;
  car.add(roof);

  [-1, 1].forEach((side) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), mats.paint);
    aPillar.position.set(0.40, 1.44, side * 0.76);
    aPillar.rotation.z = -1.14;
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.06), mats.matteTrim);
    bPillar.position.set(-0.45, 1.45, side * 0.76);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.66, 0.06), mats.matteTrim);
    cPillar.position.set(-1.58, 1.45, side * 0.76);
    car.add(aPillar, bPillar, cPillar);
  });

  // Iconic 7-Slot Front Grille + Round Halo LED Headlamps
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.50, 1.00, 2, 0.02), mats.paint);
  grille.position.set(1.83, 0.79, 0);
  car.add(grille);
  for (let i = -3; i <= 3; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.07), mats.matteTrim);
    slot.position.set(1.84, 0.79, i * 0.125);
    car.add(slot);
  }
  [-1, 1].forEach((side) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 24), mats.glossBlack);
    bezel.rotation.z = Math.PI / 2;
    bezel.position.set(1.82, 0.80, side * 0.62);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 24), mats.headlight);
    halo.rotation.y = Math.PI / 2;
    halo.position.set(1.855, 0.80, side * 0.62);
    const projector = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), mats.headlight);
    projector.rotation.z = Math.PI / 2;
    projector.position.set(1.84, 0.80, side * 0.62);

    // Tail Lights
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.26, 0.15, 2, 0.02), mats.taillight);
    tail.position.set(-1.74, 0.82, side * 0.72);
    car.add(bezel, halo, projector, tail);
  });

  // Prominent Boxy Off-road Fenders, Bumpers, Skid Plate & Side Steps
  addWheelArches(car, wx, -wx, wheelR, halfW, mats.matteTrim, true);
  [-1, 1].forEach((side) => {
    const step = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.06, 0.18, 2, 0.02), mats.matteTrim);
    step.position.set(0, 0.32, side * (halfW + 0.02));
    car.add(step);
  });
  const fBump = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.22, 1.82, 3, 0.04), mats.matteTrim);
  fBump.position.set(1.86, 0.36, 0);
  const skid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.92), mats.alloy);
  skid.position.set(1.83, 0.24, 0);
  skid.rotation.z = -0.45;
  const rBump = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.22, 1.82, 3, 0.04), mats.matteTrim);
  rBump.position.set(-1.78, 0.36, 0);
  car.add(fBump, skid, rBump);

  // Full-Size Tailgate Spare Tire
  const spare = buildWheel({ radius: wheelR * 0.94, width: wheelW * 0.88, spokes: 5, wheelStyle: 'offroad', mats });
  spare.rotation.y = Math.PI / 2;
  spare.position.set(-1.86, 0.89, 0);
  car.add(spare);

  addPlatesAndMirrors(car, 'MH 02 TH 4444', {
    frontPlatePos: [2.00, 0.37, 0],
    rearPlatePos: [-1.90, 0.39, 0],
    mirrorPos: [0.42, 1.15, 0],
    halfW: 0.81,
    mirrorMat: mats.matteTrim
  }, mats);

  const wheels = [];
  [wx, -wx].forEach((ax) => {
    [-1, 1].forEach((side) => {
      const w = buildWheel({ radius: wheelR, width: wheelW, spokes: 5, wheelStyle: 'offroad', mats });
      w.position.set(ax, wheelR, side * halfW);
      car.add(w);
      wheels.push(w);
    });
  });

  return { group: car, wheels };
}

// ----------------------------------------------------------------------------
// 9. BRAND-SPECIFIC FRONT GRILLES, HEADLIGHTS & TAIL LIGHT SIGNATURES
// ----------------------------------------------------------------------------
function addFrontFascia(car, halfL, hoodY, halfW, type, mats) {
  const fx = halfL;
  if (type === 'bmw') {
    // Iconic Twin Kidney Grille + Double-L Angel-Eye LEDs
    [-1, 1].forEach((side) => {
      const kidney = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.24, 0.34, 2, 0.04), mats.glossBlack);
      kidney.position.set(fx, 0.62, side * 0.20);
      const rim = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.27, 0.37, 2, 0.04), mats.glossBlack);
      rim.position.set(fx - 0.01, 0.62, side * 0.20);

      const lamp = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.09, 0.32, 2, 0.02), mats.headlight);
      lamp.position.set(fx - 0.02, 0.68, side * (halfW * 0.64));
      lamp.rotation.y = side * -0.18;
      car.add(rim, kidney, lamp);
    });
    const intake = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.16, halfW * 1.4, 2, 0.02), mats.matteTrim);
    intake.position.set(fx, 0.34, 0);
    car.add(intake);
  } else if (type === 'mercedes') {
    // Diamond Grille + Chrome Wing Bar + Three-Pointed Star Ring + LED Eyebrow
    const grille = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.28, 0.84, 2, 0.04), mats.glossBlack);
    grille.position.set(fx, 0.72, 0);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.80), mats.chrome);
    bar.position.set(fx + 0.01, 0.72, 0);
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), mats.chrome);
    starRing.rotation.y = Math.PI / 2;
    starRing.position.set(fx + 0.045, 0.72, 0);
    car.add(grille, bar, starRing);

    [-1, 1].forEach((side) => {
      const lamp = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 0.30, 2, 0.03), mats.headlight);
      lamp.position.set(fx - 0.02, 0.78, side * (halfW * 0.66));
      lamp.rotation.y = side * -0.22;
      car.add(lamp);
    });
  } else if (type === 'nexon' || type === 'harrier' || type === 'creta' || type === 'verna') {
    // Full-Width Horizon EV / Sequential LED Bar
    const barMat = type === 'nexon' ? mats.evLed : mats.headlight;
    const hBar = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.038, halfW * 1.70, 2, 0.01), barMat);
    hBar.position.set(fx - 0.01, hoodY - 0.11, 0);
    const grille = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.24, halfW * 1.24, 2, 0.02), mats.matteTrim);
    grille.position.set(fx + 0.01, 0.50, 0);
    car.add(hBar, grille);

    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.12, 0.16, 2, 0.02), mats.headlight);
      pod.position.set(fx, 0.62, side * (halfW * 0.70));
      car.add(pod);
    });
  } else if (type === 'xuv700' || type === 'scorpio') {
    // Wide Vertical Chrome Slat Grille + C-Shaped DRL Fangs
    const grille = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.30, 0.96, 2, 0.02), mats.glossBlack);
    grille.position.set(fx, hoodY - 0.20, 0);
    car.add(grille);
    for (let i = -3; i <= 3; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.03), mats.chrome);
      slat.position.set(fx + 0.01, hoodY - 0.20, i * 0.115);
      car.add(slat);
    }
    [-1, 1].forEach((side) => {
      const lamp = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 0.28, 2, 0.02), mats.headlight);
      lamp.position.set(fx - 0.02, hoodY - 0.16, side * (halfW * 0.68));
      const fang = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.24, 0.045, 2, 0.01), mats.headlight);
      fang.position.set(fx + 0.01, hoodY - 0.28, side * (halfW * 0.78));
      car.add(lamp, fang);
    });
  } else {
    // Clean Modern Grille + Swept Chrome Wing + Sharp LED Headlamps (Fortuner, City, Slavia, Swift, i20, Tiago, MG)
    const grille = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.24, halfW * 1.15, 2, 0.02), mats.glossBlack);
    grille.position.set(fx, hoodY - 0.22, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, halfW * 1.35), type === 'tiago' ? mats.evLed : mats.chrome);
    wing.position.set(fx + 0.01, hoodY - 0.13, 0);
    car.add(grille, wing);

    [-1, 1].forEach((side) => {
      const lamp = new THREE.Mesh(new RoundedBoxGeometry(0.10, 0.10, 0.34, 2, 0.02), mats.headlight);
      lamp.position.set(fx - 0.02, hoodY - 0.15, side * (halfW * 0.68));
      lamp.rotation.y = side * -0.18;
      car.add(lamp);
    });
  }
}

function addRearFascia(car, halfL, beltY, halfW, type, mats) {
  const rx = -halfL;
  if (type === 'nexon' || type === 'harrier' || type === 'creta' || type === 'verna') {
    // Full-Width Signature Rear LED Light Bar
    const rBar = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.045, halfW * 1.68, 2, 0.01), mats.taillight);
    rBar.position.set(rx + 0.01, beltY - 0.06, 0);
    car.add(rBar);
  }
  [-1, 1].forEach((side) => {
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.12, 0.42, 2, 0.02), mats.taillight);
    tail.position.set(rx, beltY - 0.07, side * (halfW * 0.65));
    car.add(tail);
  });
}

// ----------------------------------------------------------------------------
// 10. COMPLETE 16-VEHICLE BLUEPRINT CATALOG
// ----------------------------------------------------------------------------
const VEHICLE_BLUEPRINTS = {
  thar: { type: 'thar' },

  fortuner: {
    type: 'suv',
    halfL: 2.34, halfW: 0.90, beltW: 0.84, roofW: 0.65,
    wheelX: { front: 1.44, rear: -1.36 }, wheelR: 0.39, wheelW: 0.25,
    roofHeight: 1.74, beltY: 1.12, hoodY: 1.06,
    rearGlassX: -2.14, roofFrontX: 0.12, hoodRearX: 0.72,
    dualToneRoof: true, skyroof: false, roofRails: true, coupeBack: false,
    wheelStyle: 'sport', spokes: 12, plate: 'DL 01 FL 9999', grilleType: 'fortuner'
  },

  nexon: {
    type: 'suv',
    halfL: 2.00, halfW: 0.88, beltW: 0.82, roofW: 0.63,
    wheelX: { front: 1.24, rear: -1.22 }, wheelR: 0.345, wheelW: 0.23,
    roofHeight: 1.56, beltY: 1.03, hoodY: 0.96,
    rearGlassX: -1.84, roofFrontX: 0.06, hoodRearX: 0.64,
    dualToneRoof: true, skyroof: true, roofRails: false, coupeBack: true,
    wheelStyle: 'aero', hasExhaust: false, plate: 'KA 03 EV 1001', grilleType: 'nexon'
  },

  xuv700: {
    type: 'suv',
    halfL: 2.28, halfW: 0.91, beltW: 0.85, roofW: 0.67,
    wheelX: { front: 1.40, rear: -1.34 }, wheelR: 0.37, wheelW: 0.245,
    roofHeight: 1.68, beltY: 1.08, hoodY: 1.02,
    rearGlassX: -2.08, roofFrontX: 0.10, hoodRearX: 0.68,
    dualToneRoof: false, skyroof: true, roofRails: true, coupeBack: false,
    wheelStyle: 'sport', spokes: 10, plate: 'MH 12 XU 7777', grilleType: 'xuv700'
  },

  creta: {
    type: 'suv',
    halfL: 2.12, halfW: 0.88, beltW: 0.82, roofW: 0.64,
    wheelX: { front: 1.30, rear: -1.26 }, wheelR: 0.35, wheelW: 0.23,
    roofHeight: 1.60, beltY: 1.04, hoodY: 0.98,
    rearGlassX: -1.94, roofFrontX: 0.08, hoodRearX: 0.66,
    dualToneRoof: false, skyroof: true, roofRails: true, coupeBack: false,
    wheelStyle: 'sport', spokes: 10, plate: 'KA 05 CR 2024', grilleType: 'creta'
  },

  scorpio: {
    type: 'suv',
    halfL: 2.26, halfW: 0.92, beltW: 0.86, roofW: 0.69,
    wheelX: { front: 1.38, rear: -1.32 }, wheelR: 0.385, wheelW: 0.25,
    roofHeight: 1.76, beltY: 1.13, hoodY: 1.08,
    rearGlassX: -2.10, roofFrontX: 0.14, hoodRearX: 0.72,
    dualToneRoof: false, skyroof: true, roofRails: true, coupeBack: false,
    wheelStyle: 'sport', spokes: 10, plate: 'HR 26 SC 5000', grilleType: 'scorpio'
  },

  harrier: {
    type: 'suv',
    halfL: 2.24, halfW: 0.91, beltW: 0.85, roofW: 0.65,
    wheelX: { front: 1.36, rear: -1.30 }, wheelR: 0.375, wheelW: 0.25,
    roofHeight: 1.66, beltY: 1.07, hoodY: 1.01,
    rearGlassX: -2.04, roofFrontX: 0.08, hoodRearX: 0.66,
    dualToneRoof: true, skyroof: true, roofRails: false, coupeBack: true,
    wheelStyle: 'sport', spokes: 10, plate: 'UP 16 HR 8080', grilleType: 'harrier'
  },

  city: {
    type: 'sedan',
    halfL: 2.22, halfW: 0.86, beltW: 0.80, roofW: 0.61,
    wheelX: { front: 1.32, rear: -1.28 }, wheelR: 0.325, wheelW: 0.215,
    roofHeight: 1.42, beltY: 0.91, hoodY: 0.84,
    trunkX: -1.96, rearGlassX: -1.48, roofFrontX: 0.04, hoodRearX: 0.66,
    skyroof: true, wheelStyle: 'sport', spokes: 10, plate: 'DL 04 HC 2233', grilleType: 'city'
  },

  verna: {
    type: 'sedan',
    halfL: 2.20, halfW: 0.87, beltW: 0.81, roofW: 0.60,
    wheelX: { front: 1.34, rear: -1.28 }, wheelR: 0.325, wheelW: 0.22,
    roofHeight: 1.40, beltY: 0.90, hoodY: 0.82,
    trunkX: -2.00, rearGlassX: -1.62, roofFrontX: 0.02, hoodRearX: 0.68,
    skyroof: true, wheelStyle: 'sport', spokes: 10, plate: 'MH 01 VR 9090', grilleType: 'verna'
  },

  slavia: {
    type: 'sedan',
    halfL: 2.22, halfW: 0.87, beltW: 0.81, roofW: 0.61,
    wheelX: { front: 1.34, rear: -1.28 }, wheelR: 0.33, wheelW: 0.22,
    roofHeight: 1.43, beltY: 0.92, hoodY: 0.85,
    trunkX: -1.95, rearGlassX: -1.46, roofFrontX: 0.05, hoodRearX: 0.66,
    skyroof: true, wheelStyle: 'sport', spokes: 10, plate: 'GA 08 SS 1515', grilleType: 'slavia'
  },

  swift: {
    type: 'suv',
    halfL: 1.88, halfW: 0.84, beltW: 0.78, roofW: 0.61,
    wheelX: { front: 1.16, rear: -1.14 }, wheelR: 0.31, wheelW: 0.20,
    roofHeight: 1.48, beltY: 0.94, hoodY: 0.88,
    rearGlassX: -1.72, roofFrontX: 0.04, hoodRearX: 0.60,
    dualToneRoof: true, skyroof: false, roofRails: false, coupeBack: true,
    wheelStyle: 'sport', spokes: 10, plate: 'MH 14 SW 1122', grilleType: 'swift'
  },

  i20: {
    type: 'suv',
    halfL: 1.94, halfW: 0.86, beltW: 0.80, roofW: 0.61,
    wheelX: { front: 1.22, rear: -1.18 }, wheelR: 0.32, wheelW: 0.21,
    roofHeight: 1.44, beltY: 0.92, hoodY: 0.84,
    rearGlassX: -1.78, roofFrontX: 0.02, hoodRearX: 0.64,
    dualToneRoof: true, skyroof: true, roofRails: false, coupeBack: true,
    wheelStyle: 'sport', spokes: 10, plate: 'TS 09 NL 7788', grilleType: 'i20', accentHex: '#dc2626'
  },

  tiago: {
    type: 'suv',
    halfL: 1.84, halfW: 0.82, beltW: 0.76, roofW: 0.59,
    wheelX: { front: 1.12, rear: -1.10 }, wheelR: 0.30, wheelW: 0.195,
    roofHeight: 1.48, beltY: 0.94, hoodY: 0.87,
    rearGlassX: -1.68, roofFrontX: 0.06, hoodRearX: 0.58,
    dualToneRoof: true, skyroof: false, roofRails: false, coupeBack: true,
    wheelStyle: 'aero', hasExhaust: false, plate: 'WB 02 TE 3344', grilleType: 'tiago', accentHex: '#0284c7'
  },

  mgzs: {
    type: 'suv',
    halfL: 2.12, halfW: 0.88, beltW: 0.82, roofW: 0.64,
    wheelX: { front: 1.30, rear: -1.26 }, wheelR: 0.35, wheelW: 0.23,
    roofHeight: 1.60, beltY: 1.04, hoodY: 0.97,
    rearGlassX: -1.94, roofFrontX: 0.06, hoodRearX: 0.64,
    dualToneRoof: false, skyroof: true, roofRails: true, coupeBack: false,
    wheelStyle: 'aero', hasExhaust: false, plate: 'DL 09 ZS 6655', grilleType: 'mgzs', accentHex: '#0369a1'
  },

  bmw3: {
    type: 'sedan',
    halfL: 2.36, halfW: 0.91, beltW: 0.85, roofW: 0.63,
    wheelX: { front: 1.46, rear: -1.40 }, wheelR: 0.34, wheelW: 0.24,
    roofHeight: 1.40, beltY: 0.90, hoodY: 0.82,
    trunkX: -2.10, rearGlassX: -1.60, roofFrontX: 0.02, hoodRearX: 0.78,
    skyroof: true, wheelStyle: 'sport', spokes: 10, plate: 'KA 04 BM 3333', grilleType: 'bmw', accentHex: '#1d4ed8'
  },

  gla: {
    type: 'suv',
    halfL: 2.18, halfW: 0.90, beltW: 0.84, roofW: 0.64,
    wheelX: { front: 1.36, rear: -1.30 }, wheelR: 0.36, wheelW: 0.24,
    roofHeight: 1.56, beltY: 1.02, hoodY: 0.94,
    rearGlassX: -1.98, roofFrontX: 0.04, hoodRearX: 0.70,
    dualToneRoof: false, skyroof: true, roofRails: true, coupeBack: true,
    wheelStyle: 'sport', spokes: 10, plate: 'MH 02 MB 2200', grilleType: 'mercedes', accentHex: '#dc2626'
  }
};

// ----------------------------------------------------------------------------
// 11. PUBLIC FACTORY FUNCTION
// ----------------------------------------------------------------------------
export function createIndianCar3D(modelKey, initialPaintHex = '#b91c1c') {
  const bp = VEHICLE_BLUEPRINTS[modelKey] || VEHICLE_BLUEPRINTS.thar;
  const mats = createMaterials(initialPaintHex, bp.accentHex || '#b91c1c');

  let built;
  if (bp.type === 'thar') {
    built = buildThar4x4(mats);
  } else if (bp.type === 'sedan') {
    built = buildSedan(bp, mats);
  } else {
    built = buildSUVOrCrossover(bp, mats);
  }

  // Ground Contact Shadow Plane right under tires
  const shadowTex = createContactShadowTexture();
  const contactGeo = new THREE.PlaneGeometry(5.1, 2.75);
  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false
  });
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.004;
  built.group.add(contactShadow);

  return {
    group: built.group,
    wheels: built.wheels,
    paintMaterial: mats.paint,
    setPaintColor: (hex) => {
      mats.paint.color.set(hex);
    },
    setLightsEnabled: (enabled) => {
      mats.headlight.emissiveIntensity = enabled ? 1.85 : 0.0;
      mats.evLed.emissiveIntensity = enabled ? 1.65 : 0.0;
      mats.taillight.emissiveIntensity = enabled ? 1.35 : 0.15;
    }
  };
}
