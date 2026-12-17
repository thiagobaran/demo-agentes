// La oficina en 3D. Parte de los muebles y las personas viene de la Oficina Júpiter.
// No sabe nada de los casos: app.js le pide "trabajá", "llevale esto a…", "festejen".
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, ANCHO = 22, FONDO = 14;
const S = (x, z, rot, sit = false) => ({ x, z, rot, sit });
const MESA = {
  contenido: [5.6, 3.4], marketing: [9.3, 3.4], proveedores: [13, 3.4], stock: [17.6, 4.5],
  atencion: [3.1, 8.2], ventas: [7.2, 8.2], facturacion: [11.3, 8.2], administracion: [11.3, 12],
};
const GENTE = {
  atencion: { piel: '#e8b592', pelo: '#3a2a22', pant: '#2c3550', acc: 'auricular', pelo2: 'rodete' },
  ventas: { piel: '#c98d62', pelo: '#1f1a18', pant: '#2a2f3a', corbata: '#ffffff' },
  stock: { piel: '#f0c7a4', pelo: '#8a4b22', pant: '#4a4038', acc: 'gorra' },
  proveedores: { piel: '#9c6238', pelo: '#17120f', pant: '#e8e1d4', pelo2: 'rulos' },
  facturacion: { piel: '#f2cdae', pelo: '#c08a3a', pant: '#2b2f3c', acc: 'anteojos', pelo2: 'largo' },
  administracion: { piel: '#d9a077', pelo: '#a7a29b', pant: '#3a4152', acc: 'anteojos', corbata: '#173b2a' },
  marketing: { piel: '#b87a50', pelo: '#2a1c17', pant: '#f0e9dd', pelo2: 'largo' },
  contenido: { piel: '#f0c19c', pelo: '#a33d2c', pant: '#2d3a45', acc: 'boina', pelo2: 'rulos' },
};

export function crearEscena(host, capa, AREAS, op) {
  const movil = () => innerWidth < 860;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 300);
  const CENTRO = new THREE.Vector3(12.2, 0, 7), DIR = new THREE.Vector3(1, 1.08, 1.15).normalize();
  cam.position.copy(CENTRO).addScaledVector(DIR, 80);

  const hemi = new THREE.HemisphereLight('#ffffff', '#d9c9b2', 1.2), sol = new THREE.DirectionalLight('#fff3e2', 2.5);
  sol.position.set(CENTRO.x - 6, 24, CENTRO.z + 15);
  sol.target.position.copy(CENTRO);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .03; sol.shadow.radius = 5;
  scene.add(hemi, sol, sol.target);

  // ---------- Ayudas ----------
  let semilla = 7;
  const rnd = () => (semilla = (semilla * 16807) % 2147483647, (semilla - 1) / 2147483646);
  const MAT = {}, M = (color, o = {}) => (MAT[color + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color, roughness: .74, ...o }));
  const MARCA = new THREE.MeshStandardMaterial({ color: '#888', roughness: .7 }), SUAVE = new THREE.MeshStandardMaterial({ color: '#ccc', roughness: .85, side: THREE.DoubleSide });
  const mat = (c, o) => (c.isMaterial ? c : M(c, o));
  const caja = (w, h, d, c, x = 0, y = 0, z = 0, o, r = .03) => {
    const rr = Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002);
    const m = new THREE.Mesh(rr > .004 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d), mat(c, o));
    m.position.set(x, y, z); return m;
  };
  const cil = (a, b, h, c, x = 0, y = 0, z = 0, o, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, seg), mat(c, o)); m.position.set(x, y, z); return m; };
  const bola = (r, c, x = 0, y = 0, z = 0, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(c, o)); m.position.set(x, y, z); return m; };
  const mundo = new THREE.Group(); scene.add(mundo);
  const grupo = (x, z, rot, ...h) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.add(...h); mundo.add(g); return g; };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };

  // ---------- Por dónde se camina ----------
  const C = .5, GW = 52, GH = 30, bloq = new Uint8Array(GW * GH);
  const bloquear = (x0, z0, x1, z1) => { for (let i = Math.floor(x0 / C); i < Math.ceil(x1 / C); i++) for (let j = Math.floor(z0 / C); j < Math.ceil(z1 / C); j++) if (i >= 0 && j >= 0 && i < GW && j < GH) bloq[j * GW + i] = 1; };
  const libre = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !bloq[j * GW + i];
  const celda = (x, z) => {
    const i = Math.floor(x / C), j = Math.floor(z / C);
    for (let r = 0; r < 8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && libre(i + a, j + b)) return (j + b) * GW + i + a;
    return 0;
  };
  const vista = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .2); for (let k = 1; k < n; k++) if (!libre(Math.floor((a.x + (b.x - a.x) * k / n) / C), Math.floor((a.z + (b.z - a.z) * k / n) / C))) return false; return true; };
  function camino(x0, z0, x1, z1) { // recorrido a lo ancho: la oficina es chica y alcanza
    const s = celda(x0, z0), t = celda(x1, z1), de = new Int32Array(GW * GH).fill(-1), cola = [s];
    de[s] = s;
    for (let q = 0; q < cola.length && de[t] < 0; q++) {
      const k = cola[q], i = k % GW, j = (k / GW) | 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const n = (j + b) * GW + i + a;
        if (!libre(i + a, j + b) || de[n] >= 0 || (a && b && (!libre(i + a, j) || !libre(i, j + b)))) continue;
        de[n] = k; cola.push(n);
      }
    }
    if (de[t] < 0) return [{ x: x1, z: z1 }];
    const pts = [{ x: x1, z: z1 }];
    for (let k = t; k !== s; k = de[k]) pts.unshift({ x: (k % GW + .5) * C, z: (((k / GW) | 0) + .5) * C });
    const out = []; let a = { x: x0, z: z0 };
    while (pts.length > 1) { let j = pts.length - 2; while (j > 0 && !vista(a, pts[j])) j--; a = pts[j]; out.push(a); pts.splice(0, j + 1); }
    return [...out, pts[0]];
  }

  // ---------- Piso, paredes y vereda ----------
  const madera = lienzo(512, 512);
  for (let r = 0; r < 8; r++) for (let x = -rnd() * 200; x < 512;) {
    const L = 170 + rnd() * 200;
    madera.g.fillStyle = `hsl(33,${42 + rnd() * 8}%,${73 + rnd() * 6}%)`; madera.g.fillRect(x, r * 64, L, 64);
    madera.g.fillStyle = 'rgba(90,55,25,.16)'; madera.g.fillRect(x, r * 64, 2, 64); madera.g.fillRect(x, r * 64, L, 2);
    x += L;
  }
  const baldosa = lienzo(256, 256);
  for (let i = 0; i < 4; i++) { baldosa.g.fillStyle = [0, 3].includes(i) ? '#f3ede2' : '#e2d8c8'; baldosa.g.fillRect((i % 2) * 128, (i >> 1) * 128, 128, 128); }
  const piso = (x0, z0, x1, z1, tex, rep, color) => {
    const t = tex && tex.t.clone();
    if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t || null, color: color || '#fff', roughness: .85 }));
    m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, .004, (z0 + z1) / 2); mundo.add(m);
  };
  mundo.add(caja(ANCHO + .6, .6, FONDO + .6, '#efe8dc', ANCHO / 2, -.3, FONDO / 2, {}, .18));
  // Los pisos no se enciman: a la misma altura parpadean
  piso(0, 0, 15.6, FONDO, madera, 4);
  piso(15.6, 0, ANCHO, 6.4, null, 1, '#b9bec4');
  piso(15.6, 6.4, ANCHO, FONDO, baldosa, 1.5);
  mundo.add(caja(4, .5, FONDO + .6, '#7d838c', 24.5, -.42, FONDO / 2, {}, .16));
  for (let z = 1; z < FONDO; z += 2.2) mundo.add(caja(.14, .01, 1.1, '#f2efe8', 24.6, -.165, z, {}, 0));
  const PARED = M('#fbf7ef', { roughness: .95 });
  mundo.add(caja(ANCHO + .3, 3.3, .3, PARED, ANCHO / 2, 1.65, -.15, {}, 0), caja(.3, 3.3, FONDO + .3, PARED, -.15, 1.65, FONDO / 2, {}, 0));
  mundo.add(caja(ANCHO, .34, .04, MARCA, ANCHO / 2, .17, .02, {}, 0), caja(.04, .34, FONDO, MARCA, .02, .17, FONDO / 2, {}, 0));
  bloquear(-1, -1, 23, .4); bloquear(-1, -1, .4, 15); bloquear(22.3, -1, 26, 2.6); bloquear(22.3, 5.4, 26, 15); bloquear(0, FONDO, 26, 16); bloquear(23.4, 0, 26, 15);

  const cielo = new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#a9d4ff', emissiveIntensity: .7 });
  for (const z of [2.6, 12]) {
    const g = new THREE.Group(); g.add(caja(2.5, 1.7, .06, '#fff'), caja(2.3, 1.5, .03, cielo, 0, 0, .03, {}, 0), caja(.06, 1.5, .03, '#fff', 0, 0, .06, {}, 0));
    g.position.set(.03, 1.95, z); g.rotation.y = PI / 2; mundo.add(g);
  }

  // ---------- Muebles ----------
  const LUCES = [], TAPAS = {}, SILLA = {}, VISITA = {};
  for (const [id, [x, z]] of Object.entries(MESA)) {
    grupo(x, z, 0, caja(1.7, .06, .85, '#fffaf0', 0, .745, 0, { roughness: .45 }, .025), caja(1.5, .4, .03, MARCA, 0, .5, .36, {}, .012),
      ...[[-.75, -.33], [.75, -.33], [-.75, .33], [.75, .33]].map(([a, b]) => cil(.025, .02, .72, '#c9a67c', a, .36, b, {}, 8)),
      caja(.46, .02, .3, '#d5d9df', 0, .785, -.04, { metalness: .5, roughness: .35 }, .008), cil(.045, .038, .1, MARCA, .52, .825, -.1, {}, 12));
    const led = new THREE.MeshStandardMaterial({ color: '#8b929c', emissive: AREAS[id].color, emissiveIntensity: 0 });
    const tapa = new THREE.Group(); tapa.add(caja(.46, .31, .016, '#d5d9df', 0, .155, 0, { metalness: .5, roughness: .35 }, .007), cil(.04, .04, .006, led, 0, .16, .011));
    tapa.children[1].rotation.x = PI / 2; tapa.position.set(x, .79, z + .12); tapa.rotation.x = .28; mundo.add(tapa);
    TAPAS[id] = led;
    grupo(x, z - .78, 0, caja(.5, .09, .5, MARCA, 0, .47, 0, {}, .04), caja(.48, .5, .08, MARCA, 0, .82, -.25, {}, .04), cil(.03, .03, .36, '#9aa1ab', 0, .26, 0, { metalness: .5 }, 8), cil(.26, .26, .035, '#3b414b', 0, .06, 0, {}, 5));
    bloquear(x - .85, z - .4, x + .85, z + .4);
    SILLA[id] = S(x, z - .78, 0, true); VISITA[id] = S(x + 1.15, z - .45, -PI / 2);
    const foco = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7a', emissiveIntensity: 0 });
    grupo(x - .62, z + .1, 0, cil(.08, .09, .025, '#2b2f36', 0, .785, 0, {}, 14), caja(.022, .42, .022, '#2b2f36', 0, 1, 0, {}, 0), bola(.1, foco, 0, 1.26, 0));
    const l = new THREE.PointLight('#ffc879', 0, 4, 1.5); l.position.set(x - .3, 1.3, z - .2); l.visible = false; scene.add(l);
    LUCES.push({ l, foco });
  }
  const planta = (x, z, s = 1, alta = false) => {
    const g = grupo(x, z, rnd() * 6, cil(.24 * s, .17 * s, .42 * s, alta ? '#d98e6c' : '#fffaf0', 0, .21 * s, 0));
    if (alta) g.add(cil(.025, .035, s, '#6b4f3a', 0, .8 * s, 0, {}, 6));
    for (let i = 0; i < (alta ? 11 : 7); i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry((.18 + rnd() * .14) * s, 0), M(['#5f9e6e', '#3f7f52', '#86bd84'][i % 3], { flatShading: true }));
      m.position.set((rnd() - .5) * .55 * s, ((alta ? 1.25 : .5) + rnd() * .6) * s, (rnd() - .5) * .55 * s); m.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(m);
    }
    bloquear(x - .3, z - .3, x + .3, z + .3);
  };
  planta(.75, 5.6, 1.1, true); planta(15.1, .8, 1.15, true); planta(7.5, .8, .9); planta(21.3, 13.2, 1.2, true); planta(.8, 13.3, 1); planta(8.4, 11.4, 1.1, true);

  // Estudio de fotos: fondo infinito, cámara y luz
  const perfil = [[0, 2.5], [0, .7], ...Array.from({ length: 7 }, (_, i) => { const a = (i + 1) / 7 * PI / 2; return [.7 - .7 * Math.cos(a), .7 - .7 * Math.sin(a)]; }), [2.1, 0]];
  const infinito = new THREE.PlaneGeometry(3.1, 1, 1, perfil.length - 1);
  for (let i = 0; i < infinito.attributes.position.count; i++) { const [z, y] = perfil[i >> 1]; infinito.attributes.position.setY(i, y + .012).setZ(i, z); }
  infinito.computeVertexNormals();
  const tela = new THREE.Mesh(infinito, SUAVE); tela.position.set(2.1, 0, .25); mundo.add(tela);
  grupo(2.1, 1.35, 0, cil(.42, .42, .5, '#fffaf0', 0, .26, 0, {}, 32));
  grupo(3.1, 3.5, PI + .45, caja(.34, .24, .2, '#2b2f36', 0, 1.3, 0, {}, .04), cil(.085, .095, .2, '#15171b', 0, 1.3, .18).rotateX(PI / 2), ...[-.3, 0, .3].map((a, i) => { const p = cil(.015, .015, 1.25, '#2b2f36', a * .75, .6, i === 1 ? -.2 : .12, {}, 6); p.rotation.set(i === 1 ? .28 : -.18, 0, a); return p; }));
  const softbox = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff3dc', emissiveIntensity: .55 });
  grupo(.75, 3.1, 2.3, caja(.8, .8, .16, '#2b2f36', 0, 2, 0, {}, .05), caja(.7, .7, .03, softbox, 0, 2, .09, {}, .01), cil(.02, .02, 2, '#2b2f36', 0, 1, -.05, {}, 6), cil(.2, .2, .03, '#2b2f36', 0, .02, -.05));
  bloquear(.4, 0, 3.8, 2.5); bloquear(2.7, 3.1, 3.5, 3.9); bloquear(.4, 2.6, 1.1, 3.5);

  // Depósito: estanterías con cajas
  const CARTON = M('#d2a56d'), lugares = [];
  for (const x of [17.1, 19, 20.9]) {
    const g = grupo(x, .62, 0, ...[-.82, .82].flatMap((a) => [-.28, .28].map((b) => caja(.06, 2.6, .06, '#3f4852', a, 1.3, b, {}, 0))), ...[.16, .96, 1.76, 2.56].map((y) => caja(1.7, .05, .66, '#59636f', 0, y, 0, {}, 0)));
    for (const y of [.19, .99, 1.79]) for (let k = 0; k < 3; k++) {
      if (rnd() < .22) { lugares.push([x - .52 + k * .52, y, .62]); continue; }
      const h = .34 + rnd() * .26;
      g.add(caja(.46, h, .46, CARTON, -.52 + k * .52, y + h / 2, 0, {}, .015), caja(.1, h + .006, .466, MARCA, -.52 + k * .52, y + h / 2, 0, {}, 0));
    }
  }
  bloquear(16, 0, 22, 1.1);
  grupo(20.6, 3.1, .2, caja(1.2, .1, 1, '#b98d5b', 0, .07, 0, {}, .01), caja(.55, .5, .5, CARTON, -.25, .38, .1, {}, .015), caja(.11, .506, .506, MARCA, -.25, .38, .1, {}, 0), caja(.5, .36, .5, CARTON, .3, .31, -.12, {}, .015));
  bloquear(19.9, 2.5, 21.3, 3.7);

  // Café y living
  grupo(18.9, 7.5, 0, caja(5, .95, .8, '#fffaf0', 0, .475, 0), caja(5.16, .07, .94, MARCA, 0, .98, 0, { roughness: .3 }, .02), caja(.55, .55, .45, '#2b2f36', 1.6, 1.29, 0, {}, .05), caja(.3, .12, .05, '#111', 1.6, 1.33, .23, {}, 0),
    cil(.05, .04, .1, '#fff', 1, 1.06, .1, {}, 12), cil(.05, .04, .1, '#fff', .82, 1.06, -.05, {}, 12), cil(.27, .2, .12, '#fffaf0', -1.7, 1.07, 0), ...['#e4572e', '#f3a712', '#8cb369', '#e4572e'].map((c, i) => bola(.085, c, -1.82 + (i % 2) * .2, 1.17, -.08 + (i >> 1) * .16)));
  bloquear(16.3, 7, 21.5, 8);
  const taburete = (x, z) => grupo(x, z, 0, cil(.21, .21, .08, MARCA, 0, .48, 0), cil(.03, .03, .45, '#2d3138', 0, .23, 0, {}, 8), cil(.18, .18, .02, '#2d3138', 0, .015, 0));
  for (const [x, z] of [[17.6, 11], [20.2, 11.4]]) {
    grupo(x, z, 0, cil(.52, .52, .05, '#fffaf0', 0, .75, 0, {}, 32), cil(.04, .04, .72, '#2d3138', 0, .37, 0, {}, 10), cil(.26, .26, .02, '#2d3138', 0, .015, 0), cil(.05, .04, .1, '#fff', .15, .82, .1, {}, 12));
    bloquear(x - .45, z - .45, x + .45, z + .45); taburete(x - .85, z); taburete(x + .85, z);
  }
  mundo.add(caja(5.2, .03, 3, '#f0dcc0', 3.6, .02, 12.1, { roughness: 1 }, .012), caja(4.8, .03, 2.6, '#fbf1de', 3.6, .03, 12.1, { roughness: 1 }, .012));
  grupo(3.6, 11.2, 0, caja(3.2, .4, .95, MARCA, 0, .25, 0, {}, .1), caja(3.2, .62, .26, MARCA, 0, .64, -.36, {}, .12), ...[-1.5, 1.5].map((a) => caja(.26, .6, .95, MARCA, a, .44, 0, {}, .12)), ...[-.68, .68].map((a) => caja(1.3, .14, .68, '#fffaf0', a, .5, .1, {}, .06)), caja(.4, .36, .14, '#f3a712', -1.05, .76, -.16, {}, .07));
  bloquear(2, 10.7, 5.2, 11.7);
  grupo(3.6, 12.75, 0, cil(.55, .55, .05, '#d9b382', 0, .4, 0, {}, 32), cil(.05, .05, .38, '#2d3138', 0, .2, 0), caja(.36, .03, .26, MARCA, -.1, .44, 0, {}, .005));
  bloquear(3.1, 12.3, 4.1, 13.2);

  // Cartel con el nombre y pantalla de la pared
  const cartel = lienzo(1024, 256), tv = lienzo(1024, 512);
  const plano = (w, h, t, x, y, z, ry, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.plano = true; scene.add(m); return m; };
  const cartelM = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshStandardMaterial({ map: cartel.t, transparent: true, roughness: .8 }));
  cartelM.position.set(.04, 2.1, 7.8); cartelM.rotation.y = PI / 2; cartelM.userData.plano = true; scene.add(cartelM);
  mundo.add(caja(4.5, 2.3, .09, '#1b1d22', 11.2, 1.95, .06, {}, .04));
  const tvM = plano(4.34, 2.14, tv.t, 11.2, 1.95, .112, 0);

  scene.traverse((o) => { if (o.isMesh && !o.userData.plano) { o.castShadow = true; o.receiveShadow = true; } });
  (function unir() { // los muebles no se mueven: un objeto por material
    mundo.updateMatrixWorld(true);
    const por = new Map();
    mundo.traverse((o) => { if (o.isMesh) por.set(o.material, [...(por.get(o.material) || []), o]); });
    const junto = new THREE.Group();
    for (const [m, l] of por) {
      const u = new THREE.Mesh(mergeGeometries(l.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.clearGroups(); return g.applyMatrix4(o.matrixWorld); }), false), m);
      u.castShadow = u.receiveShadow = true; junto.add(u);
    }
    scene.remove(mundo); scene.add(junto);
  })();

  // ---------- Productos del rubro ----------
  const remera = new THREE.Shape();
  [[-.14, .5], [-.34, .42], [-.46, .2], [-.32, .12], [-.26, .2], [-.26, -.4], [.26, -.4], [.26, .2], [.32, .12], [.46, .2], [.34, .42], [.14, .5], [0, .42]].forEach(([x, y], i) => (i ? remera.lineTo(x, y) : remera.moveTo(x, y)));
  const PROD = {
    hogar: () => [caja(.62, .13, .46, '#fffaf0', 0, .065, 0, {}, .05), caja(.6, .13, .45, MARCA, 0, .195, 0, {}, .05), caja(.58, .13, .44, '#f3d9b1', 0, .325, 0, {}, .05), caja(.5, .2, .36, '#fff', 0, .48, 0, {}, .09)],
    cosmetica: () => [cil(.15, .15, .42, MARCA, 0, .21, 0, { roughness: .3 }), cil(.06, .06, .1, '#fffaf0', 0, .47, 0), cil(.09, .09, .14, '#2b2f36', 0, .58, 0), cil(.17, .17, .16, '#fffaf0', .34, .08, .08), cil(.175, .175, .06, '#d9b382', .34, .19, .08)],
    compu: () => [caja(.86, .54, .05, '#22252b', 0, .48, 0, {}, .03), caja(.8, .47, .01, MARCA, 0, .49, .027, {}, 0), caja(.07, .22, .05, '#22252b', 0, .14, -.02), caja(.36, .03, .24, '#22252b', 0, .02, 0), caja(.6, .035, .2, '#fffaf0', 0, .02, .3)],
    bebidas: () => [cil(.12, .12, .42, '#26352c', -.16, .21, 0, { roughness: .25 }), cil(.045, .12, .14, '#26352c', -.16, .49, 0, { roughness: .25 }), cil(.045, .045, .16, MARCA, -.16, .62, 0), cil(.123, .123, .17, '#fffaf0', -.16, .22, 0), caja(.28, .4, .18, '#c58b5e', .22, .2, .05, {}, .04), caja(.285, .14, .185, '#fffaf0', .22, .2, .05, {}, 0)],
    ropa: () => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(remera, { depth: .07, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), MARCA); m.position.y = .43; return [m]; },
    mascotas: () => [caja(.46, .62, .24, MARCA, -.1, .31, 0, {}, .07), bola(.1, '#fffaf0', -.1, .3, .075), ...[-.12, 0, .12].map((a) => bola(.042, '#fffaf0', -.1 + a, .43 - Math.abs(a) * .3, .11)), cil(.17, .13, .12, '#fffaf0', .32, .06, .12), cil(.14, .14, .03, '#a56a3a', .32, .12, .12)],
  };
  const vidriera = new THREE.Group(); vidriera.position.set(2.1, .51, 1.35); vidriera.scale.setScalar(1.35); scene.add(vidriera);
  const gondola = new THREE.Group(); scene.add(gondola);
  const sombrear = (g) => g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  function rubro(id) {
    vidriera.clear(); gondola.clear(); vidriera.add(...PROD[id]());
    for (const [x, y, z] of lugares) { const g = new THREE.Group(); g.add(...PROD[id]()); g.position.set(x, y, z); g.scale.setScalar(.62); gondola.add(g); }
    const b = new THREE.Group(); b.add(...PROD[id]()); b.position.set(18.9, 1.02, 7.5); b.scale.setScalar(.8); gondola.add(b);
    sombrear(vidriera); sombrear(gondola);
  }

  // ---------- Personas ----------
  function persona(id) {
    const a = GENTE[id], g = new THREE.Group(), cad = new THREE.Group(), tor = new THREE.Group(), cab = new THREE.Group();
    const piel = M(a.piel, { roughness: .6 }), ropa = M(AREAS[id].color, { roughness: .85 }), pant = M(a.pant), pelo = M(a.pelo, { roughness: .9 });
    const tubo = (r, l, m, y) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 12), m); o.position.y = y; return o; };
    cad.position.y = .9; g.add(cad); cad.add(tor);
    const piernas = [-1, 1].map((s) => { const mu = new THREE.Group(), ro = new THREE.Group(); mu.position.x = s * .1; ro.position.y = -.42; mu.add(tubo(.087, .28, pant, -.2), ro); ro.add(tubo(.075, .3, pant, -.2), caja(.15, .09, .28, '#26282d', 0, -.44, .05, {}, .04)); cad.add(mu); return { mu, ro }; });
    const cuerpo = tubo(.2, .27, ropa, .33); cuerpo.scale.z = .72; tor.add(cuerpo, cil(.065, .065, .1, piel, 0, .67, 0, {}, 12));
    if (a.corbata) tor.add(caja(.055, .27, .02, a.corbata, 0, .43, .142, {}, .01));
    const brazos = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * .275, .56, 0); h.add(tubo(.063, .34, ropa, -.22), bola(.065, piel, 0, -.47, 0)); tor.add(h); return h; });
    cab.position.y = .71; tor.add(cab);
    cab.add(bola(.19, piel, 0, .17, 0), bola(.024, '#1b1b1b', -.068, .18, .172), bola(.024, '#1b1b1b', .068, .18, .172));
    const boca = new THREE.Mesh(new THREE.TorusGeometry(.045, .009, 6, 12, PI), M('#7c3b2e')); boca.position.set(0, .115, .172); boca.rotation.z = PI; cab.add(boca);
    const casq = new THREE.Mesh(new THREE.SphereGeometry(.205, 24, 14, 0, PI * 2, 0, PI * .5), pelo); casq.position.set(0, .19, -.025); casq.rotation.x = -.28; cab.add(casq);
    if (a.pelo2 === 'largo') cab.add(caja(.37, .4, .14, pelo, 0, .02, -.12, {}, .07));
    if (a.pelo2 === 'rodete') cab.add(bola(.095, pelo, 0, .39, -.1));
    if (a.pelo2 === 'rulos') for (let i = 0; i < 9; i++) { const t = i / 9 * PI * 2; cab.add(bola(.085, pelo, Math.cos(t) * .15, .29 + (i % 2) * .05, Math.sin(t) * .13 - .05)); }
    if (a.acc === 'boina') { const b = cil(.2, .21, .07, '#263a8b', 0, .38, -.03, {}, 24); b.rotation.z = .22; cab.add(b); }
    if (a.acc === 'gorra') { const d = new THREE.Mesh(new THREE.SphereGeometry(.212, 24, 12, 0, PI * 2, 0, PI * .5), MARCA); d.position.y = .21; cab.add(d, caja(.24, .025, .18, MARCA, 0, .22, .22, {}, .01)); }
    if (a.acc === 'auricular') { const v = new THREE.Mesh(new THREE.TorusGeometry(.215, .018, 8, 24, PI), M('#2b2f36')); v.position.y = .17; cab.add(v, caja(.02, .02, .17, '#2b2f36', -.2, .08, .1, {}, 0)); for (const s of [-1, 1]) { const c = cil(.06, .06, .05, '#2b2f36', s * .21, .16, 0, {}, 16); c.rotation.z = PI / 2; cab.add(c); } }
    if (a.acc === 'anteojos') { for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.05, .009, 6, 18), M('#1b1b1b')); r.position.set(s * .068, .18, .182); cab.add(r); } cab.add(caja(.04, .012, .012, '#1b1b1b', 0, .185, .19, {}, 0)); }
    const papel = new THREE.Group(); papel.add(caja(.34, .44, .015, '#fff', 0, 0, 0, {}, 0), ...[.12, .04, -.04].map((y) => caja(.22, .025, .02, AREAS[id].color, 0, y, .002, {}, 0))); papel.position.set(0, .44, .42); papel.rotation.x = -.35;
    const bulto = new THREE.Group(); bulto.add(caja(.46, .36, .38, CARTON, 0, 0, 0, {}, .015), caja(.1, .366, .386, MARCA, 0, 0, 0, {}, 0)); bulto.position.set(0, .36, .44);
    const taza = cil(.05, .045, .11, '#fff', 0, -.5, .07, {}, 12); brazos[1].add(taza); tor.add(papel, bulto);
    papel.visible = bulto.visible = taza.visible = false;
    sombrear(g);
    const toque = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 2.1, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); toque.position.y = 1.05; toque.userData.id = id; g.add(toque);
    scene.add(g);
    return { id, g, cad, tor, cab, piernas, brazos, papel, bulto, taza, toque };
  }
  const P = {}, ids = Object.keys(AREAS);
  for (const id of ids) {
    const tag = document.createElement('button'); tag.type = 'button'; tag.className = 'tag'; tag.style.setProperty('--a', AREAS[id].color);
    tag.innerHTML = '<span class="globo" hidden></span><span class="chapa"></span>'; tag.lastChild.textContent = AREAS[id].t; tag.onclick = () => op.alTocar(id); capa.append(tag);
    P[id] = { ...persona(id), tag, globo: tag.firstChild, ruta: [], dest: SILLA[id], sentado: true, rot: 0, modo: '', carga: '', ocio: 6 + rnd() * 12, fase: rnd() * 9, salta: 0, saluda: 0, espera: [] };
  }
  // Fotos de cada uno para el chat
  const fotos = {};
  {
    const s2 = new THREE.Scene(), c2 = new THREE.PerspectiveCamera(27, 1, .1, 10), k = new THREE.DirectionalLight('#fff', 2.4); k.position.set(-1.5, 3, 4); s2.add(new THREE.HemisphereLight('#fff', '#cbb', 1.5), k);
    c2.position.set(0, 1.85, 1.55); c2.lookAt(0, 1.76, 0); renderer.setPixelRatio(1); renderer.setSize(144, 144, false);
    for (const id of ids) { const g = P[id].g; s2.add(g); g.rotation.y = .32; renderer.render(s2, c2); fotos[id] = renderer.domElement.toDataURL(); scene.add(g); g.rotation.y = 0; }
  }
  host.prepend(renderer.domElement);

  const colocar = (p, s) => { p.g.position.set(s.x, 0, s.z); p.dest = s; p.ruta = []; p.rot = s.rot; p.sentado = s.sit; p.espera.splice(0).forEach((f) => f()); };
  function ir(p, s) {
    if (p.dest === s && !p.ruta.length) return Promise.resolve();
    if (op.calma || op.rapido) { colocar(p, s); return Promise.resolve(); }
    p.espera.splice(0).forEach((f) => f());
    p.dest = s; p.sentado = false; p.ruta = camino(p.g.position.x, p.g.position.z, s.x, s.z);
    return new Promise((ok) => { const t = setTimeout(() => colocar(p, s), 9000); p.espera.push(() => { clearTimeout(t); ok(); }); });
  }
  const OCIO = [S(17.2, 8.7, PI), S(18.6, 8.7, PI), S(20, 8.7, PI), S(16.75, 11, PI / 2, true), S(18.45, 11, -PI / 2, true), S(19.35, 11.4, PI / 2, true), S(2.9, 11.35, 0, true), S(4.3, 11.35, 0, true)];

  ids.forEach((id) => { colocar(P[id], SILLA[id]); P[id].cad.position.y = .6; });

  // ---------- Remito, el perro ----------
  const perro = new THREE.Group(), cola = new THREE.Group(), cara = new THREE.Group(), PELAJE = M('#c98a4b'), OSC = M('#7a4a26');
  perro.add(caja(.25, .23, .52, PELAJE, 0, .34, 0, {}, .09), caja(.255, .1, .2, '#fff6e6', 0, .27, .14, {}, .05), cola, cara);
  for (const x of [-.08, .08]) for (const z of [-.17, .17]) perro.add(cil(.035, .035, .24, z > 0 ? '#fff6e6' : PELAJE, x, .12, z, {}, 8));
  cola.position.set(0, .42, -.25); cola.add(caja(.06, .24, .06, PELAJE, 0, .1, -.03, {}, .03));
  cara.position.set(0, .52, .28); cara.add(caja(.25, .23, .23, PELAJE, 0, 0, 0, {}, .08), caja(.13, .1, .14, '#fff6e6', 0, -.05, .14, {}, .04), bola(.028, '#1b1b1b', 0, -.015, .215), bola(.02, '#1b1b1b', -.065, .035, .112), bola(.02, '#1b1b1b', .065, .035, .112), caja(.07, .17, .05, OSC, -.135, .02, 0, {}, .025), caja(.07, .17, .05, OSC, .135, .02, 0, {}, .025), caja(.2, .035, .2, MARCA, 0, -.13, -.06, {}, .015));
  sombrear(perro); perro.scale.setScalar(1.25); perro.position.set(5.6, 0, 12.6); scene.add(perro);
  const toqueP = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), P.ventas.toque.material); toqueP.position.y = .4; toqueP.userData.id = 'perro'; perro.add(toqueP);
  const tagP = document.createElement('button'); tagP.type = 'button'; tagP.className = 'tag perro'; tagP.setAttribute('aria-label', 'Acariciar a Remito, el perro de la oficina'); tagP.innerHTML = '<span class="globo" hidden></span><span class="chapa">Remito</span>'; capa.append(tagP);
  const R = { ruta: [], espera: 3, salta: 0 }, PASEO = [[5.6, 12.6], [14, 6], [9, 10.2], [1.6, 9.8], [16.2, 12.8], [13.8, 10], [5.2, 5.8], [17, 6.4], [13.6, 12.8]];
  const DICE = ['¡Guau!', 'Busco mimos', '¡Guau, guau!', 'Yo también laburo'];
  let nDice = 0;
  const mimar = () => { R.salta = 1.1; R.ruta = []; R.espera = 3; const g = tagP.firstChild; g.textContent = DICE[nDice++ % DICE.length]; g.hidden = false; clearTimeout(R.t); R.t = setTimeout(() => { g.hidden = true; }, 1800); op.alPerro?.(); };
  tagP.onclick = mimar;

  // ---------- Camioneta y papelitos ----------
  const camioneta = new THREE.Group(), ruedas = [];
  camioneta.add(caja(1.5, 1.35, 2.3, '#fffaf0', 0, 1, -.4, {}, .12), caja(1.52, .36, 2.32, MARCA, 0, .85, -.4, {}, .05), caja(1.44, .95, 1, MARCA, 0, .8, 1.15, {}, .16), caja(1.3, .42, .5, '#bfe0f0', 0, 1.08, 1.43, { roughness: .2 }, .08));
  for (const x of [-.7, .7]) for (const z of [-1, 1.05]) { const w = cil(.3, .3, .2, '#22252b', x, .3, z, {}, 18); w.rotation.z = PI / 2; ruedas.push(w); camioneta.add(w); }
  sombrear(camioneta); camioneta.visible = false; camioneta.position.set(24.7, -.17, 14); camioneta.rotation.y = PI; scene.add(camioneta);
  const NP = 220, papelitos = new THREE.InstancedMesh(new THREE.PlaneGeometry(.15, .09), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NP), pp = [], obj = new THREE.Object3D();
  papelitos.frustumCulled = false; papelitos.visible = false; scene.add(papelitos);
  let fiesta = 0;

  // ---------- Luz según la hora ----------
  const HORAS = [
    [9, '#fff3e2', 2.5, 1.2, '#cfe8ff', '#a9d4ff', 0], [16.5, '#ffe6c2', 2.3, 1.1, '#d8e6f5', '#b9d4ee', 0],
    [18.5, '#ff9f66', 1.7, .78, '#ffc59a', '#ff9a6a', .4], [20, '#8aa2ff', .5, .5, '#24325e', '#2a3c74', 1],
  ], c1 = new THREE.Color();
  let horaVista = 9, horaObj = 9;
  function luz(h) {
    let i = 0; while (i < HORAS.length - 2 && h > HORAS[i + 1][0]) i++;
    const a = HORAS[i], b = HORAS[i + 1], k = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))), mez = (n) => a[n] + (b[n] - a[n]) * k;
    sol.color.set(a[1]).lerp(c1.set(b[1]), k); sol.intensity = mez(2); hemi.intensity = mez(3);
    cielo.color.set(a[4]).lerp(c1.set(b[4]), k); cielo.emissive.set(a[5]).lerp(c1.set(b[5]), k);
    const n = mez(6);
    LUCES.forEach(({ l, foco }) => { l.visible = n > .05 && !movil(); l.intensity = n * 3; foco.emissiveIntensity = n * 2.4; });
    softbox.emissiveIntensity = .55 + n; renderer.toneMappingExposure = 1.04 + n * .12;
    op.alCambiarLuz?.(n);
  }

  // ---------- Cámara ----------
  const controls = new OrbitControls(cam, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, minPolarAngle: .45, maxPolarAngle: 1.2, minAzimuthAngle: .08, maxAzimuthAngle: 1.38, minZoom: .7, maxZoom: 4, enablePan: false });
  controls.target.copy(CENTRO); controls.update();
  let calidad = 0, lentos = 0, medidos = 0; // si el equipo no llega, se baja la nitidez y después las sombras
  let foco = null, manual = false, u = .03, corr = 0, sube = 0;
  controls.addEventListener('start', () => { manual = true; });
  function medir() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const der = movil() ? 0 : op.margen(), izq = movil() ? 0 : 24; corr = (der - izq) / 2; sube = movil() ? -6 : 22;
    u = Math.max((movil() ? 25 : 29.5) / (w - der - izq), 20.5 / h);
    renderer.setPixelRatio(Math.min([movil() ? 2 : 1.75, 1, .75][calidad], devicePixelRatio)); renderer.setSize(w, h); encuadrar();
  }
  function encuadrar() { const w = host.clientWidth, h = host.clientHeight, c = corr * u / cam.zoom, v = sube * u / cam.zoom; cam.left = c - w * u / 2; cam.right = c + w * u / 2; cam.top = h * u / 2 - v; cam.bottom = -h * u / 2 - v; cam.updateProjectionMatrix(); }
  new ResizeObserver(medir).observe(host);
  const meta = new THREE.Vector3();
  function mover(dt) {
    if (!manual) {
      const k = 1 - Math.exp(-dt * 2.6), z = foco ? (movil() ? 1.75 : 1.32) : 1;
      meta.copy(CENTRO); if (foco) meta.lerp(foco.g.position, movil() ? .9 : .55);
      meta.sub(controls.target).multiplyScalar(k); controls.target.add(meta); cam.position.add(meta); cam.zoom += (z - cam.zoom) * k;
    }
    controls.update(); encuadrar();
  }
  const rayo = new THREE.Raycaster(), pt = new THREE.Vector2(); let baja = null;
  const apuntar = (e) => { const r = renderer.domElement.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam); return rayo.intersectObjects([...ids.map((i) => P[i].toque), toqueP], false)[0]?.object.userData.id; };
  renderer.domElement.addEventListener('pointerdown', (e) => { baja = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) renderer.domElement.style.cursor = apuntar(e) ? 'pointer' : 'grab'; });
  renderer.domElement.addEventListener('pointerup', (e) => { if (!baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 6) return; const id = apuntar(e); if (id === 'perro') mimar(); else if (id) op.alTocar(id); });

  // ---------- Movimiento ----------
  const suave = (o, k, v, f) => { o[k] += (v - o[k]) * f; };
  const giro = (a, b, f) => a + (((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * f;
  function posar(p, t, dt) {
    const f = 1 - Math.exp(-dt * 12), s = t * 13 + p.fase;
    let y = .9, mu = [0, 0], ro = [0, 0], br = [.04, .04], bz = [-.08, .08], cx = 0, cy = Math.sin(t * .4 + p.fase) * .35, tor = 0;
    if (p.ruta.length) { mu = [Math.sin(s) * .75, -Math.sin(s) * .75]; ro = [Math.max(0, Math.sin(s)), Math.max(0, -Math.sin(s))]; br = [-Math.sin(s) * .7, Math.sin(s) * .7]; y = .9 + Math.abs(Math.cos(s)) * .07; tor = .1; cy = 0; }
    else if (p.sentado) {
      y = .6; mu = [-1.48, -1.48]; ro = [1.48, 1.48]; br = [-.5, -.5];
      if (p.modo === 'trabaja') { const k = Math.sin(t * 19 + p.fase) * .09; br = [-.98 + k, -.98 - k]; bz = [.16, -.16]; cx = .12; cy = Math.sin(t * 1.3 + p.fase) * .14; tor = .09; }
      if (p.modo === 'espera') { br = [-.5, -2.75 + Math.sin(t * 5) * .12]; bz = [.1, .12 + Math.sin(t * 5) * .22]; cx = -.12; cy = .3; }
    }
    if (p.carga && (p.ruta.length || !p.sentado)) { br = [-1.15, -1.15]; bz = [.1, -.1]; }
    if (p.taza.visible && !p.ruta.length) br[1] = -1.05 + Math.sin(t * .9 + p.fase) * .2;
    if (p.saluda > 0) { p.saluda -= dt; br[1] = -2.7; bz[1] = .2 + Math.sin(t * 14) * .35; cx = -.1; cy = .4; }
    if (p.salta > 0) { p.salta -= dt; y = .95 + Math.abs(Math.sin(t * 8 + p.fase)) * .42; mu = [-.2, .2]; ro = [.4, .1]; br = [-2.9, -2.9]; bz = [-.35, .35]; cx = -.2; }
    suave(p.cad.position, 'y', y, f);
    for (const i of [0, 1]) { suave(p.piernas[i].mu.rotation, 'x', mu[i], f); suave(p.piernas[i].ro.rotation, 'x', ro[i], f); suave(p.brazos[i].rotation, 'x', br[i], f); suave(p.brazos[i].rotation, 'z', bz[i], f); }
    suave(p.cab.rotation, 'x', cx, f * .6); suave(p.cab.rotation, 'y', cy, f * .4); suave(p.tor.rotation, 'x', tor, f * .6);
  }
  function avanzar(g, ruta, v) {
    const d = ruta[0], dx = d.x - g.position.x, dz = d.z - g.position.z, l = Math.hypot(dx, dz);
    if (l <= v) { g.position.x = d.x; g.position.z = d.z; ruta.shift(); } else { g.position.x += dx / l * v; g.position.z += dz / l * v; }
    return l > .01 ? Math.atan2(dx, dz) : null;
  }
  const v3 = new THREE.Vector3();
  function etiqueta(el, g, alto, clase) {
    v3.copy(g.position).setY(alto).project(cam);
    const x = Math.round((v3.x * .5 + .5) * host.clientWidth), y = Math.round((.5 - v3.y * .5) * host.clientHeight);
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; el.style.zIndex = 1000 - Math.round(v3.z * 500);
    if (clase !== undefined && el.className !== clase) el.className = clase;
  }
  let vel = 1, ocupados = false, n = 0;
  const reloj = new THREE.Clock(); let t = 0;
  function cuadro() {
    const real = reloj.getDelta(), dt = Math.min(.1, real); t += dt;
    if (t > 3 && real < .25 && calidad < 2) { medidos++; if (real > .034) lentos++; if (medidos === 60) { if (lentos > 36) { calidad++; if (calidad === 2) sol.castShadow = false; medir(); } medidos = lentos = 0; } }
    for (const id of ids) {
      const p = P[id];
      if (!ocupados && !p.modo && !p.ruta.length && (p.ocio -= dt) < 0 && !op.calma) {
        p.ocio = 9 + Math.random() * 16; const l = OCIO.filter((o) => ids.every((i) => P[i].dest !== o));
        const va = p.dest === SILLA[id] && Math.random() < .55 ? l[Math.floor(Math.random() * l.length)] : SILLA[id];
        p.taza.visible = va !== SILLA[id] && !va.sit; ir(p, va);
      }
      if (p.ruta.length) { const r = avanzar(p.g, p.ruta, (ocupados ? 5.4 : 3) * vel * dt); if (r !== null) p.rot = r; if (!p.ruta.length) colocar(p, p.dest); }
      p.g.rotation.y = giro(p.g.rotation.y, p.rot, 1 - Math.exp(-dt * 12)); posar(p, t, dt);
      TAPAS[id].emissiveIntensity = p.modo === 'trabaja' ? 1.6 + Math.sin(t * 9) * .7 : p.modo ? 1.2 : 0;
      etiqueta(p.tag, p.g, p.sentado && p.salta <= 0 ? 1.78 : 2.15, 'tag ' + p.modo);
    }
    if (R.ruta.length) { const r = avanzar(perro, R.ruta, 2.3 * dt); if (r !== null) perro.rotation.y = giro(perro.rotation.y, r, 1 - Math.exp(-dt * 9)); perro.position.y = Math.abs(Math.sin(t * 12)) * .05; }
    else if ((R.espera -= dt) < 0 && !op.calma) { const [x, z] = PASEO[Math.floor(Math.random() * PASEO.length)]; R.ruta = camino(perro.position.x, perro.position.z, x, z); R.espera = 3 + Math.random() * 7; }
    if (R.salta > 0) { R.salta -= dt; perro.position.y = Math.abs(Math.sin(R.salta * 9)) * .4; perro.rotation.y += dt * 6; } else if (!R.ruta.length) perro.position.y = 0;
    cola.rotation.z = Math.sin(t * (R.salta > 0 ? 26 : 9)) * .5; cara.rotation.z = R.ruta.length ? 0 : Math.sin(t * .7) * .16; etiqueta(tagP, perro, 1.02);
    if (!op.calma) vidriera.rotation.y = t * .7;
    if (fiesta > 0) {
      fiesta -= dt; papelitos.visible = fiesta > 0;
      pp.forEach((q, i) => { q.vy -= 5.5 * dt; q.vy = Math.max(q.vy, -1.7); q.x += q.vx * dt; q.y = Math.max(.03, q.y + q.vy * dt); q.z += q.vz * dt; obj.position.set(q.x, q.y, q.z); if (q.y > .04) obj.rotation.set(t * q.g, t * q.g * .7, q.g); else obj.rotation.set(-PI / 2, 0, q.g); obj.scale.setScalar(Math.min(1, fiesta)); obj.updateMatrix(); papelitos.setMatrixAt(i, obj.matrix); });
      papelitos.instanceMatrix.needsUpdate = true;
    }
    if (Math.abs(horaObj - horaVista) > .005) { horaVista += (horaObj - horaVista) * (1 - Math.exp(-dt * 1.6)); luz(horaVista); }
    mover(dt); if (n++ % 2 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
  }
  renderer.setAnimationLoop(cuadro);
  medir(); luz(9);

  const seguir = (ms, f) => new Promise((ok) => { if (op.rapido || op.calma) { f(1); return ok(); } const t0 = performance.now(), i = setInterval(() => { const k = Math.min(1, (performance.now() - t0) * vel / ms); f(k); if (k === 1) { clearInterval(i); ok(); } }, 16); });
  const globo = (p, s) => { p.globo.textContent = s || ''; p.globo.hidden = !s; };
  const modo = (id, m, s) => { const p = P[id]; p.modo = m; globo(p, s); if (m) { p.taza.visible = false; foco = p; } };
  const cargar = (p, c) => { p.carga = c; p.papel.visible = c === 'papel'; p.bulto.visible = c === 'caja'; };
  const pintar = { nombre: 'Tu empresa', color: '#888', n: [0, 0] };
  const tipo = (g, s, peso, max, tam) => { do { g.font = `${peso} ${tam}px Gabarito, sans-serif`; tam -= 4; } while (g.measureText(s).width > max && tam > 20); };
  function carteles() {
    const a = cartel.g, b = tv.g, nom = pintar.nombre;
    a.clearRect(0, 0, 1024, 256); a.fillStyle = pintar.color; a.textAlign = 'center'; a.textBaseline = 'middle'; tipo(a, nom, 800, 980, 190); a.fillText(nom, 512, 136); cartel.t.needsUpdate = true;
    b.fillStyle = pintar.color; b.fillRect(0, 0, 1024, 512); b.fillStyle = '#fff'; b.textAlign = 'left'; b.textBaseline = 'alphabetic';
    tipo(b, nom, 700, 900, 62); b.fillText(nom, 56, 100);
    b.font = '800 190px Gabarito, sans-serif'; b.fillText(pintar.n[0], 50, 330); b.font = '800 190px Gabarito, sans-serif'; b.fillText(pintar.n[1], 560, 330);
    b.font = '500 44px Gabarito, sans-serif'; b.globalAlpha = .9; b.fillText('tareas hechas', 56, 410); b.fillText('decisiones tuyas', 566, 410); b.globalAlpha = 1; tv.t.needsUpdate = true;
  }

  return {
    fotos, rubro,
    marca(nombre, color, claro) { pintar.nombre = nombre; pintar.color = color; MARCA.color.set(color); SUAVE.color.set(claro); carteles(); },
    numeros(a, b) { pintar.n = [a, b]; carteles(); },
    hora(h) { horaObj = h; if (op.calma || op.rapido) { horaVista = h; luz(h); } },
    velocidad(v) { vel = v; },
    margen: medir,
    ver(id) { manual = false; foco = id ? P[id] : null; },
    saludar(id) { P[id].saluda = 1.5; },
    llegar() { if (op.calma || op.rapido) return; ids.forEach((id, i) => { P[id].g.position.set(22.6 - (i % 2) * .6, 0, 4 + i * .12); P[id].dest = null; P[id].sentado = false; setTimeout(() => { if (!P[id].dest) ir(P[id], SILLA[id]); }, 250 + i * 260); }); },
    empezar() { ocupados = true; manual = false; },
    terminar() { ocupados = false; foco = null; manual = false; ids.forEach((id) => { cargar(P[id], ''); modo(id, ''); if (P[id].dest !== SILLA[id]) ir(P[id], SILLA[id]); }); },
    trabajar(id, s) { modo(id, 'trabaja', s); return ir(P[id], SILLA[id]); },
    pedirOK(id) { modo(id, 'espera', 'Te necesito'); return ir(P[id], SILLA[id]); },
    listo(id) { modo(id, 'listo'); },
    async pasar(a, b, carga = 'papel') {
      const p = P[a]; cargar(p, carga); foco = p;
      const viene = ir(P[b], SILLA[b]); await ir(p, VISITA[b]); await viene; cargar(p, ''); ir(p, SILLA[a]);
    },
    async despachar() {
      const p = P.stock, g = camioneta; cargar(p, 'caja'); foco = p; g.visible = true;
      const puerta = S(22.1, 4, PI / 2);
      await Promise.all([ir(p, puerta), seguir(1900, (k) => { const e = 1 - (1 - k) ** 3; g.position.z = 13.6 - 9.4 * e; g.scale.setScalar(Math.min(1, k * 6 + .05)); ruedas.forEach((w) => { w.rotation.x = -e * 20; }); })]);
      cargar(p, ''); await seguir(260, (k) => { g.scale.y = 1 - Math.sin(k * PI) * .1; }); ir(p, SILLA.stock);
      seguir(1700, (k) => { const e = k * k; g.position.z = 4.2 - 5 * e; g.scale.setScalar(Math.max(.01, Math.min(1, (1 - k) * 5))); ruedas.forEach((w) => { w.rotation.x = -20 - e * 14; }); }).then(() => { g.visible = false; });
    },
    festejar(color) {
      if (op.calma) return; fiesta = 4.2; pp.length = 0; const cs = [color, '#ffc629', '#ffffff', '#ff6f59', '#3aa6ff'];
      for (let i = 0; i < NP; i++) { pp.push({ x: 5 + Math.random() * 12, y: 3.5 + Math.random() * 2, z: 3 + Math.random() * 9, vx: (Math.random() - .5) * 3, vy: 1 + Math.random() * 3, vz: (Math.random() - .5) * 3, g: 1 + Math.random() * 6 }); papelitos.setColorAt(i, c1.set(cs[i % cs.length])); }
      papelitos.instanceColor.needsUpdate = true; ids.forEach((id) => { if (!P[id].ruta.length) P[id].salta = 1.3 + Math.random() * .7; }); R.salta = 1.4;
    },
  };
}
