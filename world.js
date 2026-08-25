/* One persistent walk. Four films. Photographic plates. Folders fly forward. */
(function (global) {
  "use strict";
  var SHOTS = [
    { t: 0.00, pos: [2.45, 1.68, 6.85], look: [0.72, 1.12, 2.15], fov: 34, fog: 0.012, fogHex: 0x1a0c06, keyHex: 0xff8a3a, fillHex: 0x4a2010, ambHex: 0x2a140c, exp: 1.12 },
    { t: 0.16, pos: [2.05, 1.52, 5.25], look: [0.95, 1.08, 2.08], fov: 33, fog: 0.011, fogHex: 0x160a05, keyHex: 0xff7020, fillHex: 0x3a180c, ambHex: 0x241008, exp: 1.18 },
    { t: 0.36, pos: [0.16, 1.64, -13.0], look: [0.04, 1.36, -20.6], fov: 35, fog: 0.014, fogHex: 0x10161a, keyHex: 0xc8d4d0, fillHex: 0x5a6e68, ambHex: 0x1c2424, exp: 1.05 },
    { t: 0.48, pos: [0.06, 1.62, -17.4], look: [0.02, 1.38, -22.5], fov: 34, fog: 0.013, fogHex: 0x12181c, keyHex: 0xd4e0dc, fillHex: 0x4a6a62, ambHex: 0x182022, exp: 1.08 },
    { t: 0.68, pos: [0.1, 1.76, -43.0], look: [0.05, 1.42, -50.4], fov: 40, fog: 0.011, fogHex: 0x050810, keyHex: 0x6ad8a8, fillHex: 0x1a3060, ambHex: 0x081018, exp: 0.92 },
    { t: 0.76, pos: [0.04, 1.7, -46.6], look: [0.04, 1.4, -51.5], fov: 38, fog: 0.010, fogHex: 0x04070e, keyHex: 0x48c890, fillHex: 0x243868, ambHex: 0x060c14, exp: 0.95 },
    { t: 0.90, pos: [0.06, 1.66, -70.0], look: [0.02, 1.38, -76.3], fov: 36, fog: 0.009, fogHex: 0xd8dee8, keyHex: 0xf4f7fb, fillHex: 0x0176d3, ambHex: 0xc8d0dc, exp: 1.22 },
    { t: 1.00, pos: [0.0, 1.62, -72.6], look: [0.0, 1.32, -79.1], fov: 35, fog: 0.008, fogHex: 0xd4dbe6, keyHex: 0xffffff, fillHex: 0x2b6cb0, ambHex: 0xb8c4d4, exp: 1.24 }
  ];
  var state = {
    renderer: null, scene: null, camera: null, fog: null, key: null, fill: null, hemi: null, amb: null,
    raf: 0, disposed: false, hidden: false, targetT: 0, smoothT: 0, last: 0,
    dust: null, motes: null, embers: null, capture: false,
    pointer: { x: 0, y: 0, ok: false }, mats: [], geos: [], texs: [],
    hits: [], plates: [], ray: null, env: null, onOpen: null, onHover: null, hoverId: "",
    flyId: "", flyT: 0, flyTarget: 0, flyChapter: "", activeChapter: "mech", pending: 0, onAllTex: null,
    hand: null, worldRoot: null, boxG: null, stones: [],
    tmpA: null, tmpB: null, tmpC: null, tmpV1: null, tmpV2: null
  };
  var HAND = [
    { t: 0.00, pos: [1.28, 1.00, 2.32], rot: [-0.78, 0.52, 0.16], s: 0.98 },
    { t: 0.14, pos: [1.18, 1.00, 2.18], rot: [-0.7, 0.68, 0.1], s: 1.02 },
    { t: 0.32, pos: [1.12, 1.16, -19.15], rot: [-0.86, 0.58, 0.14], s: 1.06 },
    { t: 0.44, pos: [1.02, 1.14, -19.55], rot: [-0.8, 0.5, 0.1], s: 1.04 },
    { t: 0.58, pos: [1.06, 1.2, -48.55], rot: [-0.76, 0.46, 0.08], s: 1.02 },
    { t: 0.68, pos: [0.98, 1.18, -49.05], rot: [-0.7, 0.4, 0.04], s: 1.02 },
    { t: 0.80, pos: [1.05, 1.12, -74.55], rot: [-0.62, 0.28, -0.08], s: 0.95 },
    { t: 0.88, pos: [0.92, 1.2, -75.15], rot: [-0.48, 0.16, 0.04], s: 1.12 },
    { t: 0.95, pos: [0.78, 1.02, -75.35], rot: [-0.12, 1.08, -0.42], s: 1.16 },
    { t: 1.00, pos: [0.74, 0.98, -75.55], rot: [-0.06, 1.18, -0.48], s: 1.18 }
  ];
  function sampleKeys(keys, t) {
    t = clamp01(t);
    var i = 0;
    while (i < keys.length - 1 && t > keys[i + 1].t) i += 1;
    var a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    var u = clamp01((t - a.t) / Math.max(0.0001, b.t - a.t));
    u = u * u * (3 - 2 * u);
    return { a: a, b: b, u: u };
  }
  function chapterFromT(t) {
    if (t < 0.26) return "mech";
    if (t < 0.50) return "tcs";
    if (t < 0.72) return "ds";
    if (t < 0.84) return "oag-admin";
    if (t < 0.93) return "oag-dev";
    return "now";
  }
  function mercury(opts) {
    opts = opts || {};
    return phys({
      color: opts.color != null ? opts.color : 0xe4c04a,
      metalness: opts.metalness != null ? opts.metalness : 0.72,
      roughness: opts.roughness != null ? opts.roughness : 0.28,
      clearcoat: 1, clearcoatRoughness: 0.08,
      iridescence: 0.35, iridescenceIOR: 1.22, iridescenceThicknessRange: [100, 420],
      envMapIntensity: 1.25
    });
  }
  function mercuryGlass(opts) {
    opts = opts || {};
    return phys({
      color: opts.color != null ? opts.color : 0xf2d56a,
      metalness: 0.42, roughness: 0.08, transmission: 0.28, thickness: 0.32, ior: 1.55,
      transparent: true, clearcoat: 1, clearcoatRoughness: 0.05,
      iridescence: 0.45, iridescenceIOR: 1.28, iridescenceThicknessRange: [80, 360],
      envMapIntensity: 1.45, attenuationColor: 0xe8d080, attenuationDistance: 1.8
    });
  }
  function markStone(obj, chapter) {
    obj.userData.pick = "stone:" + chapter;
    obj.userData.chapter = chapter;
    state.hits.push(obj);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function damp(cur, tgt, lambda, dt) { return lerp(cur, tgt, 1 - Math.exp(-lambda * dt)); }
  function sampleShots(t) {
    t = clamp01(t);
    var i = 0;
    while (i < SHOTS.length - 1 && t > SHOTS[i + 1].t) i += 1;
    var a = SHOTS[i], b = SHOTS[Math.min(i + 1, SHOTS.length - 1)];
    var u = clamp01((t - a.t) / Math.max(0.0001, b.t - a.t));
    u = u * u * (3 - 2 * u);
    return {
      pos: [lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u)],
      look: [lerp(a.look[0], b.look[0], u), lerp(a.look[1], b.look[1], u), lerp(a.look[2], b.look[2], u)],
      fov: lerp(a.fov, b.fov, u), fog: lerp(a.fog, b.fog, u), exp: lerp(a.exp, b.exp, u),
      fogHex: a.fogHex, fogHexB: b.fogHex, keyHex: a.keyHex, keyHexB: b.keyHex,
      fillHex: a.fillHex, fillHexB: b.fillHex, ambHex: a.ambHex, ambHexB: b.ambHex, u: u
    };
  }
  function track(geo, mat) {
    if (geo && state.geos.indexOf(geo) < 0) state.geos.push(geo);
    if (mat && state.mats.indexOf(mat) < 0) state.mats.push(mat);
  }
  function mesh(geo, mat, x, y, z, sx, sy, sz) {
    track(geo, mat);
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (sx) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
    return m;
  }
  function phys(opts) {
    var m = new THREE.MeshPhysicalMaterial(opts);
    if (state.env) m.envMap = state.env;
    state.mats.push(m);
    return m;
  }
  function glass(opts) {
    opts = opts || {};
    return phys({
      color: opts.color != null ? opts.color : 0xd8e4ee, metalness: 0.12, roughness: 0.06,
      transmission: 0.88, thickness: 0.5, ior: 1.48, transparent: true, envMapIntensity: 1.3,
      clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.3, iridescenceIOR: 1.3,
      iridescenceThicknessRange: [80, 380], attenuationColor: 0xcfe0ea, attenuationDistance: 2.4
    });
  }
  function mark(obj, id) { obj.userData.workId = obj.userData.pick = id; state.hits.push(obj); }
  function still(file) {
    var c = document.createElement("canvas"); c.width = 32; c.height = 20;
    var ctx = c.getContext("2d"); ctx.fillStyle = "#14100c"; ctx.fillRect(0, 0, 32, 20);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; state.texs.push(t);
    state.pending = (state.pending || 0) + 1;
    var img = new Image();
    img.onload = function () { t.image = img; t.needsUpdate = true; state.pending -= 1; if (state.pending <= 0 && state.onAllTex) state.onAllTex(); };
    img.onerror = function () { state.pending -= 1; if (state.pending <= 0 && state.onAllTex) state.onAllTex(); };
    img.src = "stills/" + file;
    return t;
  }
  function wrapTab(text, maxChars) {
    var raw = String(text || "").replace(/\s+/g, " ").trim();
    if (raw.length <= maxChars) return [raw];
    var parts = raw.split(" ");
    var lines = [], cur = "";
    parts.forEach(function (w) {
      var next = cur ? cur + " " + w : w;
      if (next.length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = next;
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 2);
  }
  function tabInk(text, w, h, workId) {
    var c = document.createElement("canvas"), pr = 2;
    c.width = Math.floor(w * 96 * pr); c.height = Math.floor(h * 96 * pr);
    var ctx = c.getContext("2d"); ctx.scale(pr, pr);
    var W = w * 96, H = h * 96;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(244,248,252,0.82)";
    var r = Math.min(10, H * 0.35);
    ctx.beginPath();
    ctx.moveTo(r, 0); ctx.lineTo(W - r, 0); ctx.quadraticCurveTo(W, 0, W, r);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#142033";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var lines = wrapTab(text, w > 0.9 ? 22 : 15);
    var size = lines.length > 1 ? 11 : 12.5;
    var i, tw, font = "Geist, ui-sans-serif, system-ui, sans-serif";
    for (i = 0; i < 8; i++) {
      ctx.font = "600 " + size + "px " + font;
      tw = 0;
      lines.forEach(function (ln) { tw = Math.max(tw, ctx.measureText(ln).width); });
      if (tw <= W - 16 || size <= 9) break;
      size -= 0.55;
    }
    lines.forEach(function (ln, idx) {
      ctx.fillText(ln, W / 2, H / 2 - (lines.length - 1) * (size * 0.58) + idx * (size * 1.16));
    });
    var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.encoding = THREE.sRGBEncoding; state.texs.push(tex);
    var m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }); state.mats.push(m);
    var g = new THREE.PlaneGeometry(w, h); track(g, m);
    var plane = new THREE.Mesh(g, m); if (workId) mark(plane, workId); return plane;
  }
  function folder(boxG, id, text, w, h, slot, chapter) {
    var g = new THREE.Group();
    var kraft = phys({ color: 0xb8894c, roughness: 0.72, metalness: 0.04, clearcoat: 0.08, clearcoatRoughness: 0.5, envMapIntensity: 0.16 });
    var lining = phys({ color: 0xe8d6ae, roughness: 0.8, metalness: 0, envMapIntensity: 0.08 });
    var back = mesh(boxG, kraft, 0, 0, 0, w, h, 0.034); mark(back, id);
    var pocket = mesh(boxG, lining, 0, -h * 0.08, 0.024, w * 0.94, h * 0.72, 0.012); mark(pocket, id);
    var flap = mesh(boxG, kraft, 0.01, -0.04, 0.052, w * 0.98, h * 0.76, 0.02); mark(flap, id);
    flap.rotation.x = -0.26;
    var lines = wrapTab(text, 16);
    var longest = lines.reduce(function (n, ln) { return Math.max(n, ln.length); }, 0);
    var tabW = Math.min(w * 0.82, Math.max(0.64, longest * 0.05 + 0.36));
    var tabH = lines.length > 1 ? 0.2 : 0.155;
    var slots = [-0.36, -0.12, 0.12, 0.36];
    var tabX = slots[(slot || 0) % 4] * (w * 0.5);
    var tabY = h * 0.5 + tabH * 0.42;
    var tab = mesh(boxG, glass({ color: 0xf4f8fc }), tabX, tabY, 0.03, tabW, tabH, 0.016); mark(tab, id);
    var ink = tabInk(text, tabW, tabH, id); ink.position.set(tabX, tabY, 0.044);
    g.add(back); g.add(pocket); g.add(flap); g.add(tab); g.add(ink);
    g.userData.workId = id || "";
    g.userData.chapter = chapter || "";
    g.userData.kind = "folder";
    g.userData.flap = flap;
    g.userData.kraft = [kraft, lining];
    g.userData.restFlapX = -0.26;
    state.plates.push(g);
    return g;
  }
  function stackFolders(root, boxG, items, ox, oy, oz, yaw, thin) {
    var i, it, s, f, zStep, xFan;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      s = (thin ? 0.6 : 1) * (1 - i * (thin ? 0.03 : 0.024));
      f = folder(boxG, it[0], it[1], (thin ? 1.1 : 1.52) * s, (thin ? 0.76 : 1.02) * s, i);
      zStep = i * (thin ? 0.36 : 0.46);
      xFan = (i % 2 ? -0.04 : 0.05) * i;
      f.position.set(ox + i * (thin ? 0.04 : 0.055) + xFan, oy + i * 0.032, oz - zStep);
      f.rotation.set(thin ? -0.44 : -0.5, (yaw || 0.58) + i * 0.014, 0.02);
      f.userData.restPos = f.position.clone();
      f.userData.restRot = f.rotation.clone();
      f.userData.baseY = f.position.y;
      root.add(f);
    }
  }
  function plate(file, w, h, x, y, z, rx, ry, workId) {
    var g = new THREE.Group();
    var geo = new THREE.PlaneGeometry(w, h); state.geos.push(geo);
    var mat = phys({ map: still(file), color: 0xffffff, roughness: 0.32, metalness: 0.08, envMapIntensity: 0.42, clearcoat: 0.28, clearcoatRoughness: 0.28 });
    var p = new THREE.Mesh(geo, mat); if (workId) mark(p, workId);
    g.add(p); g.position.set(x, y, z); g.rotation.set(rx || 0, ry || 0, 0);
    g.userData.baseY = y; g.userData.workId = workId || ""; g.userData.kind = "plate";
    state.plates.push(g); return g;
  }
  function makeBox() { var g = new THREE.BoxGeometry(1, 1, 1); state.geos.push(g); return g; }
  function makeEnvCube() {
    function face(a, b) {
      var c = document.createElement("canvas"); c.width = c.height = 256; var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); return c;
    }
    var tex = new THREE.CubeTexture([face("#3a2a22", "#0c0806"), face("#243038", "#0a1014"), face("#d8dee8", "#8a96a8"), face("#080604", "#040302"), face("#2a2018", "#100c0a"), face("#0a1018", "#04060c")]);
    tex.needsUpdate = true; tex.encoding = THREE.sRGBEncoding; state.texs.push(tex); return tex;
  }
  function points(count, color, spread, y, z0) {
    var geo = new THREE.BufferGeometry(), arr = new Float32Array(count * 3), i;
    for (i = 0; i < count; i++) { arr[i * 3] = (Math.random() - 0.5) * spread[0]; arr[i * 3 + 1] = y + Math.random() * spread[1]; arr[i * 3 + 2] = z0 + (Math.random() - 0.5) * spread[2]; }
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3)); state.geos.push(geo);
    var m = new THREE.PointsMaterial({ color: color, size: 0.03, transparent: true, opacity: 0.42, depthWrite: false }); state.mats.push(m);
    return new THREE.Points(geo, m);
  }
  function sharedGeos() {
    var g = {
      box: state.boxG,
      sph: new THREE.SphereGeometry(0.5, 22, 16),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20),
      flare: new THREE.CylinderGeometry(0.72, 0.48, 1, 22),
      torus: new THREE.TorusGeometry(0.5, 0.045, 10, 28),
      oct: new THREE.OctahedronGeometry(0.5, 2)
    };
    Object.keys(g).forEach(function (k) { if (g[k]) state.geos.push(g[k]); });
    return g;
  }
  function addStone(parent, geo, mats, hex, chapter, x, y, z, scale) {
    var wrap = new THREE.Group();
    wrap.position.set(x, y, z);
    var cup = mesh(geo.cyl, mats.dark, 0, -0.015 * scale, 0, scale * 1.15, scale * 0.42, scale * 1.15);
    var bezel = mesh(geo.torus, mats.plate, 0, 0.02 * scale, 0, scale * 1.05, scale * 1.05, scale * 1.05);
    bezel.rotation.x = Math.PI / 2;
    var gemMat = phys({
      color: hex, emissive: hex, emissiveIntensity: 0.85,
      metalness: 0.08, roughness: 0.05, transmission: 0.7, thickness: 0.5, ior: 2.25,
      transparent: true, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.85
    });
    var gem = mesh(geo.oct, gemMat, 0, 0.055 * scale, 0, scale, scale, scale);
    markStone(gem, chapter); markStone(cup, chapter); markStone(bezel, chapter);
    var glow = new THREE.PointLight(hex, 0.62 * scale, 3.2, 2);
    glow.position.set(0, 0.14 * scale, 0.06 * scale);
    wrap.add(cup); wrap.add(bezel); wrap.add(gem); wrap.add(glow);
    wrap.userData.chapter = chapter;
    parent.add(wrap);
    state.stones.push({ chapter: chapter, wrap: wrap, gem: gem, mat: gemMat, light: glow, hex: hex });
    return wrap;
  }
  function finger(parent, geo, mats, opts) {
    var g = new THREE.Group();
    g.position.set(opts.x, opts.y, opts.z);
    g.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0);
    var i, L, R, z = 0, plate, cap;
    for (i = 0; i < opts.segs; i++) {
      L = opts.len * (1 - i * 0.13);
      R = opts.rad * (1 - i * 0.15);
      plate = mesh(geo.box, mats.plate, 0, 0, z + L * 0.5, R * 2.05, R * 1.12, L);
      cap = mesh(geo.box, mats.glass, 0, R * 0.46, z + L * 0.48, R * 1.72, R * 0.2, L * 0.86);
      g.add(plate); g.add(cap);
      if (i < opts.segs - 1) {
        g.add(mesh(geo.cyl, mats.dark, 0, 0, z + L * 0.94, R * 0.95, R * 0.22, R * 0.95));
      }
      z += L * 0.9;
    }
    if (opts.tip) g.add(mesh(geo.sph, mats.plate, 0, 0, z + opts.rad * 0.15, opts.rad * 0.85, opts.rad * 0.55, opts.rad * 1.05));
    parent.add(g);
    return g;
  }
  function buildGauntlet(boxG) {
    var geo = sharedGeos();
    geo.box = boxG;
    var mats = {
      plate: mercury({ color: 0xffd24c }),
      warm: mercury({ color: 0xc8962a, roughness: 0.32, metalness: 0.7 }),
      dark: mercury({ color: 0x5a3a10, roughness: 0.45, metalness: 0.62 }),
      glass: mercuryGlass()
    };
    var G = new THREE.Group();
    G.name = "hand";
    var cuff = new THREE.Group();
    cuff.position.set(0.02, -0.02, -0.72);
    var sleeve = mesh(geo.flare, mats.warm, 0, 0, 0, 1.55, 1.62, 1.55);
    sleeve.rotation.x = Math.PI / 2;
    cuff.add(sleeve);
    var rim = mesh(geo.flare, mats.plate, 0, 0, -0.78, 1.95, 0.28, 1.95);
    rim.rotation.x = Math.PI / 2;
    cuff.add(rim);
    var lip = mesh(geo.torus, mats.dark, 0, 0, -0.92, 1.55, 1.55, 1.55);
    cuff.add(lip);
    var i, a, ridge, band, tri, tx, ty;
    for (i = 0; i < 9; i++) {
      a = (i / 9) * Math.PI * 2;
      ridge = mesh(geo.box, mats.dark, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.02, 0.055, 0.11, 1.28);
      cuff.add(ridge);
    }
    for (i = 0; i < 3; i++) {
      band = mesh(geo.torus, mats.glass, 0, 0, -0.18 + i * 0.32, 1.28 - i * 0.06, 1.28 - i * 0.06, 1.28 - i * 0.06);
      cuff.add(band);
    }
    for (i = 0; i < 6; i++) {
      a = (i / 6) * Math.PI * 2 + 0.2;
      tx = Math.cos(a) * 0.78; ty = Math.sin(a) * 0.78;
      tri = mesh(geo.box, mats.plate, tx, ty, -0.72, 0.16, 0.045, 0.22);
      cuff.add(tri);
    }
    G.add(cuff);
    var wrist = new THREE.Group();
    wrist.position.set(0.01, -0.01, 0.12);
    wrist.add(mesh(geo.cyl, mats.plate, 0, 0, 0, 1.18, 0.38, 1.18));
    var wrot = mesh(geo.cyl, mats.plate, 0, 0, 0, 1.18, 0.38, 1.18);
    wrot.rotation.z = Math.PI / 2;
    wrist.add(wrot);
    wrist.add(mesh(geo.torus, mats.glass, 0, 0, 0.12, 1.05, 1.05, 1.05));
    addStone(wrist, geo, mats, 0x2ecc71, "now", 0.0, -0.42, 0.04, 0.2);
    G.add(wrist);
    var hand = new THREE.Group();
    hand.position.set(0.05, 0.1, 0.62);
    hand.add(mesh(geo.sph, mats.plate, 0, 0, 0, 1.42, 0.58, 1.62));
    hand.add(mesh(geo.sph, mats.glass, 0.02, 0.12, 0.02, 1.18, 0.28, 1.32));
    var ringA = mesh(geo.torus, mats.dark, 0, 0.16, 0.02, 0.72, 0.72, 0.72);
    ringA.rotation.x = Math.PI / 2;
    hand.add(ringA);
    var ring2 = mesh(geo.torus, mats.warm, 0, 0.155, 0.02, 0.48, 0.48, 0.48);
    ring2.rotation.x = Math.PI / 2;
    hand.add(ring2);
    var sc, k;
    for (k = 0; k < 4; k++) {
      sc = mesh(geo.box, mats.plate, -0.28 + k * 0.2, 0.08, 0.48, 0.2, 0.08, 0.42);
      sc.rotation.x = -0.18;
      hand.add(sc);
    }
    addStone(hand, geo, mats, 0xf4d03f, "oag-dev", 0.0, 0.24, 0.02, 0.28);
    G.add(hand);
    finger(G, geo, mats, { x: 0.58, y: -0.02, z: 0.42, rx: 0.55, ry: 0.72, rz: 0.35, segs: 3, len: 0.42, rad: 0.13, tip: true });
    addStone(G, geo, mats, 0xff8a2a, "mech", 0.52, 0.1, 0.55, 0.16);
    finger(G, geo, mats, { x: 0.3, y: 0.14, z: 1.28, rx: -0.42, ry: 0.04, rz: 0.06, segs: 3, len: 0.5, rad: 0.125, tip: true });
    addStone(G, geo, mats, 0xe74c3c, "tcs", 0.3, 0.26, 1.22, 0.155);
    finger(G, geo, mats, { x: 0.04, y: 0.16, z: 1.34, rx: -0.48, ry: 0, rz: 0, segs: 3, len: 0.54, rad: 0.13, tip: true });
    addStone(G, geo, mats, 0x3498db, "ds", 0.04, 0.28, 1.28, 0.155);
    finger(G, geo, mats, { x: -0.22, y: 0.13, z: 1.26, rx: -0.44, ry: -0.04, rz: -0.05, segs: 3, len: 0.48, rad: 0.115, tip: true });
    finger(G, geo, mats, { x: -0.44, y: 0.08, z: 1.12, rx: -0.4, ry: -0.1, rz: -0.12, segs: 3, len: 0.4, rad: 0.1, tip: true });
    addStone(G, geo, mats, 0x9b59b6, "oag-admin", -0.44, 0.2, 1.08, 0.145);
    G.add(mesh(geo.sph, mats.dark, 0.04, -0.12, 0.58, 1.15, 0.32, 1.28));
    return G;
  }
  function seedFolders(root, boxG) {
    stackFolders(root, boxG, [["s2", "S2 glass"], ["bagasse", "AA6063"]], "mech", true);
    stackFolders(root, boxG, [["cghb", "Sales Cloud"], ["trucare", "TruCare"], ["ccms", "CCMS"], ["icms", "ICMS"], ["l2", "L2 production"]], "tcs", true);
    stackFolders(root, boxG, [["gra", "GRA"], ["ta", "TA"], ["iui", "IUI MS"], ["python", "Python / SQL"], ["php", "PHP EV database"]], "ds", true);
    stackFolders(root, boxG, [
      ["matter-transfer", "Matter transfer"],
      ["matter", "Matter Management"],
      ["formstack-restore", "Formstack restore"],
      ["sharing", "Sharing"],
      ["premerger", "Pre-Merger Notice Portal"],
      ["address-history", "Address History"]
    ], "oag-admin", false);
    stackFolders(root, boxG, [["atg", "ATG Kanban"], ["apex", "Apex / LWC / Trigger"], ["agentforce", "Agentforce"]], "oag-dev", true);
    stackFolders(root, boxG, [["resume-sf", "Salesforce resume"], ["resume-full", "Full resume"], ["trailblazer", "Trailblazer"], ["contact", "Contact"]], "now", true);
  }

  function stoneOf(chapter) {
    var i; for (i = 0; i < state.stones.length; i++) if (state.stones[i].chapter === chapter) return state.stones[i];
    return null;
  }
  function homeFolders() {
    if (!state.tmpV1) state.tmpV1 = new THREE.Vector3();
    if (!state.tmpV2) state.tmpV2 = new THREE.Vector3();
    var i, g, st, dest, fan, open;
    for (i = 0; i < state.plates.length; i++) {
      g = state.plates[i];
      if (g.userData.kind !== "folder") continue;
      st = stoneOf(g.userData.chapter);
      if (!st || !g.parent) continue;
      st.wrap.getWorldPosition(state.tmpV1);
      fan = g.userData.fan || 0;
      open = (g.userData.chapter === state.activeChapter || g.userData.chapter === state.flyChapter) ? 1 : 0;
      dest = state.tmpV2.copy(state.tmpV1);
      dest.x += (fan % 2 ? -1 : 1) * fan * (0.05 + open * 0.12);
      dest.y += 0.06 + open * (0.22 + fan * 0.05);
      dest.z += 0.04 + open * (0.18 + fan * 0.1);
      g.parent.worldToLocal(dest);
      if (!g.userData.restPos) g.userData.restPos = new THREE.Vector3();
      if (!g.userData.restRot) g.userData.restRot = new THREE.Euler(-0.52, 0.55, 0.02);
      g.userData.restPos.copy(dest);
      g.userData.restRot.set(-0.5 + open * 0.12, 0.52, 0.02);
      g.userData.restScale = 0.16 + open * 0.84;
    }
  }
  function buildMech(root, boxG) {
    root.add(mesh(boxG, phys({ color: 0x100a08, roughness: 0.95 }), 0, -0.04, 1.2, 20, 0.08, 18));
    root.add(mesh(boxG, phys({ color: 0x0c0806, roughness: 0.92 }), 0, 2.4, -3.9, 22, 5.4, 0.16));
    root.add(plate("mech-furnace.png", 5.6, 3.5, -1.05, 1.86, -2.95, 0.03, 0.18));
    root.add(plate("mech-turbine.png", 2.85, 3.25, 2.35, 1.68, -1.15, 0.04, -0.42));
    root.add(plate("mech-gears.png", 2.55, 1.75, 0.25, 0.88, -0.05, -0.1, 0.14));
    root.add(plate("mech-lathe.png", 2.95, 1.25, 1.85, 0.48, 1.05, -0.2, -0.1));
    root.add(plate("mech-weld.png", 2.05, 1.45, -2.95, 2.05, -0.15, 0.06, 0.48));
    root.add(plate("mech-navy.png", 1.75, 2.15, 3.35, 2.15, -0.55, 0.02, -0.52));
    root.add(plate("mech-s2.png", 1.85, 1.22, -2.75, 1.15, 0.35, 0.04, 0.58, "s2"));
    root.add(plate("mech-aa6063.png", 1.65, 1.85, 3.05, 1.35, 0.25, 0.02, -0.42, "bagasse"));
    root.add(plate("mech-sparks.png", 1.55, 1.05, -0.85, 0.55, 1.15, -0.16, 0.22));
    root.add(plate("mech-plant.png", 2.35, 1.55, -0.35, 1.05, 2.15, -0.12, 0.12));
    stackFolders(root, boxG, [["s2", "S2 glass"], ["bagasse", "AA6063"]], 2.05, 0.42, 1.15, 0.62, true);
    var heat = new THREE.PointLight(0xff6a1a, 1.55, 16, 2); heat.position.set(-0.6, 1.4, -1.6); root.add(heat);
    state.embers = points(90, 0xff7a28, [8, 2.4, 8], 0.3, 0.4); root.add(state.embers);
  }
  function buildTcs(root, boxG) {
    root.add(mesh(boxG, phys({ color: 0x141a1c, roughness: 0.7 }), 0, -0.04, -21, 18, 0.08, 22));
    root.add(plate("tcs-cghb.png", 4.6, 2.95, -1.45, 1.76, -23.0, 0.02, 0.22, "cghb"));
    root.add(plate("tcs-pipeline.png", 3.25, 2.25, 1.95, 1.92, -21.05, 0.03, -0.28));
    root.add(plate("tcs-tickets.png", 3.45, 1.35, 0.25, 0.68, -19.65, -0.18, 0.08));
    root.add(plate("tcs-trucare.png", 2.35, 1.85, -2.45, 1.12, -19.55, 0.05, 0.52, "trucare"));
    root.add(plate("tcs-ccms.png", 1.75, 1.45, 2.55, 0.74, -18.85, -0.1, -0.18, "ccms"));
    root.add(plate("tcs-icms.png", 1.55, 1.25, 0.85, 2.55, -20.15, 0.04, -0.12, "icms"));
    stackFolders(root, boxG, [["cghb", "Sales Cloud"], ["trucare", "TruCare"], ["ccms", "CCMS"], ["icms", "ICMS"], ["l2", "L2 production"]], 1.85, 0.42, -18.55, 0.58, true);
    var cool = new THREE.PointLight(0xc8d4d0, 0.85, 18, 2); cool.position.set(0.2, 2.8, -20.4); root.add(cool);
  }
  function buildDs(root, boxG) {
    root.add(mesh(boxG, phys({ color: 0x06080e, roughness: 0.55 }), 0, -0.04, -50, 24, 0.08, 22));
    root.add(plate("ds-warehouse.png", 9.2, 3.4, 0.1, 2.55, -55.2, 0, 0));
    root.add(plate("ds-dash.png", 5.5, 2.95, 0.25, 1.78, -51.1, 0.02, 0.08));
    root.add(plate("ds-nlp.png", 2.35, 2.55, -2.55, 1.42, -48.35, 0.04, 0.4, "gra"));
    root.add(plate("ds-ta.png", 2.2, 1.65, 2.55, 2.15, -48.95, 0.03, -0.34, "ta"));
    root.add(plate("ds-pipeline.png", 2.75, 1.05, 1.15, 0.68, -47.55, -0.18, -0.08, "python"));
    root.add(plate("ds-evdb.png", 1.7, 1.15, -1.25, 0.82, -46.35, -0.12, 0.16, "iui"));
    stackFolders(root, boxG, [["gra", "GRA"], ["ta", "TA"], ["iui", "IUI MS"], ["python", "Python / SQL"], ["php", "PHP EV database"]], 1.95, 0.4, -46.05, 0.6, true);
    var phosphor = new THREE.PointLight(0x3dff9a, 0.55, 16, 2); phosphor.position.set(0.3, 2.1, -49.4); root.add(phosphor);
    state.motes = points(140, 0x6ad8a8, [14, 3.6, 12], 0.5, -50); root.add(state.motes);
  }
  function buildOag(root, boxG) {
    root.add(mesh(boxG, phys({ color: 0xd8dee8, roughness: 0.55 }), 0, -0.04, -76, 22, 0.08, 24));
    root.add(mesh(boxG, phys({ color: 0xe8eef6, roughness: 0.7 }), 0, 2.4, -84.4, 22, 5.2, 0.12));
    root.add(plate("oag-matter.png", 3.35, 2.45, -2.85, 1.88, -76.15, 0.02, 0.3, "matter"));
    root.add(plate("oag-flow.png", 2.15, 1.32, -1.35, 0.82, -74.25, -0.1, 0.14, "address-history"));
    root.add(plate("oag-portal.png", 1.62, 1.95, -3.35, 1.12, -73.45, 0.04, 0.5, "premerger"));
    root.add(plate("oag-formstack.png", 1.85, 1.15, -2.05, 2.68, -74.85, 0.06, 0.18, "formstack-restore"));
    root.add(plate("oag-transfer.png", 3.15, 2.35, 2.55, 1.95, -77.05, 0.02, -0.28, "matter-transfer"));
    root.add(plate("oag-kanban.png", 2.15, 1.28, 2.35, 1.55, -75.85, -0.08, -0.2, "atg"));
    root.add(plate("oag-agentforce.png", 1.85, 1.18, 0.15, 1.28, -81.55, 0.02, 0.04, "agentforce"));
    root.add(plate("oag-apex.png", 1.45, 1.05, 3.35, 2.35, -74.85, 0.03, -0.36, "apex"));
    stackFolders(root, boxG, [
      ["matter-transfer", "Matter transfer"],
      ["matter", "Matter Management"],
      ["atg", "ATG Kanban"],
      ["formstack-restore", "Formstack restore"],
      ["premerger", "Pre-Merger Notice Portal"],
      ["address-history", "Address History"],
      ["apex", "Apex / LWC / Trigger"],
      ["agentforce", "Agentforce"]
    ], 1.42, 0.74, -72.55, 0.58, false);
    var key = new THREE.PointLight(0xf4f7fb, 1.05, 22, 2); key.position.set(0, 3.4, -75); root.add(key);
    var rim = new THREE.PointLight(0x0176d3, 0.35, 14, 2); rim.position.set(3.2, 2.2, -74); root.add(rim);
    var pileLit = new THREE.PointLight(0xfff4e4, 0.7, 7, 2); pileLit.position.set(1.5, 1.7, -71.6); root.add(pileLit);
  }
  function setGlassTint(col) {
    if (!col) return;
    document.documentElement.style.setProperty("--glass-tint", "rgba(" + Math.round(col.r * 255) + "," + Math.round(col.g * 255) + "," + Math.round(col.b * 255) + ",0.34)");
    document.documentElement.style.setProperty("--glass", "rgba(" + Math.round(col.r * 255) + "," + Math.round(col.g * 255) + "," + Math.round(col.b * 255) + ",0.42)");
  }
  function applyCamera(t, dt, reduce) {
    var s = sampleShots(t);
    var par = (state.pointer.ok && !reduce && !state.flyId) ? 0.12 : 0;
    state.camera.position.set(s.pos[0] + state.pointer.x * par, s.pos[1] + state.pointer.y * par * 0.4, s.pos[2]);
    state.camera.lookAt(s.look[0], s.look[1], s.look[2]);
    state.camera.fov = s.fov; state.camera.updateProjectionMatrix();
    if (state.tmpA) {
      state.tmpA.setHex(s.fogHex); state.tmpB.setHex(s.fogHexB); state.tmpC.copy(state.tmpA).lerp(state.tmpB, s.u);
      if (state.fog) { state.fog.color.copy(state.tmpC); state.fog.density = s.fog; }
      if (state.scene && state.scene.background && state.scene.background.isColor) state.scene.background.copy(state.tmpC);
      setGlassTint(state.tmpC);
      if (state.key) { state.tmpA.setHex(s.keyHex); state.tmpB.setHex(s.keyHexB); state.key.color.copy(state.tmpA.lerp(state.tmpB, s.u)); }
      if (state.fill) { state.tmpA.setHex(s.fillHex); state.tmpB.setHex(s.fillHexB); state.fill.color.copy(state.tmpA.lerp(state.tmpB, s.u)); }
      if (state.amb) { state.tmpA.setHex(s.ambHex); state.tmpB.setHex(s.ambHexB); state.amb.color.copy(state.tmpA.lerp(state.tmpB, s.u)); }
    }
    if (state.renderer && s.exp) state.renderer.toneMappingExposure = s.exp;
    if (state.dust) state.dust.rotation.y += dt * 0.015;
    if (state.motes) state.motes.rotation.y -= dt * 0.01;
    if (state.embers) state.embers.rotation.y += dt * 0.02;
    if (state.hand) {
      var hs = sampleKeys(HAND, t), ha = hs.a, hb = hs.b, hu = hs.u;
      state.hand.position.set(lerp(ha.pos[0], hb.pos[0], hu), lerp(ha.pos[1], hb.pos[1], hu), lerp(ha.pos[2], hb.pos[2], hu));
      state.hand.rotation.set(lerp(ha.rot[0], hb.rot[0], hu), lerp(ha.rot[1], hb.rot[1], hu), lerp(ha.rot[2], hb.rot[2], hu));
      state.hand.scale.setScalar(lerp(ha.s, hb.s, hu));
    }
    if (!state.capture && !state.flyId && !state.flyChapter) state.activeChapter = chapterFromT(t);
    var hoverCh = (state.hoverId && state.hoverId.indexOf("stone:") === 0) ? state.hoverId.slice(6) : "";
    var si, st, onSt;
    for (si = 0; si < (state.stones || []).length; si++) {
      st = state.stones[si];
      onSt = st.chapter === state.activeChapter || st.chapter === hoverCh || st.chapter === state.flyChapter;
      if (st.mat) st.mat.emissiveIntensity = onSt ? 1.55 : 0.7;
      if (st.light) st.light.intensity = onSt ? 1.15 : 0.42;
      if (st.wrap) st.wrap.scale.setScalar(onSt ? 1.12 : 1);
    }
    homeFolders();
    if (!state.capture) {
      state.flyT = reduce ? 0 : damp(state.flyT, state.flyTarget, 6.4, dt);
      if (state.flyTarget === 0 && state.flyT < 0.01) state.flyId = "";
    }
    if (state.plates) {
      var i, g, on, child, lift, fly, amt, dest, shine, k;
      if (!state.tmpV1) state.tmpV1 = new THREE.Vector3();
      if (!state.tmpV2) state.tmpV2 = new THREE.Vector3();
      for (i = 0; i < state.plates.length; i++) {
        g = state.plates[i];
        on = !!(state.hoverId && g.userData.workId && g.userData.workId === state.hoverId && !state.flyId);
        fly = !!(state.flyId && g.userData.workId === state.flyId);
        var chFly = !!(!fly && state.flyChapter && g.userData.chapter === state.flyChapter);
        amt = fly ? state.flyT * state.flyT * (3 - 2 * state.flyT) : 0;
        if (g.userData.kind === "folder" && g.userData.restPos) {
          lift = on && !reduce ? 0.12 : 0;
          if (fly && amt > 0.001 && state.camera && g.parent) {
            state.camera.getWorldDirection(state.tmpV1);
            dest = state.tmpV2.copy(state.camera.position).addScaledVector(state.tmpV1, 2.55);
            dest.x += 0.7;
            dest.y -= 0.14;
            g.parent.worldToLocal(dest);
            g.position.lerpVectors(g.userData.restPos, dest, amt);
            g.rotation.set(
              lerp(g.userData.restRot.x, -0.1, amt),
              lerp(g.userData.restRot.y, 0.16, amt),
              lerp(g.userData.restRot.z, 0, amt)
            );
            g.scale.setScalar(1 + amt * 0.22);
          } else {
            g.position.copy(g.userData.restPos);
            g.position.y = g.userData.restPos.y + lift;
            g.rotation.copy(g.userData.restRot);
            if (on && !reduce) g.rotation.x -= 0.05;
            g.scale.setScalar(1);
          }
          if (g.userData.flap) g.userData.flap.rotation.x = lerp(g.userData.restFlapX || -0.26, -1.08, amt);
          shine = fly ? 0.65 + amt * 0.85 : (on ? 1 : 0);
          if (g.userData.kraft) {
            for (k = 0; k < g.userData.kraft.length; k++) {
              g.userData.kraft[k].envMapIntensity = 0.14 + shine * 0.95;
              g.userData.kraft[k].clearcoat = 0.08 + shine * 0.45;
            }
          }
          g.traverse(function (ch) { ch.renderOrder = fly ? 12 : 0; });
        } else {
          lift = on && !reduce ? 0.06 : 0;
          if (g.userData.baseY != null) g.position.y = g.userData.baseY + lift;
          child = g.children[0];
          if (child && child.material && child.material.envMapIntensity != null) {
            child.material.envMapIntensity = on ? 0.95 : 0.42;
            child.material.clearcoat = on ? 0.55 : 0.28;
          }
        }
      }
    }
  }
  function pick(clientX, clientY) {
    if (!state.ray || !state.camera) return null;
    state.ray.setFromCamera({ x: (clientX / window.innerWidth) * 2 - 1, y: -((clientY / window.innerHeight) * 2 - 1) }, state.camera);
    var rec = state.ray.intersectObjects(state.hits, false);
    return rec.length ? (rec[0].object.userData.workId || rec[0].object.userData.pick || null) : null;
  }
  function readScrollT() {
    return clamp01(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
  }
  function resize() {
    if (!state.renderer || !state.camera) return;
    var w = Math.max(2, window.innerWidth || 1440), h = Math.max(2, window.innerHeight || 900), dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.renderer.setPixelRatio(dpr); state.renderer.setSize(w, h, true);
    state.renderer.domElement.style.cssText = "position:fixed;inset:0;width:" + w + "px;height:" + h + "px;z-index:0;display:block";
    state.camera.aspect = w / Math.max(1, h); state.camera.updateProjectionMatrix();
    document.documentElement.setAttribute("data-gl", w + "x" + h + "@" + dpr);
  }
  function frame(now) {
    if (state.disposed) return;
    var dt = Math.min(0.033, (now - state.last) / 1000 || 0.016); state.last = now;
    if (!state.hidden && !state.capture) {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      state.targetT = readScrollT();
      state.smoothT = reduce ? state.targetT : damp(state.smoothT, state.targetT, 2.05, dt);
      applyCamera(state.smoothT, dt, reduce);
      state.renderer.render(state.scene, state.camera);
      state.raf = requestAnimationFrame(frame);
    }
    if (global.ScrollWorld) global.ScrollWorld.t = state.smoothT;
  }
  function seekAndDraw(t) {
    state.targetT = state.smoothT = clamp01(t);
    applyCamera(state.smoothT, 0.016, true);
    state.renderer.render(state.scene, state.camera);
    if (global.ScrollWorld) global.ScrollWorld.t = state.smoothT;
  }
  function dumpFrame() {
    try {
      var url = state.renderer.domElement.toDataURL("image/png");
      document.documentElement.setAttribute("data-frame-len", String(url.length));
      var img = document.getElementById("glshot") || document.createElement("img");
      img.id = "glshot"; img.alt = ""; img.src = url;
      img.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:1;object-fit:cover;pointer-events:none";
      document.body.insertBefore(img, document.body.firstChild);
      state.renderer.domElement.style.visibility = "hidden";
    } catch (err) { document.documentElement.setAttribute("data-frame-err", String(err && err.message || err)); }
  }
  function init(canvas) {
    if (!global.THREE) return false;
    var probe = null;
    try { var pc = document.createElement("canvas"); probe = pc.getContext("webgl") || pc.getContext("experimental-webgl"); } catch (e) { probe = null; }
    if (!probe) return false;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
    renderer.setClearColor(0x1a0c06, 1);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    var cube = makeEnvCube(), env = cube;
    try { var pmrem = new THREE.PMREMGenerator(renderer); var rt = pmrem.fromCubemap(cube); if (rt && rt.texture) env = rt.texture; pmrem.dispose(); } catch (err) { env = cube; }
    state.env = env;
    var scene = new THREE.Scene(); scene.environment = env; scene.background = new THREE.Color(0x1a0c06);
    var fog = new THREE.FogExp2(0x1a0c06, 0.016); scene.fog = fog;
    var camera = new THREE.PerspectiveCamera(38, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 180);
    var amb = new THREE.AmbientLight(0x2a140c, 0.28); var hemi = new THREE.HemisphereLight(0xff8a3a, 0x1a0c06, 0.32);
    var key = new THREE.DirectionalLight(0xff8a3a, 1.15); key.position.set(4, 8, 6);
    var fill = new THREE.DirectionalLight(0x4a2010, 0.38); fill.position.set(-6, 3, -4);
    scene.add(amb); scene.add(hemi); scene.add(key); scene.add(fill);
    var boxG = makeBox(), worldRoot = new THREE.Group(); scene.add(worldRoot);
    state.boxG = boxG; state.worldRoot = worldRoot;
    buildMech(worldRoot, boxG); buildTcs(worldRoot, boxG); buildDs(worldRoot, boxG); buildOag(worldRoot, boxG);
    state.hand = buildGauntlet(boxG); worldRoot.add(state.hand); seedFolders(worldRoot, boxG);
    state.dust = points(70, 0xff9a40, [8, 2.4, 8], 0.35, 0.8); worldRoot.add(state.dust);
    state.renderer = renderer; state.scene = scene; state.camera = camera; state.fog = fog;
    state.key = key; state.fill = fill; state.hemi = hemi; state.amb = amb;
    state.tmpA = new THREE.Color(); state.tmpB = new THREE.Color(); state.tmpC = new THREE.Color();
    state.ray = new THREE.Raycaster(); state.disposed = false; state.hidden = document.hidden;
    state.capture = /[?&](shot|capture)=/.test(location.search);
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", function () { state.targetT = readScrollT(); }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      state.hidden = document.hidden;
      if (!state.hidden && !state.capture && !state.disposed) { state.last = performance.now(); state.raf = requestAnimationFrame(frame); }
    });
    window.addEventListener("pointermove", function (e) {
      var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
      if (!fine) { state.pointer.ok = false; return; }
      state.pointer.ok = true;
      state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      var hid = pick(e.clientX, e.clientY) || "";
      if (hid !== state.hoverId) { state.hoverId = hid; if (state.onHover) state.onHover(hid); }
    }, { passive: true });
    window.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#panel, a, button, .chrome")) return;
      var id = pick(e.clientX, e.clientY); if (state.onOpen) state.onOpen(id || "");
    });
    if (state.capture) {
      var q = new URLSearchParams(location.search);
      var map = { hero: 0.05, mech: 0.14, stone: 0.14, tcs: 0.4, ds: 0.62, oag: 0.805, fly: 0.88, panel: 0.88, "mid-oag": 0.805 };
      var tt = map[q.get("shot") || "hero"]; if (tt == null) tt = parseFloat(q.get("t") || "0") || 0;
      function go() {
        var sh = q.get("shot") || "";
        state.activeChapter = chapterFromT(tt);
        if (sh === "hero" || sh === "stone" || sh === "mech") state.activeChapter = "mech";
        if (sh === "fly") { state.activeChapter = "oag-dev"; state.flyChapter = "oag-dev"; state.flyTarget = 1; state.flyT = 1; }
        if (sh === "panel") { state.activeChapter = "oag-dev"; state.flyId = "atg"; state.flyChapter = "oag-dev"; state.flyTarget = 1; state.flyT = 1; }
        if (sh === "oag") { state.activeChapter = "oag-admin"; state.flyChapter = "oag-admin"; state.flyTarget = 1; state.flyT = 0.55; }
        seekAndDraw(tt); dumpFrame(); document.documentElement.setAttribute("data-world-ready", "1");
      }
      if (state.pending > 0) { state.onAllTex = go; setTimeout(go, 2400); } else go();
      return true;
    }
    seekAndDraw(readScrollT()); state.last = performance.now(); state.raf = requestAnimationFrame(frame);
    document.documentElement.setAttribute("data-world-ready", "1"); return true;
  }
  function dispose() {
    state.disposed = true; if (state.raf) cancelAnimationFrame(state.raf);
    state.mats.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    state.geos.forEach(function (g) { g.dispose(); }); state.texs.forEach(function (t) { t.dispose(); });
    if (state.renderer) state.renderer.dispose();
  }
  global.ScrollWorld = {
    init: init, dispose: dispose, seek: seekAndDraw, readT: readScrollT,
    pick: pick, hit: pick, hitTest: pick, dumpFrame: dumpFrame,
    chapterFromT: chapterFromT,
    focusWork: function (id, snap) {
      if (id) state.flyId = id;
      state.flyTarget = id ? 1 : 0;
      if (snap) { state.flyT = id ? 1 : 0; if (!id) state.flyId = ""; }
      if (id) state.hoverId = id;
    },
    focusChapter: function (ch, snap) {
      state.flyChapter = ch || "";
      state.activeChapter = ch || state.activeChapter;
      state.flyId = "";
      state.flyTarget = ch ? 1 : 0;
      if (snap) state.flyT = ch ? 1 : 0;
    },
    setHover: function (id) { state.hoverId = id || ""; if (state.onHover) state.onHover(id || ""); },
    setHandlers: function (o, h) { state.onOpen = o; state.onHover = h; }, t: 0
  };
})(window);