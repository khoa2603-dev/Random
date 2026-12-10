import * as THREE from 'three';

/* ==================== PROCEDURAL CANVAS TEXTURES ==================== */
const texCache = new Map();
function makeCanvasTex(key, w, h, drawFn, repeat = null) {
  if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  texCache.set(key, tex);
  return tex;
}

export function getCheckerTexture(c1 = '#1f1f1f', c2 = '#f5f2eb') {
  return makeCanvasTex(`chk_${c1}_${c2}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = c2; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c1;
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        if (((x / step) + (y / step)) % 2 === 0) ctx.fillRect(x, y, step, step);
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 8) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
  }, [3, 1]);
}

export function getNonLaTexture(baseHex = '#edd9a3') {
  return makeCanvasTex(`nonla_${baseHex}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, w, h);
    // Concentric bamboo hoops
    ctx.strokeStyle = 'rgba(138, 102, 42, 0.42)';
    for (let y = 18; y < h; y += 22) {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // Vertical leaf seams
    ctx.strokeStyle = 'rgba(120, 88, 35, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
  }, [2, 1]);
}

export function getGrassTexture() {
  return makeCanvasTex('grass_field', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c5dc7c'; ctx.fillRect(0, 0, w, h);
    // Soft dappled earth/grass patches
    for (let i = 0; i < 160; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 18 + Math.random() * 44;
      ctx.fillStyle = i % 2 ? 'rgba(148, 194, 78, 0.25)' : 'rgba(218, 224, 134, 0.26)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Little stubble strokes
    ctx.strokeStyle = 'rgba(115, 145, 58, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 7 - Math.random() * 5); ctx.stroke();
    }
  }, [3, 3]);
}

export function getWaterTexture() {
  return makeCanvasTex('water_ripples', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6ec2be'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 10 + Math.random() * 18, 0.2, Math.PI * 0.85);
      ctx.stroke();
    }
  }, [2, 2]);
}

export function getBrickTexture() {
  return makeCanvasTex('tet_brick', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d38c5e'; ctx.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off, y = row * bh;
        const shade = (Math.random() - 0.5) * 18;
        ctx.fillStyle = `rgb(${214 + shade}, ${136 + shade * 0.7}, ${92 + shade * 0.5})`;
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      }
    }
    ctx.strokeStyle = 'rgba(92, 48, 28, 0.35)';
    ctx.lineWidth = 2.5;
    for (let y = 0; y <= h; y += bh) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, [4, 3]);
}

export function getNightGrassTexture() {
  return makeCanvasTex('night_grass', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#204837'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(46, 98, 72, 0.35)' : 'rgba(20, 48, 36, 0.35)';
      ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 45, 0, Math.PI * 2); ctx.fill();
    }
  }, [3, 3]);
}

/* ==================== MATERIAL & MESH HELPERS ==================== */
const matCache = new Map();
export function stdMat(color, opts = {}) {
  const key = color + '_' + (opts.map ? opts.map.uuid : '') + JSON.stringify({
    r: opts.roughness, m: opts.metalness, e: opts.emissive, ei: opts.emissiveIntensity,
    t: opts.transparent, o: opts.opacity, s: opts.side
  });
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    map: opts.map || null,
    roughness: opts.roughness ?? 0.62,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
  matCache.set(key, m);
  return m;
}

export function mkMesh(geo, mat, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

function makeEye(radius = 0.068, pupilRatio = 0.58) {
  const g = new THREE.Group();
  const white = mkMesh(new THREE.SphereGeometry(radius, 12, 12), stdMat(0xffffff, { roughness: 0.2 }), false, false);
  const pupil = mkMesh(new THREE.SphereGeometry(radius * pupilRatio, 10, 10), stdMat(0x161616, { roughness: 0.1 }), false, false);
  pupil.position.z = radius * 0.62;
  const glint = mkMesh(new THREE.SphereGeometry(radius * 0.24, 8, 8), stdMat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }), false, false);
  glint.position.set(radius * 0.22, radius * 0.24, radius * 0.96);
  g.add(white, pupil, glint);
  return g;
}

function makeCurvedTube(points, radius, mat, tubularSegments = 18, radialSegments = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  return mkMesh(new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false), mat);
}

/* ==================== OUTFIT & FLOCK PALETTES ==================== */
export const OUTFIT_COLORS = {
  rice: {
    classic: { top: 0x7c5032, leg: 0x262426, band1: '#1c1c1c', band2: '#f7f4ec', hat: '#edd9a3' },
    festive: { top: 0xc62828, leg: 0x1e272e, band1: '#d62828', band2: '#ffe45c', hat: '#f7e6b5' },
    royal:   { top: 0x28569e, leg: 0x182236, band1: '#182236', band2: '#ffd54f', hat: '#fff3c4' }
  },
  tet: {
    classic: { top: 0xffffff, leg: 0x263b73, band: 0xd62828 },
    festive: { top: 0xd62828, leg: 0xffd54f, band: 0xffe45c },
    royal:   { top: 0xffb300, leg: 0x6a1b9a, band: 0xd62828 }
  },
  ufo: {
    classic: { hull: 0xc8d2dc, bottom: 0x5c6b7a, alien: 0x76e058, beam: 0xaaff66 },
    festive: { hull: 0xff5252, bottom: 0x8e0000, alien: 0xffe45c, beam: 0xff8a80 },
    royal:   { hull: 0xffd54f, bottom: 0x6a1b9a, alien: 0x40c4ff, beam: 0xea80fc }
  },
  claw: {
    classic: { trolley: 0xffca28, prong: 0xb0bec5 },
    festive: { trolley: 0xe91e63, prong: 0xffd54f },
    royal:   { trolley: 0x00bcd4, prong: 0xeceff1 }
  }
};

export const FLOCK_PALETTES = {
  natural: {
    duck: [0xffffff, 0xffe054, 0xcba67f, 0x9ebcd6],
    goat: [0xfbf8f1, 0x996543, 0x423b3b, 0xe8d8b8],
    cow:  [0xffffff, 0x8d5b3e, 0xe8d4b4],
    plush:[0xd49a6a, 0xf7b2c8, 0x81d4fa, 0x81c784, 0xce93d8, 0xffe082]
  },
  pastel: {
    duck: [0xffcdd2, 0xf8bbd0, 0xe1bee7, 0xb3e5fc, 0xc8e6c9],
    goat: [0xfff9c4, 0xffccbc, 0xd1c4e9, 0xb2dfdb],
    cow:  [0xfce4ec, 0xe8eaf6, 0xe0f2f1],
    plush:[0xffab91, 0xf48fb1, 0x80deea, 0xa5d6a7, 0xb39ddb]
  },
  gold: {
    duck: [0xffd54f, 0xffca28, 0xffb300, 0xfff176],
    goat: [0xffe082, 0xffca28, 0xffa000, 0xfff59d],
    cow:  [0xffe082, 0xffb300, 0xfff8e1],
    plush:[0xffd54f, 0xff8a65, 0xfff176, 0xffb74d]
  }
};

/* ==================== CÁC CHI TIẾT MÔI TRƯỜNG ĐẸP ==================== */
function makeRiceClump(seed) {
  const g = new THREE.Group();
  const bladeMat = stdMat(seed % 2 ? 0x5ca847 : 0x6fb850, { roughness: 0.78 });
  const stalkMat = stdMat(0xe6c149, { roughness: 0.7 });
  const count = 8;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + seed * 0.5;
    const h = 0.85 + (i % 3) * 0.24;
    const lean = 0.35 + (i % 2) * 0.22;
    const blade = makeCurvedTube([
      [0, 0, 0],
      [Math.cos(a) * lean * 0.45, h * 0.65, Math.sin(a) * lean * 0.45],
      [Math.cos(a) * lean, h * 0.92, Math.sin(a) * lean]
    ], 0.032, bladeMat, 8, 5);
    g.add(blade);
    if (i % 2 === 0) {
      // Bông lúa trĩu vàng
      const ear = mkMesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 6), stalkMat);
      ear.position.set(Math.cos(a) * (lean + 0.06), h * 0.85, Math.sin(a) * (lean + 0.06));
      ear.rotation.z = -Math.cos(a) * 0.7;
      ear.rotation.x = Math.sin(a) * 0.7;
      g.add(ear);
    }
  }
  return g;
}

function makeLotusFlower(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const petalMat = stdMat(0xf48fb1, { roughness: 0.4 });
  const innerMat = stdMat(0xfce4ec, { roughness: 0.35 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = mkMesh(new THREE.SphereGeometry(0.14, 8, 8), petalMat, false, true);
    p.scale.set(0.65, 0.32, 1.45);
    p.position.set(Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16);
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = -0.35;
    g.add(p);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const p = mkMesh(new THREE.SphereGeometry(0.1, 8, 8), innerMat, false, true);
    p.scale.set(0.6, 0.35, 1.3);
    p.position.set(Math.cos(a) * 0.09, 0.11, Math.sin(a) * 0.09);
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = -0.7;
    g.add(p);
  }
  const core = mkMesh(new THREE.SphereGeometry(0.07, 8, 8), stdMat(0xffd54f), false, false);
  core.position.y = 0.12;
  g.add(core);
  return g;
}

function makeCloud(x, y, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.scale.setScalar(s);
  const mat = stdMat(0xffffff, { roughness: 0.95, emissive: 0xffffff, emissiveIntensity: 0.12 });
  [[0, 0, 0, 1.2], [-1.1, -0.2, 0.1, 0.85], [1.15, -0.15, -0.1, 0.9], [0.45, 0.45, 0, 0.78], [-0.45, 0.38, 0.1, 0.72]].forEach(([px, py, pz, r]) => {
    const puff = mkMesh(new THREE.SphereGeometry(r, 14, 12), mat, false, false);
    puff.scale.set(1.2, 0.82, 0.9);
    puff.position.set(px, py, pz);
    g.add(puff);
  });
  return g;
}

function makeBuffalo3D() {
  const g = new THREE.Group();
  const bodyMat = stdMat(0x434952, { roughness: 0.72 });
  const darkMat = stdMat(0x282c33, { roughness: 0.75 });
  const snoutMat = stdMat(0x636b75, { roughness: 0.55 });
  const hornMat = stdMat(0xded5c1, { roughness: 0.42 });

  // Thân bầu dục mượt + vai gù
  const torso = mkMesh(new THREE.CapsuleGeometry(0.68, 1.35, 10, 18), bodyMat);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0, 1.18, 0);
  const hump = mkMesh(new THREE.SphereGeometry(0.58, 14, 12), bodyMat);
  hump.scale.set(1.05, 0.92, 0.9);
  hump.position.set(0.55, 1.48, 0);
  const rump = mkMesh(new THREE.SphereGeometry(0.62, 14, 12), bodyMat);
  rump.position.set(-0.78, 1.22, 0);
  g.add(torso, hump, rump);

  // 4 chân có khớp & móng guốc đen
  [[-0.86, -0.38], [-0.86, 0.38], [0.76, -0.38], [0.76, 0.38]].forEach(([lx, lz]) => {
    const leg = mkMesh(new THREE.CapsuleGeometry(0.16, 0.62, 6, 10), bodyMat);
    leg.position.set(lx, 0.5, lz);
    const hoof = mkMesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 10), darkMat);
    hoof.position.set(lx, 0.08, lz);
    g.add(leg, hoof);
  });

  // Đuôi cong mềm có chùm lông
  const tail = makeCurvedTube([[-1.35, 1.25, 0], [-1.55, 0.92, 0.05], [-1.52, 0.52, 0.12]], 0.055, bodyMat, 10, 6);
  const tuft = mkMesh(new THREE.ConeGeometry(0.1, 0.28, 8), darkMat);
  tuft.position.set(-1.52, 0.42, 0.12); tuft.rotation.x = Math.PI;
  g.add(tail, tuft);

  // Cổ & Đầu tạo hình mượt (KHÔNG còn khối hộp vuông!)
  const headGrp = new THREE.Group();
  headGrp.position.set(1.22, 1.46, 0);
  const neck = mkMesh(new THREE.CapsuleGeometry(0.42, 0.45, 8, 12), bodyMat);
  neck.rotation.z = -0.9; neck.position.set(-0.22, -0.05, 0);
  const cranium = mkMesh(new THREE.SphereGeometry(0.46, 16, 14), bodyMat);
  cranium.scale.set(1.22, 0.92, 0.92);
  cranium.position.set(0.2, 0.05, 0);
  const muzzle = mkMesh(new THREE.SphereGeometry(0.32, 14, 12), snoutMat);
  muzzle.scale.set(1.15, 0.78, 0.88);
  muzzle.position.set(0.68, -0.14, 0);
  headGrp.add(neck, cranium, muzzle);

  // Lỗ mũi, mắt, tai, cặp sừng cong bán nguyệt khớp sọ
  [-1, 1].forEach(sd => {
    const nostril = mkMesh(new THREE.SphereGeometry(0.055, 8, 8), darkMat);
    nostril.position.set(0.96, -0.1, sd * 0.13);

    const eye = makeEye(0.085, 0.62);
    eye.position.set(0.42, 0.16, sd * 0.36);
    eye.rotation.y = sd * 1.15;

    const ear = mkMesh(new THREE.SphereGeometry(0.18, 10, 8), bodyMat);
    ear.scale.set(0.55, 0.45, 1.5);
    ear.position.set(0.06, 0.12, sd * 0.48);
    ear.rotation.x = sd * 0.35;

    const horn = makeCurvedTube([
      [0.08, 0.32, sd * 0.18],
      [-0.14, 0.56, sd * 0.58],
      [-0.18, 0.92, sd * 0.72],
      [0.12, 1.12, sd * 0.48]
    ], 0.085, hornMat, 16, 8);
    headGrp.add(nostril, eye, ear, horn);
  });

  g.add(headGrp);
  g.userData = { kind: 'buffalo', headGrp, tail, shake: 0 };
  return g;
}

function makePalmTree(x, z, s = 1) {
  const palm = new THREE.Group();
  palm.position.set(x, 0, z); palm.scale.setScalar(s);
  const lean = x < 0 ? 1.1 : -1.1;
  const trunkMat = stdMat(0x8a6540, { roughness: 0.85 });
  const trunk = makeCurvedTube([[0, 0, 0], [lean * 0.35, 2.2, 0], [lean, 5.2, 0]], 0.24, trunkMat, 14, 8);
  palm.add(trunk);

  // Vòng đốt thân dừa
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const ring = mkMesh(new THREE.TorusGeometry(0.25, 0.04, 6, 12), stdMat(0x6e4d2c));
    ring.position.set(lean * t * t, t * 5.0, 0);
    ring.rotation.x = Math.PI / 2;
    palm.add(ring);
  }

  const crown = new THREE.Group();
  crown.position.set(lean, 5.2, 0);
  const leafMat1 = stdMat(0x4a9e52, { roughness: 0.7 });
  const leafMat2 = stdMat(0x5eb362, { roughness: 0.7 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const frond = makeCurvedTube([
      [0, 0, 0],
      [Math.cos(a) * 1.1, 0.55, Math.sin(a) * 1.1],
      [Math.cos(a) * 2.2, 0.12, Math.sin(a) * 2.2],
      [Math.cos(a) * 2.8, -0.55, Math.sin(a) * 2.8]
    ], 0.16, i % 2 ? leafMat1 : leafMat2, 10, 6);
    crown.add(frond);
  }
  // Quả dừa
  [[-0.22, -0.18, 0.15], [0.2, -0.2, 0.18], [0, -0.24, -0.22]].forEach(p => {
    const nut = mkMesh(new THREE.SphereGeometry(0.2, 10, 8), stdMat(0x6d4c2f));
    nut.position.set(p[0], p[1], p[2]);
    crown.add(nut);
  });
  palm.add(crown);
  return palm;
}

function makeThatchedHut(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const wall = mkMesh(new THREE.BoxGeometry(3.2, 1.9, 2.4), stdMat(0xe5d0a1, { roughness: 0.85 }));
  wall.position.y = 0.95;
  const door = mkMesh(new THREE.BoxGeometry(0.85, 1.35, 0.12), stdMat(0x6e472b));
  door.position.set(0, 0.68, 1.2);
  const roof = mkMesh(new THREE.ConeGeometry(2.75, 1.9, 4), stdMat(0xc49c52, { roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.92); roof.position.y = 2.7;
  g.add(wall, door, roof);
  return g;
}

/* ==================== XÂY DỰNG 4 BỐI CẢNH 3D CHI TIẾT ==================== */
export function buildEnvironment(id, envGroup, threeScene, lights) {
  const { hemiLight, dirLight, accentLight } = lights;
  const animItems = { clouds: [], waterTex: null, kite: null, clumps: [], lanterns: [] };
  let sceneProp = null;

  if (id === 'rice') {
    threeScene.background = new THREE.Color(0xc2e6ff);
    threeScene.fog = new THREE.Fog(0xd8f0ff, 28, 66);
    hemiLight.color.setHex(0xfff9eb); hemiLight.groundColor.setHex(0x7ca244); hemiLight.intensity = 1.0;
    dirLight.color.setHex(0xfff0c4); dirLight.intensity = 1.48; dirLight.position.set(14, 22, 12);
    accentLight.intensity = 0;

    // Mặt sân đồng lúa có vân cỏ
    const floor = mkMesh(new THREE.CylinderGeometry(16.2, 17.5, 1.4, 56), stdMat(0xffffff, { map: getGrassTexture(), roughness: 0.9 }), false, true);
    floor.position.y = -0.7;
    envGroup.add(floor);

    // Bờ ruộng đất đắp bao quanh sân
    const dyke = mkMesh(new THREE.TorusGeometry(11.6, 0.36, 10, 48), stdMat(0xb69562, { roughness: 0.9 }), false, true);
    dyke.rotation.x = Math.PI / 2; dyke.scale.set(1.06, 0.78, 1); dyke.position.y = 0.06;
    envGroup.add(dyke);

    // Ao nước có bờ đất nổi, nước gợn sóng động, lá sen & hoa sen nở
    const waterTex = getWaterTexture();
    animItems.waterTex = waterTex;
    const pondRim = mkMesh(new THREE.TorusGeometry(3.25, 0.28, 10, 36), stdMat(0x9a784c, { roughness: 0.88 }), false, true);
    pondRim.rotation.x = Math.PI / 2; pondRim.position.set(5.6, 0.08, 1.2);
    const pondWater = mkMesh(new THREE.CylinderGeometry(3.15, 3.15, 0.14, 36), stdMat(0xffffff, { map: waterTex, roughness: 0.18, metalness: 0.08, transparent: true, opacity: 0.9 }), false, true);
    pondWater.position.set(5.6, 0.04, 1.2);
    envGroup.add(pondRim, pondWater);

    [[-0.95, 0.55, 0.56], [1.15, -0.75, 0.48], [0.25, 1.35, 0.52], [-0.4, -1.2, 0.42]].forEach(([ox, oz, rad], idx) => {
      const pad = mkMesh(new THREE.CylinderGeometry(rad, rad, 0.05, 18, 1, false, 0, Math.PI * 1.82), stdMat(0x47964d, { roughness: 0.6 }), false, true);
      pad.position.set(5.6 + ox, 0.14, 1.2 + oz);
      pad.rotation.y = idx * 1.4;
      envGroup.add(pad);
    });
    envGroup.add(makeLotusFlower(5.6 - 0.85, 0.17, 1.2 + 0.5));
    envGroup.add(makeLotusFlower(5.6 + 1.05, 0.17, 1.2 - 0.7));

    // Núi đá vôi đỉnh tròn mềm mại
    [[-12.5, -14.5, 4.2, 6.2, 0x99bca0], [-6.8, -16.5, 5.0, 8.2, 0x86ae91], [4.5, -15.5, 4.0, 6.4, 0x96b99e], [11.5, -14.5, 4.8, 7.6, 0x88b093]].forEach(([x, z, r, h, col]) => {
      const karst = mkMesh(new THREE.SphereGeometry(r, 18, 14), stdMat(col, { roughness: 0.92 }), false, false);
      karst.scale.set(1.05, h / r, 0.9);
      karst.position.set(x, h * 0.38 - 1.2, z);
      envGroup.add(karst);
    });

    // Chòi tranh + Cây dừa + Mây trôi + Cánh diều
    envGroup.add(makeThatchedHut(-1.2, -10.8));
    envGroup.add(makePalmTree(-10.8, -5.8, 1.05));
    envGroup.add(makePalmTree(10.8, -5.2, 0.92));

    [[-9, 9.2, -12, 1.1], [2, 10.6, -15, 0.9], [11, 8.8, -13, 0.8]].forEach(([x, y, z, s]) => {
      const cl = makeCloud(x, y, z, s);
      envGroup.add(cl); animItems.clouds.push(cl);
    });

    // Cánh diều bay
    const kite = new THREE.Group();
    kite.position.set(-4.5, 7.2, -8.5);
    const kiteBody = mkMesh(new THREE.OctahedronGeometry(0.65, 0), stdMat(0xf58220, { roughness: 0.5 }), false, false);
    kiteBody.scale.set(0.85, 1.15, 0.12);
    kite.add(kiteBody);
    envGroup.add(kite);
    animItems.kite = kite;

    // 28 bụi lúa nhiều lá thật quanh viền ruộng
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const rad = 11.4 + (i % 3) * 0.9;
      const x = Math.cos(a) * rad * 1.06, z = Math.sin(a) * rad * 0.78;
      if (z > 6.5) continue; // Không che góc nhìn camera phía trước
      const clump = makeRiceClump(i);
      clump.position.set(x, 0, z);
      envGroup.add(clump);
      animItems.clumps.push({ obj: clump, phase: i * 0.7 });
    }

    // Chú trâu 3D chi tiết
    sceneProp = makeBuffalo3D();
    sceneProp.position.set(-6.4, 0, -2.3);
    sceneProp.rotation.y = 0.28;
    sceneProp.userData.basePos = sceneProp.position.clone();
    envGroup.add(sceneProp);
  } else if (id === 'tet') {
    threeScene.background = new THREE.Color(0xffe6bd);
    threeScene.fog = new THREE.Fog(0xffe8c6, 28, 66);
    hemiLight.color.setHex(0xfff3d6); hemiLight.groundColor.setHex(0xb86d4b); hemiLight.intensity = 1.02;
    dirLight.color.setHex(0xffdf99); dirLight.intensity = 1.42; dirLight.position.set(10, 18, 12);
    accentLight.color.setHex(0xff5252); accentLight.intensity = 1.25; accentLight.position.set(0, 6.5, -5);

    const yard = mkMesh(new THREE.BoxGeometry(26, 1, 18), stdMat(0xffffff, { map: getBrickTexture(), roughness: 0.82 }), false, true);
    yard.position.y = -0.5;
    envGroup.add(yard);

    const wall = mkMesh(new THREE.BoxGeometry(20, 5.2, 1.2), stdMat(0xf5d678));
    wall.position.set(0, 2.6, -7.8);
    const roof = mkMesh(new THREE.ConeGeometry(14.8, 3.2, 4), stdMat(0xb5442b));
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.22, 1, 0.35); roof.position.set(0, 6.6, -7.8);
    envGroup.add(wall, roof);

    const door = mkMesh(new THREE.BoxGeometry(3.2, 3.6, 0.3), stdMat(0x7c3424));
    door.position.set(0, 1.8, -7.1);
    envGroup.add(door);
    [-2.3, 2.3].forEach(x => {
      const banner = mkMesh(new THREE.BoxGeometry(0.55, 3.2, 0.15), stdMat(0xd62828));
      banner.position.set(x, 2.1, -7.1);
      envGroup.add(banner);
    });

    // Đèn lồng đỏ có chóp vàng + tua rua đung đưa
    for (let i = -3; i <= 3; i++) {
      const lGrp = new THREE.Group();
      lGrp.position.set(i * 2.4, 5.4 - Math.cos(i * 0.4) * 0.4, -6.2);
      const body = mkMesh(new THREE.SphereGeometry(0.48, 16, 14), stdMat(0xe53935, { emissive: 0xff5252, emissiveIntensity: 0.45 }));
      body.scale.set(1, 1.15, 1); body.position.y = -0.5;
      const capT = mkMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12), stdMat(0xffd54f));
      capT.position.y = 0.04;
      const capB = capT.clone(); capB.position.y = -1.04;
      const tassel = mkMesh(new THREE.CylinderGeometry(0.05, 0.09, 0.48, 8), stdMat(0xffb300));
      tassel.position.y = -1.32;
      lGrp.add(body, capT, capB, tassel);
      envGroup.add(lGrp);
      animItems.lanterns.push({ obj: lGrp, phase: i * 0.8 });
    }

    for (let i = 0; i < 48; i++) {
      const scrap = mkMesh(new THREE.BoxGeometry(0.22, 0.02, 0.12), stdMat(i % 4 ? 0xd62828 : 0xffd54f), false, true);
      scrap.position.set((Math.random() - 0.5) * 18, 0.02, (Math.random() - 0.5) * 11);
      scrap.rotation.y = Math.random() * Math.PI;
      envGroup.add(scrap);
    }

    // Cây mai vàng thân uốn lượn + hoa mai + bao lì xì
    sceneProp = new THREE.Group();
    sceneProp.position.set(-6.5, 0, -2.5);
    const pot = mkMesh(new THREE.CylinderGeometry(1.18, 0.82, 1.35, 16), stdMat(0x3a6ea5, { roughness: 0.35 }));
    pot.position.y = 0.68;
    const potRim = mkMesh(new THREE.TorusGeometry(1.18, 0.08, 8, 20), stdMat(0xffd54f));
    potRim.rotation.x = Math.PI / 2; potRim.position.y = 1.32;
    sceneProp.add(pot, potRim);

    const woodMat = stdMat(0x5c3a21, { roughness: 0.88 });
    sceneProp.add(makeCurvedTube([[0, 1.2, 0], [-0.25, 2.3, 0.1], [0.22, 3.6, -0.1], [0.05, 4.6, 0]], 0.22, woodMat));
    sceneProp.add(makeCurvedTube([[-0.12, 2.4, 0.05], [-0.95, 3.1, 0.4], [-1.55, 3.7, 0.5]], 0.12, woodMat));
    sceneProp.add(makeCurvedTube([[0.15, 2.9, -0.05], [0.95, 3.5, -0.35], [1.45, 4.1, -0.2]], 0.11, woodMat));
    sceneProp.add(makeCurvedTube([[0.05, 3.2, 0.05], [0.35, 3.8, 0.9], [0.5, 4.2, 1.3]], 0.1, woodMat));

    const flowerMat1 = stdMat(0xffd740, { emissive: 0xffb300, emissiveIntensity: 0.22 });
    const flowerMat2 = stdMat(0xffca28, { emissive: 0xffa000, emissiveIntensity: 0.18 });
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = 0.35 + Math.random() * 1.55;
      const fl = mkMesh(new THREE.SphereGeometry(0.24 + Math.random() * 0.14, 8, 8), i % 2 ? flowerMat1 : flowerMat2);
      fl.position.set(Math.cos(a) * rad, 3.0 + Math.random() * 1.85, Math.sin(a) * rad);
      sceneProp.add(fl);
      if (i % 7 === 0) {
        const lixi = mkMesh(new THREE.BoxGeometry(0.18, 0.28, 0.04), stdMat(0xd62828));
        lixi.position.set(fl.position.x, fl.position.y - 0.28, fl.position.z);
        sceneProp.add(lixi);
      }
    }
    sceneProp.userData = { kind: 'mai', basePos: sceneProp.position.clone(), shake: 0 };
    envGroup.add(sceneProp);
  } else if (id === 'ufo') {
    threeScene.background = new THREE.Color(0x0d1233);
    threeScene.fog = new THREE.Fog(0x161c46, 26, 66);
    hemiLight.color.setHex(0x6d7cff); hemiLight.groundColor.setHex(0x1b3328); hemiLight.intensity = 0.78;
    dirLight.color.setHex(0xcfe4ff); dirLight.intensity = 0.95; dirLight.position.set(-10, 18, 8);
    accentLight.color.setHex(0x76ff03); accentLight.intensity = 2.4; accentLight.position.set(0, 5, 0);

    const ground = mkMesh(new THREE.CylinderGeometry(17, 18, 1.2, 48), stdMat(0xffffff, { map: getNightGrassTexture(), roughness: 0.92 }), false, true);
    ground.position.y = -0.6;
    envGroup.add(ground);

    const moon = mkMesh(new THREE.SphereGeometry(2.2, 24, 24), stdMat(0xfff4c2, { emissive: 0xffe082, emissiveIntensity: 0.85 }), false, false);
    moon.position.set(-11, 12, -18);
    envGroup.add(moon);

    const starGeo = new THREE.BufferGeometry();
    const starPos = [];
    for (let i = 0; i < 280; i++) starPos.push((Math.random() - 0.5) * 64, 4 + Math.random() * 22, -10 - Math.random() * 26);
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    envGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff8dc, size: 0.22 })));

    const barn = new THREE.Group();
    barn.position.set(8.5, 0, -6.5); barn.rotation.y = -0.35;
    const bBody = mkMesh(new THREE.BoxGeometry(4.4, 3.2, 3.6), stdMat(0x9c2b30));
    bBody.position.y = 1.6;
    const bRoof = mkMesh(new THREE.ConeGeometry(3.4, 2.0, 4), stdMat(0x4a2022));
    bRoof.rotation.y = Math.PI / 4; bRoof.position.y = 4.2;
    const bWin = mkMesh(new THREE.BoxGeometry(0.9, 0.9, 0.2), stdMat(0xffd54f, { emissive: 0xffca28, emissiveIntensity: 1.2 }));
    bWin.position.set(0, 2.3, 1.82);
    barn.add(bBody, bRoof, bWin);
    envGroup.add(barn);

    for (let i = -7; i <= 4; i++) {
      const post = mkMesh(new THREE.BoxGeometry(0.22, 1.3, 0.22), stdMat(0x6d523a));
      post.position.set(i * 1.4, 0.65, -6.5);
      envGroup.add(post);
    }
    const rail = mkMesh(new THREE.BoxGeometry(16, 0.16, 0.12), stdMat(0x6d523a));
    rail.position.set(-2.1, 0.95, -6.5);
    envGroup.add(rail);
  } else {
    threeScene.background = new THREE.Color(0x23163b);
    threeScene.fog = new THREE.Fog(0x23163b, 26, 62);
    hemiLight.color.setHex(0xffd6ec); hemiLight.groundColor.setHex(0x6b3a6e); hemiLight.intensity = 1.05;
    dirLight.color.setHex(0xffffff); dirLight.intensity = 1.35; dirLight.position.set(6, 20, 14);
    accentLight.color.setHex(0xff4fd8); accentLight.intensity = 2.0; accentLight.position.set(0, 8, 2);

    const floor = mkMesh(new THREE.BoxGeometry(19, 1, 12.5), stdMat(0xf8bbd0, { roughness: 0.7 }), false, true);
    floor.position.y = -0.5;
    envGroup.add(floor);

    const backWall = mkMesh(new THREE.BoxGeometry(19.4, 11, 0.5), stdMat(0x3a245c));
    backWall.position.set(0, 5.2, -6.3);
    envGroup.add(backWall);

    [[-9.5, -6.1], [9.5, -6.1], [-9.5, 6.1], [9.5, 6.1]].forEach(([x, z]) => {
      const pillar = mkMesh(new THREE.BoxGeometry(0.7, 11.4, 0.7), stdMat(0xe91e63));
      pillar.position.set(x, 5.5, z);
      envGroup.add(pillar);
    });

    const rail = mkMesh(new THREE.BoxGeometry(18.6, 0.45, 0.55), stdMat(0xffca28, { metalness: 0.4, roughness: 0.3 }));
    rail.position.set(0, 9.6, 0);
    envGroup.add(rail);

    const chute = mkMesh(new THREE.BoxGeometry(3.2, 2.2, 3.2), stdMat(0xc2185b));
    chute.position.set(7.6, 1.1, 4.2);
    envGroup.add(chute);

    for (let i = -4; i <= 4; i++) {
      const bulb = mkMesh(new THREE.SphereGeometry(0.24, 10, 10), stdMat(0xfff59d, { emissive: 0xffeb3b, emissiveIntensity: 0.9 }));
      bulb.position.set(i * 2.0, 9.4, -5.9);
      envGroup.add(bulb);
    }
  }

  return { sceneProp, animItems };
}

/* ==================== PHỤ KIỆN TÙY CHỈNH ==================== */
function attachCustomAccessory(headGroup, accType, isHuman) {
  if (accType === 'sunglasses') {
    const glasses = new THREE.Group();
    const frameMat = stdMat(0x111111, { roughness: 0.2, metalness: 0.65 });
    const lensMat = stdMat(0x00e5ff, { emissive: 0x00b0ff, emissiveIntensity: 0.4, roughness: 0.08 });
    [-0.19, 0.19].forEach(x => {
      const frame = mkMesh(new THREE.BoxGeometry(0.26, 0.15, 0.08), frameMat);
      frame.position.set(x, 0.05, 0.49);
      const lens = mkMesh(new THREE.BoxGeometry(0.21, 0.11, 0.09), lensMat);
      lens.position.set(x, 0.05, 0.495);
      glasses.add(frame, lens);
    });
    const bridge = mkMesh(new THREE.BoxGeometry(0.14, 0.04, 0.08), frameMat);
    bridge.position.set(0, 0.07, 0.49);
    glasses.add(bridge);
    if (!isHuman) { glasses.position.set(0, 0.68, 0.02); glasses.scale.setScalar(1.3); }
    headGroup.add(glasses);
  } else if (accType === 'crown') {
    const crown = new THREE.Group();
    const goldMat = stdMat(0xffd54f, { metalness: 0.65, roughness: 0.22, emissive: 0xffb300, emissiveIntensity: 0.2 });
    crown.add(mkMesh(new THREE.CylinderGeometry(0.32, 0.28, 0.18, 14), goldMat));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = mkMesh(new THREE.ConeGeometry(0.08, 0.22, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.26, 0.16, Math.sin(a) * 0.26);
      const gem = mkMesh(new THREE.SphereGeometry(0.045, 6, 6), stdMat(i % 2 ? 0xe91e63 : 0x00e5ff));
      gem.position.set(Math.cos(a) * 0.31, 0.02, Math.sin(a) * 0.31);
      crown.add(spike, gem);
    }
    crown.position.y = isHuman ? 0.56 : 1.75;
    headGroup.add(crown);
  }
}

/* ==================== NƠM TRE ĐỘC LẬP (KHÔNG XUYÊN ĐẤT/VỊT) ==================== */
export function buildBambooTrap3D() {
  // Gốc (0, 0, 0) nằm ngay tại vành đáy tiếp đất để khi úp y = 0 luôn đứng vững trên mặt đất!
  const trap = new THREE.Group();
  const h = 1.68;
  const rBot = 1.32;
  const rTop = 0.36;

  // Vỏ mờ thoáng bên trong giúp dễ thấy độ khối hình chuông
  const profile = [
    new THREE.Vector2(rBot, 0.02),
    new THREE.Vector2(rBot * 0.94, h * 0.35),
    new THREE.Vector2(rBot * 0.62, h * 0.72),
    new THREE.Vector2(rTop, h)
  ];
  const shell = mkMesh(
    new THREE.LatheGeometry(profile, 24),
    stdMat(0xdcb86a, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 0.8 }),
    false, false
  );
  trap.add(shell);

  // 20 nan tre cong uốn đúng theo biên dạng hình chuông
  const slatMat = stdMat(0xd6ad5a, { roughness: 0.72 });
  const hoopMat = stdMat(0x8d5e24, { roughness: 0.75 });
  const N = 20;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const slat = makeCurvedTube([
      [c * rBot, 0.03, s * rBot],
      [c * rBot * 0.93, h * 0.36, s * rBot * 0.93],
      [c * rBot * 0.62, h * 0.72, s * rBot * 0.62],
      [c * rTop, h, s * rTop]
    ], 0.026, slatMat, 12, 5);
    trap.add(slat);
  }

  // 4 đai mây tròn buộc chắc chắn
  [[rBot, 0.06, 0.055], [rBot * 0.92, h * 0.36, 0.045], [rBot * 0.62, h * 0.72, 0.042], [rTop, h, 0.052]].forEach(([rad, yy, tube]) => {
    const hoop = mkMesh(new THREE.TorusGeometry(rad, tube, 8, 28), hoopMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = yy;
    trap.add(hoop);
  });

  trap.userData = {
    mode: 'carry', // carry | raise | drop | grounded | aside
    tw: null,
    wobble: 0,
    height: h
  };
  return trap;
}

/* ==================== NHÂN VẬT NGƯỜI BẮT CHI TIẾT ==================== */
export function buildCatcher3D(sceneId, appearance) {
  const app = appearance || { outfit: 'classic', accessory: 'default', scale: 'normal', flockStyle: 'natural' };
  const scaleMult = app.scale === 'small' ? 0.82 : app.scale === 'giant' ? 1.24 : 1.0;

  const g = new THREE.Group();
  let beamMesh = null, beamRings = [];

  g.userData = {
    sceneId,
    target: null,
    speed: 5,
    mode: 'idle',
    phase: 0,
    facing: 0,
    tilt: 0,
    tiltT: 0,
    crouch: 0,
    crouchT: 0,
    armPose: 'grope', // grope | carry | raise | holdTrap | trophy | dive
    spin: false,
    dizzy: 0,
    peek: false,
    trapDown: 0,
    trapDownT: 0,
    clawOpen: 0.3,
    clawOpenT: 0.3,
    beamPower: 0,
    beamPowerT: 0,
    held: null,
    scaleMult,
    baseY: sceneId === 'ufo' ? 6.8 : sceneId === 'claw' ? 8.2 : 0
  };

  if (sceneId === 'rice' || sceneId === 'tet') {
    const isKid = sceneId === 'tet';
    const colors = OUTFIT_COLORS[sceneId][app.outfit] || OUTFIT_COLORS[sceneId].classic;
    const sc = (isKid ? 0.88 : 1.06) * scaleMult;
    const bodyGrp = new THREE.Group();
    bodyGrp.scale.setScalar(sc);
    g.add(bodyGrp);

    const legMat = stdMat(colors.leg, { roughness: 0.78 });
    const topMat = stdMat(colors.top, { roughness: 0.74 });
    const skinMat = stdMat(isKid ? 0xf3c7a2 : 0xd89e6e, { roughness: 0.58 });

    // Chân có đùi, gấu quần xắn, bắp chân, bàn chân bo tròn (KHÔNG hộp vuông)
    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 1.12, 0);
      const thigh = mkMesh(new THREE.CapsuleGeometry(0.155, 0.36, 6, 12), legMat);
      thigh.position.y = -0.24;
      leg.add(thigh);
      if (!isKid) {
        const cuff = mkMesh(new THREE.TorusGeometry(0.165, 0.048, 8, 14), stdMat(0x524b47));
        cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.5;
        const calf = mkMesh(new THREE.CapsuleGeometry(0.115, 0.36, 6, 10), skinMat);
        calf.position.y = -0.76;
        const foot = mkMesh(new THREE.CapsuleGeometry(0.1, 0.22, 6, 10), skinMat);
        foot.rotation.x = Math.PI / 2; foot.scale.set(1.15, 1, 0.72);
        foot.position.set(0, -1.03, 0.09);
        leg.add(cuff, calf, foot);
      } else {
        const calf = mkMesh(new THREE.CapsuleGeometry(0.105, 0.4, 6, 10), skinMat);
        calf.position.y = -0.74;
        const sole = mkMesh(new THREE.CapsuleGeometry(0.105, 0.22, 6, 10), stdMat(0x2f2f35));
        sole.rotation.x = Math.PI / 2; sole.scale.set(1.15, 1, 0.55);
        sole.position.set(0, -1.05, 0.09);
        const strap = mkMesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12, Math.PI), stdMat(0xd62828));
        strap.position.set(0, -1.01, 0.14);
        leg.add(calf, sole, strap);
      }
      return leg;
    }
    const legL = makeLeg(-0.26);
    const legR = makeLeg(0.26);
    bodyGrp.add(legL, legR);

    // Phần hông + Thân áo bo tròn vai & vạt áo mềm
    const hips = mkMesh(new THREE.SphereGeometry(0.46, 16, 12), legMat);
    hips.scale.set(1.06, 0.72, 0.92); hips.position.y = 1.12;
    const torso = mkMesh(new THREE.CylinderGeometry(0.41, 0.5, 1.16, 20), topMat);
    torso.position.y = 1.68;
    const shoulders = mkMesh(new THREE.SphereGeometry(0.44, 16, 12), topMat);
    shoulders.scale.set(1.22, 0.55, 0.9); shoulders.position.y = 2.22;
    bodyGrp.add(hips, torso, shoulders);

    // Hàng nút & túi áo
    for (let b = 0; b < 3; b++) {
      const btn = mkMesh(new THREE.SphereGeometry(0.038, 8, 8), stdMat(isKid ? 0x90a4ae : 0xffffff));
      btn.position.set(isKid ? 0 : 0.14, 2.04 - b * 0.26, 0.43 + b * 0.02);
      bodyGrp.add(btn);
    }
    if (!isKid) {
      const pocket = mkMesh(new THREE.BoxGeometry(0.22, 0.24, 0.05), stdMat(colors.top, { roughness: 0.85 }));
      pocket.position.set(-0.22, 1.48, 0.45);
      bodyGrp.add(pocket);
    } else {
      [-1, 1].forEach(sd => {
        const collar = mkMesh(new THREE.BoxGeometry(0.18, 0.07, 0.22), stdMat(0xf5f5f5));
        collar.position.set(sd * 0.14, 2.34, 0.24); collar.rotation.y = sd * 0.35;
        bodyGrp.add(collar);
      });
    }

    // Cổ & Đầu
    const neck = mkMesh(new THREE.CylinderGeometry(0.15, 0.18, 0.24, 12), skinMat);
    neck.position.y = 2.38;
    bodyGrp.add(neck);

    const head = new THREE.Group();
    head.position.y = 2.82;
    head.add(mkMesh(new THREE.SphereGeometry(0.47, 24, 24), skinMat));

    const nose = mkMesh(new THREE.SphereGeometry(0.082, 12, 10), skinMat);
    nose.position.set(0, -0.02, 0.47);
    head.add(nose);

    [-1, 1].forEach(sd => {
      const ear = mkMesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
      ear.scale.set(0.5, 1, 0.78); ear.position.set(sd * 0.46, 0, 0);
      const cheek = mkMesh(new THREE.SphereGeometry(0.085, 10, 8), stdMat(0xff7d7d, { transparent: true, opacity: 0.42 }));
      cheek.scale.set(1.1, 0.72, 0.4); cheek.position.set(sd * 0.24, -0.1, 0.41);
      // Mắt cười khi kéo khăn bịt mắt lên (peek)
      const happyEye = mkMesh(new THREE.TorusGeometry(0.065, 0.018, 6, 12, Math.PI), stdMat(0x222222));
      happyEye.position.set(sd * 0.17, 0.06, 0.44);
      head.add(ear, cheek, happyEye);
    });

    const smile = mkMesh(new THREE.TorusGeometry(0.115, 0.024, 6, 14, Math.PI), stdMat(0x612020));
    smile.rotation.x = Math.PI; smile.position.set(0, -0.15, 0.44);
    head.add(smile);

    if (!isKid) {
      [-1, 1].forEach(sd => {
        const stache = makeCurvedTube([[0, -0.09, 0.47], [sd * 0.11, -0.07, 0.46], [sd * 0.2, -0.12, 0.42]], 0.028, stdMat(0x262626), 8, 6);
        head.add(stache);
      });
    }

    // Khăn bịt mắt (kẻ caro cho Bác Ba, khăn đỏ cho Bé Na) + 2 đuôi bay phía sau
    const bandMat = !isKid
      ? stdMat(0xffffff, { map: getCheckerTexture(colors.band1, colors.band2), roughness: 0.8 })
      : stdMat(colors.band, { roughness: 0.75 });
    const bandGrp = new THREE.Group();
    const band = mkMesh(new THREE.CylinderGeometry(0.495, 0.495, 0.21, 24), bandMat);
    band.position.y = 0.07;
    const knot = mkMesh(new THREE.SphereGeometry(0.095, 10, 10), bandMat);
    knot.position.set(0, 0.07, -0.49);
    const tailL = mkMesh(new THREE.BoxGeometry(0.09, 0.46, 0.03), bandMat);
    tailL.position.set(-0.08, -0.14, -0.53); tailL.rotation.z = 0.26;
    const tailR = mkMesh(new THREE.BoxGeometry(0.09, 0.42, 0.03), bandMat);
    tailR.position.set(0.08, -0.14, -0.53); tailR.rotation.z = -0.26;
    bandGrp.add(band, knot, tailL, tailR);
    head.add(bandGrp);

    // Nón lá có vân nan đan & quai nón / Tóc Bé Na
    if (!isKid) {
      if (app.accessory === 'default') {
        const hat = mkMesh(new THREE.ConeGeometry(1.08, 0.74, 32), stdMat(0xffffff, { map: getNonLaTexture(colors.hat), roughness: 0.8 }));
        hat.position.y = 0.58;
        const rim = mkMesh(new THREE.TorusGeometry(1.07, 0.028, 8, 32), stdMat(0xb88f44));
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.22;
        const strap = mkMesh(new THREE.TorusGeometry(0.46, 0.018, 6, 18, Math.PI), stdMat(0x5c3a21));
        strap.rotation.x = Math.PI * 0.6; strap.position.set(0, 0.04, 0.13);
        head.add(hat, rim, strap);
      } else {
        attachCustomAccessory(head, app.accessory, true);
      }
    } else {
      const hair = mkMesh(new THREE.SphereGeometry(0.498, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), stdMat(0x1e1e1e, { roughness: 0.7 }));
      hair.position.y = 0.05;
      head.add(hair);
      [-1, 1].forEach(sd => {
        const puff = mkMesh(new THREE.SphereGeometry(0.17, 12, 12), stdMat(0x1e1e1e));
        puff.position.set(sd * 0.45, 0.34, -0.12);
        const ribbon = mkMesh(new THREE.SphereGeometry(0.065, 8, 8), stdMat(0xd62828));
        ribbon.position.set(sd * 0.38, 0.3, -0.07);
        head.add(puff, ribbon);
      });
      if (app.accessory !== 'default') attachCustomAccessory(head, app.accessory, true);
    }
    bodyGrp.add(head);

    // Cánh tay 2 đốt có bắp tay + cẳng tay + bàn tay có ngón cái
    function makeArm(sd) {
      const arm = new THREE.Group();
      arm.position.set(sd * 0.54, 2.15, 0);
      const upper = mkMesh(new THREE.CapsuleGeometry(0.125, 0.32, 6, 10), topMat);
      upper.position.y = -0.2;
      const fore = mkMesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 10), isKid ? skinMat : topMat);
      fore.position.set(0, -0.52, 0.06); fore.rotation.x = -0.22;
      const hand = mkMesh(new THREE.SphereGeometry(0.13, 12, 10), skinMat);
      hand.position.set(0, -0.78, 0.12);
      const thumb = mkMesh(new THREE.CapsuleGeometry(0.038, 0.08, 4, 6), skinMat);
      thumb.position.set(-sd * 0.1, -0.76, 0.18); thumb.rotation.z = sd * 0.6;
      arm.add(upper, fore, hand, thumb);
      return arm;
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);
    bodyGrp.add(armL, armR);

    // Sao chóng mặt
    const dizzyGrp = new THREE.Group();
    dizzyGrp.position.y = 3.8; dizzyGrp.visible = false;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const st = mkMesh(new THREE.OctahedronGeometry(0.18), stdMat(0xffe45c, { emissive: 0xffd600, emissiveIntensity: 0.6 }), false, false);
      st.position.set(Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78);
      dizzyGrp.add(st);
    }
    bodyGrp.add(dizzyGrp);

    g.userData.parts = { bodyGrp, legL, legR, armL, armR, head, bandGrp, tailL, tailR, dizzyGrp };
  } else if (sceneId === 'ufo') {
    const colors = OUTFIT_COLORS.ufo[app.outfit] || OUTFIT_COLORS.ufo.classic;
    g.position.set(0, 6.8, 0);
    const saucer = new THREE.Group();
    saucer.scale.setScalar(scaleMult);
    g.add(saucer);

    const hull = mkMesh(new THREE.CylinderGeometry(1.6, 2.85, 0.68, 36), stdMat(colors.hull, { metalness: 0.58, roughness: 0.22 }));
    const rim = mkMesh(new THREE.TorusGeometry(2.82, 0.1, 10, 36), stdMat(0xeceff1, { metalness: 0.7, roughness: 0.2 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = -0.32;
    const bottom = mkMesh(new THREE.CylinderGeometry(2.8, 1.2, 0.45, 36), stdMat(colors.bottom, { metalness: 0.5, roughness: 0.32 }));
    bottom.position.y = -0.52;
    const dome = mkMesh(new THREE.SphereGeometry(1.32, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2), stdMat(0x88e5ff, { transparent: true, opacity: 0.42, roughness: 0.08 }));
    dome.position.y = 0.3;

    const alien = new THREE.Group();
    alien.position.y = 0.72;
    alien.add(mkMesh(new THREE.SphereGeometry(0.46, 18, 18), stdMat(colors.alien, { roughness: 0.4 })));
    [-0.17, 0.17].forEach(ex => {
      const eye = makeEye(0.13, 0.72);
      eye.position.set(ex, 0.06, 0.38);
      const ant = makeCurvedTube([[ex * 0.9, 0.38, 0], [ex * 1.4, 0.62, 0]], 0.026, stdMat(colors.alien), 8, 6);
      const tip = mkMesh(new THREE.SphereGeometry(0.07, 8, 8), stdMat(0xff5252, { emissive: 0xff5252, emissiveIntensity: 0.5 }));
      tip.position.set(ex * 1.4, 0.64, 0);
      alien.add(eye, ant, tip);
    });
    saucer.add(hull, rim, bottom, dome, alien);
    if (app.accessory !== 'default') attachCustomAccessory(saucer, app.accessory, false);

    const leds = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const led = mkMesh(new THREE.SphereGeometry(0.16, 10, 10), stdMat(0xffe45c, { emissive: 0xffe45c, emissiveIntensity: 1 }), false, false);
      led.position.set(Math.cos(a) * 2.58, -0.15, Math.sin(a) * 2.58);
      saucer.add(led); leds.push(led);
    }

    beamMesh = mkMesh(
      new THREE.CylinderGeometry(0.85, 2.8, 6.8, 28, 1, true),
      new THREE.MeshBasicMaterial({ color: colors.beam, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
      false, false
    );
    beamMesh.position.y = -3.7;
    g.add(beamMesh);

    for (let i = 0; i < 4; i++) {
      const r = mkMesh(
        new THREE.TorusGeometry(1.5, 0.06, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
        false, false
      );
      r.rotation.x = Math.PI / 2;
      g.add(r); beamRings.push(r);
    }

    g.userData.parts = { saucer, leds };
  } else {
    const colors = OUTFIT_COLORS.claw[app.outfit] || OUTFIT_COLORS.claw.classic;
    g.position.set(0, 8.2, 0);
    const trolley = mkMesh(new THREE.BoxGeometry(1.9, 0.72, 1.45), stdMat(colors.trolley, { metalness: 0.35, roughness: 0.28 }));
    trolley.position.y = 1.4;
    g.add(trolley);

    const cable = mkMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), stdMat(0xcfd8dc, { metalness: 0.75 }));
    g.add(cable);

    const headGrp = new THREE.Group();
    headGrp.scale.setScalar(scaleMult);
    const hub = mkMesh(new THREE.CylinderGeometry(0.46, 0.56, 0.68, 18), stdMat(colors.prong, { metalness: 0.65, roughness: 0.24 }));
    const cap = mkMesh(new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), stdMat(0xeceff1, { metalness: 0.6 }));
    cap.position.y = 0.34;
    headGrp.add(hub, cap);

    const prongs = [];
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 3) * Math.PI * 2;
      const arm = new THREE.Group();
      arm.position.set(0.42, -0.2, 0);
      const upper = mkMesh(new THREE.CapsuleGeometry(0.075, 0.65, 6, 8), stdMat(colors.prong, { metalness: 0.72, roughness: 0.25 }));
      upper.position.set(0.24, -0.35, 0); upper.rotation.z = 0.52;
      const joint = mkMesh(new THREE.SphereGeometry(0.11, 10, 10), stdMat(0x455a64, { metalness: 0.6 }));
      joint.position.set(0.44, -0.7, 0);
      const lower = mkMesh(new THREE.CapsuleGeometry(0.07, 0.62, 6, 8), stdMat(colors.prong, { metalness: 0.72, roughness: 0.25 }));
      lower.position.set(0.22, -1.04, 0); lower.rotation.z = -0.58;
      arm.add(upper, joint, lower);
      pivot.add(arm);
      headGrp.add(pivot);
      prongs.push(arm);
    }
    g.add(headGrp);
    g.userData.parts = { trolley, cable, headGrp, prongs };
  }

  return { catcher: g, beamMesh, beamRings };
}

/* ==================== ĐÀN VẬT MỤC TIÊU 3D CHI TIẾT CAO ==================== */
export function buildCritter3D(name, kind, idx, flockStyle = 'natural') {
  const g = new THREE.Group();
  const pal = (FLOCK_PALETTES[flockStyle] || FLOCK_PALETTES.natural)[kind] || [0xffffff];
  const mainCol = pal[idx % pal.length];

  if (kind === 'duck') {
    // Vịt chuẩn dáng mượt + MỎ DẸT BO TRÒN (không còn mỏ nhọn!)
    const isMallard = flockStyle === 'natural' && idx % 4 === 2;
    const isCrested = flockStyle === 'natural' && idx % 4 === 0;
    const bodyMat = stdMat(mainCol, { roughness: 0.62 });
    const headMat = stdMat(isMallard ? 0x248255 : mainCol, { roughness: 0.55 });
    const beakMat = stdMat(0xf58220, { roughness: 0.35 });

    // Thân bầu dục tròn trịa + đuôi vểnh mềm
    const body = mkMesh(new THREE.SphereGeometry(0.5, 20, 16), bodyMat);
    body.scale.set(1.32, 0.86, 0.94); body.position.y = 0.58;
    const tail = mkMesh(new THREE.SphereGeometry(0.26, 12, 10), bodyMat);
    tail.scale.set(1.3, 0.55, 0.7); tail.position.set(-0.62, 0.78, 0); tail.rotation.z = 0.52;

    // Cổ nối liền đầu
    const neck = mkMesh(new THREE.CapsuleGeometry(0.19, 0.28, 6, 12), bodyMat);
    neck.position.set(0.36, 0.88, 0); neck.rotation.z = -0.35;
    if (isMallard) {
      const collar = mkMesh(new THREE.TorusGeometry(0.21, 0.035, 8, 16), stdMat(0xffffff));
      collar.rotation.x = Math.PI / 2; collar.position.set(0.42, 0.94, 0);
      g.add(collar);
    }

    const head = mkMesh(new THREE.SphereGeometry(0.31, 18, 16), headMat);
    head.position.set(0.48, 1.14, 0);

    if (isCrested) {
      const crest = mkMesh(new THREE.SphereGeometry(0.13, 10, 10), bodyMat);
      crest.position.set(0.38, 1.44, 0);
      g.add(crest);
    }

    // Mỏ vịt DẸT BO TRÒN (gồm mỏ trên rộng + mỏ dưới)
    const billTop = mkMesh(new THREE.SphereGeometry(0.16, 14, 10), beakMat);
    billTop.scale.set(1.55, 0.42, 1.05); billTop.position.set(0.84, 1.11, 0);
    const billBot = mkMesh(new THREE.SphereGeometry(0.13, 12, 8), stdMat(0xd96b14));
    billBot.scale.set(1.35, 0.3, 0.9); billBot.position.set(0.81, 1.04, 0);

    // Đôi mắt to lấp lánh
    [-1, 1].forEach(sd => {
      const eye = makeEye(0.075, 0.58);
      eye.position.set(0.62, 1.22, sd * 0.22);
      eye.rotation.y = sd * 1.1;
      // Ống chân + bàn chân màng cam
      const leg = mkMesh(new THREE.CylinderGeometry(0.04, 0.035, 0.28, 8), beakMat);
      leg.position.set(0.02, 0.16, sd * 0.16);
      const foot = mkMesh(new THREE.CylinderGeometry(0.05, 0.16, 0.04, 3), beakMat);
      foot.position.set(0.1, 0.03, sd * 0.16); foot.rotation.y = -Math.PI / 2;
      g.add(eye, leg, foot);
    });

    // Cánh giọt nước ốp sát 2 bên hông (có pivot để vỗ cánh tự nhiên)
    const wingL = new THREE.Group(); wingL.position.set(-0.02, 0.68, 0.43);
    const wMeshL = mkMesh(new THREE.SphereGeometry(0.28, 14, 10), stdMat(mainCol, { roughness: 0.72 }));
    wMeshL.scale.set(1.35, 0.65, 0.35); wMeshL.position.set(-0.06, -0.04, 0.06);
    wingL.add(wMeshL);

    const wingR = new THREE.Group(); wingR.position.set(-0.02, 0.68, -0.43);
    const wMeshR = wMeshL.clone(); wMeshR.position.z = -0.06;
    wingR.add(wMeshR);

    g.add(body, tail, neck, head, billTop, billBot, wingL, wingR);
    g.userData.wings = [wingL, wingR];
  } else if (kind === 'goat') {
    const bodyMat = stdMat(mainCol, { roughness: 0.75 });
    const body = mkMesh(new THREE.CapsuleGeometry(0.37, 0.66, 8, 16), bodyMat);
    body.rotation.z = Math.PI / 2; body.position.y = 0.84;
    const tail = mkMesh(new THREE.ConeGeometry(0.09, 0.26, 8), bodyMat);
    tail.position.set(-0.66, 1.08, 0); tail.rotation.z = 0.55;
    const neck = mkMesh(new THREE.CapsuleGeometry(0.2, 0.34, 6, 10), bodyMat);
    neck.position.set(0.52, 1.08, 0); neck.rotation.z = -0.5;

    // Đầu thuôn mượt ra mõm
    const head = mkMesh(new THREE.SphereGeometry(0.27, 16, 14), bodyMat);
    head.scale.set(1.25, 0.92, 0.85); head.position.set(0.76, 1.32, 0);
    const snout = mkMesh(new THREE.SphereGeometry(0.18, 12, 10), bodyMat);
    snout.scale.set(1.15, 0.75, 0.78); snout.position.set(1.0, 1.22, 0);
    const beard = mkMesh(new THREE.ConeGeometry(0.075, 0.24, 8), stdMat(0xd7ccc8));
    beard.position.set(0.96, 1.0, 0); beard.rotation.x = Math.PI;

    [-1, 1].forEach(sd => {
      const horn = makeCurvedTube([
        [0.68, 1.5, sd * 0.11],
        [0.54, 1.72, sd * 0.18],
        [0.36, 1.78, sd * 0.22]
      ], 0.045, stdMat(0xc5b397), 10, 6);
      const ear = mkMesh(new THREE.SphereGeometry(0.12, 8, 8), bodyMat);
      ear.scale.set(0.5, 0.45, 1.6); ear.position.set(0.64, 1.34, sd * 0.32); ear.rotation.x = sd * 0.45;
      const eye = makeEye(0.062, 0.55);
      eye.position.set(0.86, 1.38, sd * 0.19); eye.rotation.y = sd * 1.1;
      g.add(horn, ear, eye);
    });

    [[-0.38, -0.2], [-0.38, 0.2], [0.38, -0.2], [0.38, 0.2]].forEach(([x, z]) => {
      const leg = mkMesh(new THREE.CapsuleGeometry(0.07, 0.42, 6, 8), bodyMat);
      leg.position.set(x, 0.34, z);
      const hoof = mkMesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 8), stdMat(0x2d2826));
      hoof.position.set(x, 0.05, z);
      g.add(leg, hoof);
    });
    g.add(body, tail, neck, head, snout, beard);
  } else if (kind === 'cow') {
    const bodyMat = stdMat(mainCol, { roughness: 0.72 });
    const body = mkMesh(new THREE.CapsuleGeometry(0.45, 0.74, 8, 16), bodyMat);
    body.rotation.z = Math.PI / 2; body.position.y = 0.88;
    const spot1 = mkMesh(new THREE.SphereGeometry(0.36, 12, 12), stdMat(0x282828));
    spot1.scale.set(1.05, 0.9, 1.18); spot1.position.set(-0.08, 0.94, 0);
    const spot2 = mkMesh(new THREE.SphereGeometry(0.24, 10, 10), stdMat(0x282828));
    spot2.scale.set(0.9, 0.8, 1.12); spot2.position.set(-0.46, 0.76, 0.14);

    const head = mkMesh(new THREE.SphereGeometry(0.33, 16, 14), bodyMat);
    head.scale.set(1.18, 0.95, 0.92); head.position.set(0.82, 1.24, 0);
    const snout = mkMesh(new THREE.SphereGeometry(0.24, 14, 12), stdMat(0xf4a4b4, { roughness: 0.5 }));
    snout.scale.set(0.95, 0.76, 1.18); snout.position.set(1.12, 1.12, 0);

    const collar = mkMesh(new THREE.TorusGeometry(0.34, 0.04, 8, 16), stdMat(0xd62828));
    collar.rotation.y = Math.PI / 2; collar.position.set(0.58, 1.04, 0);
    const bell = mkMesh(new THREE.SphereGeometry(0.11, 10, 10), stdMat(0xffd54f, { metalness: 0.65, roughness: 0.25 }));
    bell.position.set(0.66, 0.7, 0);

    [-1, 1].forEach(sd => {
      const eye = makeEye(0.068, 0.58);
      eye.position.set(0.96, 1.32, sd * 0.24); eye.rotation.y = sd * 1.1;
      const horn = makeCurvedTube([[0.76, 1.48, sd * 0.14], [0.72, 1.66, sd * 0.24]], 0.042, stdMat(0xf5eedc), 8, 6);
      const ear = mkMesh(new THREE.SphereGeometry(0.12, 8, 8), bodyMat);
      ear.scale.set(0.55, 0.45, 1.4); ear.position.set(0.68, 1.32, sd * 0.36);
      g.add(eye, horn, ear);
    });
    [[-0.45, -0.24], [-0.45, 0.24], [0.45, -0.24], [0.45, 0.24]].forEach(([x, z]) => {
      const leg = mkMesh(new THREE.CapsuleGeometry(0.088, 0.42, 6, 8), bodyMat);
      leg.position.set(x, 0.34, z);
      const hoof = mkMesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 8), stdMat(0x282828));
      hoof.position.set(x, 0.05, z);
      g.add(leg, hoof);
    });
    g.add(body, spot1, spot2, head, snout, collar, bell);
  } else {
    // Thú bông chi tiết (Gấu / Thỏ)
    const bodyMat = stdMat(mainCol, { roughness: 0.88 });
    const body = mkMesh(new THREE.SphereGeometry(0.52, 18, 16), bodyMat);
    body.scale.set(1.02, 1.05, 0.92); body.position.y = 0.56;
    const belly = mkMesh(new THREE.SphereGeometry(0.32, 14, 12), stdMat(0xfff8e7, { roughness: 0.9 }));
    belly.scale.set(1, 1.05, 0.65); belly.position.set(0, 0.56, 0.34);
    const head = mkMesh(new THREE.SphereGeometry(0.45, 20, 18), bodyMat);
    head.position.y = 1.26;
    const muzzle = mkMesh(new THREE.SphereGeometry(0.17, 12, 10), stdMat(0xfff8e7));
    muzzle.scale.set(1.15, 0.82, 0.72); muzzle.position.set(0, 1.18, 0.38);
    const nose = mkMesh(new THREE.SphereGeometry(0.055, 8, 8), stdMat(0x3e2723));
    nose.position.set(0, 1.22, 0.5);

    const isBunny = idx % 2 === 1;
    [-1, 1].forEach(sd => {
      const ear = mkMesh(isBunny ? new THREE.CapsuleGeometry(0.11, 0.44, 6, 10) : new THREE.SphereGeometry(0.17, 12, 12), bodyMat);
      ear.position.set(sd * 0.26, isBunny ? 1.88 : 1.66, 0);
      if (isBunny) ear.rotation.z = -sd * 0.16;
      const pawArm = mkMesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 8), bodyMat);
      pawArm.position.set(sd * 0.48, 0.72, 0.12); pawArm.rotation.z = sd * 0.65;
      const pawLeg = mkMesh(new THREE.SphereGeometry(0.16, 10, 10), bodyMat);
      pawLeg.scale.set(0.9, 0.75, 1.2); pawLeg.position.set(sd * 0.25, 0.14, 0.22);
      const eye = makeEye(0.065, 0.68);
      eye.position.set(sd * 0.16, 1.34, 0.41);
      const cheek = mkMesh(new THREE.SphereGeometry(0.07, 8, 8), stdMat(0xff8a80, { transparent: true, opacity: 0.48 }));
      cheek.position.set(sd * 0.24, 1.2, 0.39);
      g.add(ear, pawArm, pawLeg, eye, cheek);
    });
    g.add(body, belly, head, muzzle, nose);
  }

  return g;
}


/* ==================== ĐẠO CỤ TUYỆT KỸ 3D (KHÚC GỖ THẾ THÂN, CỔNG DỊCH CHUYỂN) ==================== */
export function makeSubstituteLog3D() {
  const g = new THREE.Group();
  const barkMat = stdMat(0x6d4528, { roughness: 0.88 });
  const coreMat = stdMat(0xe6c896, { roughness: 0.72 });
  const ropeMat = stdMat(0xd9b86c, { roughness: 0.8 });

  const log = mkMesh(new THREE.CylinderGeometry(0.32, 0.35, 1.05, 14), barkMat);
  log.position.y = 0.52;
  log.rotation.z = 0.16;
  const topCap = mkMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 14), coreMat);
  topCap.position.set(-0.08, 1.03, 0);
  topCap.rotation.z = 0.16;
  const ring = mkMesh(new THREE.TorusGeometry(0.35, 0.035, 6, 16), ropeMat);
  ring.rotation.x = Math.PI / 2; ring.rotation.y = 0.16; ring.position.y = 0.54;

  // Nhành lá nhỏ mọc trên khúc gỗ chuẩn Ninja Thế Thân
  const leaf = mkMesh(new THREE.SphereGeometry(0.16, 8, 8), stdMat(0x4caf50, { roughness: 0.6 }));
  leaf.scale.set(1.5, 0.35, 0.75);
  leaf.position.set(0.36, 0.72, 0);
  leaf.rotation.z = 0.55;

  g.add(log, topCap, ring, leaf);
  return g;
}

export function makeMagicPortal3D(colorHex = 0x00e5ff, radius = 1.25) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
  const outer = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.08, 10, 32), mat);
  outer.rotation.x = Math.PI / 2;
  const inner = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.68, 0.045, 8, 24), mat);
  inner.rotation.x = Math.PI / 2;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.95, 28),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  g.add(outer, inner, disc);
  g.position.y = 0.08;
  return g;
}


/* ==================== V9: HIỆU ỨNG SÓNG NƯỚC AO & ĐÈN SPOTLIGHT SÂN KHẤU ==================== */
export function makeWaterRipple3D(radius = 0.42) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.14;
  return m;
}

export function makeSpotlightCone3D() {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 3.1, 13.5, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe999,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  cone.position.y = 6.75;
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(3.0, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.05;
  g.add(cone, pool);
  g.userData = { cone, pool };
  return g;
}
