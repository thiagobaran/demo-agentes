const $ = (id) => document.getElementById(id);
const url = new URLSearchParams(location.search);
const guardado = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const pideCalma = matchMedia('(prefers-reduced-motion: reduce)').matches; // se respeta, salvo que la persona prenda el movimiento
const calma = pideCalma && guardado('movimiento') !== 'si', rapido = url.has('rapido'); // ?rapido: para probar sin esperar
const propio = (o, k) => (k && Object.hasOwn(o, k) ? k : null);
const ids = Object.keys(AREAS);
const S = {
  rubro: propio(RUBROS, url.get('rubro')) || 'hogar', color: propio(COLORES, url.get('color')), empresa: (url.get('empresa') || '').trim().slice(0, 24),
  turno: 0, pasos: 0, decisiones: 0, ultimo: null, hora: 9, vista: 'inicio', caso: null, hechos: new Set(), vel: 1, pendiente: null, sonido: false, elegidas: new Set(),
};
const R = () => RUBROS[S.rubro];
const empresa = () => S.empresa || 'Tu empresa';
const espera = (ms) => new Promise((ok) => setTimeout(ok, rapido ? 4 : ms / S.vel));

// ---------- Avisos de uso: qué se tocó, sin nombres ni datos de la persona ----------
// ?yo: no avisa más desde este navegador (lo usa Thiago). ?prueba: avisa al servidor local (para probar).
if (url.has('yo')) guardado('yo', 'si');
const canal = url.has('prueba') ? '/api/uso' : AVISOS && location.hostname.endsWith('github.io') && !rapido && guardado('yo') !== 'si' && !navigator.globalPrivacyControl ? AVISOS : null;
const AVISA = AVISOS ? 'Thiago recibe un aviso cuando alguien la usa. ' : '';
$('avisa').textContent = AVISA;
const visita = Math.random().toString(36).slice(2, 10);
const codigo = (async () => {   // el mismo código lo calcula comercial/demo.py con la lista de empresas
  if (!S.empresa || !crypto.subtle) return '';
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(S.empresa.toLowerCase()));
  return [...new Uint8Array(b)].slice(0, 6).map((x) => x.toString(16).padStart(2, '0')).join('');
})();
async function avisarUso(e, extra) {
  if (!canal) return;
  const cuerpo = JSON.stringify({ e, id: await codigo, v: visita, r: S.rubro, ...extra });
  fetch(canal, { method: 'POST', body: cuerpo, keepalive: true }).catch(() => {});
}
addEventListener('pointerdown', () => avisarUso('uso'), { once: true });   // recién al tocar: los robots que abren links no cuentan

const nodo = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const listar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);

document.documentElement.classList.toggle('calma', calma);

// ---------- Escena (si el navegador no puede con el 3D, el celular funciona igual) ----------
const nada = async () => {};
let E = new Proxy({ fotos: {} }, { get: (o, k) => (k === 'then' ? undefined : k in o ? o[k] : nada) });
try {
  const { crearEscena } = await import('./escena.js?v=3');
  await document.fonts?.load('800 40px Gabarito').catch(() => {});
  E = crearEscena($('escena'), $('capa'), AREAS, {
    calma, rapido, margen: () => $('celu').offsetWidth + 48, alTocar: (id) => abrirAgente(id), alPerro: () => tono(520, 780),
    alCambiarLuz: (n) => { document.documentElement.style.setProperty('--noche', `${Math.round(n * 88)}%`); document.body.classList.toggle('noche', n > .55); },
  });
} catch (e) {
  console.warn('Sin 3D:', e);
  $('escena').append(nodo('<p class="sin3d">Este navegador no puede mostrar la oficina en 3D. El celular funciona igual.</p>'));
}

// ---------- Sonido ----------
let audio;
function tono(...fs) {
  if (!S.sonido) return;
  audio ||= new AudioContext();
  fs.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09;
    o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .25);
  });
}

// ---------- Personalizar ----------
function vestir() {
  const c = COLORES[S.color || R().color], st = document.documentElement.style;
  st.setProperty('--marca', c.marca); st.setProperty('--fondo', c.fondo); st.setProperty('--claro', c.claro);
  document.querySelector('meta[name=theme-color]').content = c.fondo;
  E.marca(empresa(), c.marca, c.claro);
  document.querySelectorAll('[data-empresa]').forEach((n) => { n.textContent = empresa(); });
  const q = new URLSearchParams({ rubro: S.rubro });
  if (S.color) q.set('color', S.color);
  if (S.empresa) q.set('empresa', S.empresa);
  if (rapido) q.set('rapido', '1');
  history.replaceState(null, '', '?' + q);
}
function opciones() {
  const radio = (n, k, t, dentro, on) => `<label title="${t}"><input type="radio" name="${n}" value="${k}" ${on ? 'checked' : ''}><span>${dentro}</span></label>`;
  $('rubros').append(...Object.entries(RUBROS).map(([k, r]) => nodo(radio('rubro', k, r.t, `${icono(k)}${r.t}`, k === S.rubro))));
  $('colores').append(...Object.entries(COLORES).map(([k, c]) => nodo(radio('color', k, c.t, `<i style="background:${c.marca}"></i><em>${c.t}</em>`, k === (S.color || R().color)))));
}

// ---------- Celular ----------
const hilo = nodo('<div class="hilo"></div>'), charlas = {};
const foto = (a, clase = '') => `<span class="cara ${clase}" style="--a:${AREAS[a].color}">${E.fotos[a] ? `<img src="${E.fotos[a]}" alt="">` : AREAS[a].t[0]}</span>`;
const abajo = () => { const c = $('cuerpo'); c.scrollTo({ top: c.scrollHeight, behavior: calma || rapido ? 'auto' : 'smooth' }); };
function cabeza(titulo, sub, cara = '') {
  $('cabeza').innerHTML = `<button type="button" class="volver" aria-label="Volver al inicio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>${cara}<div><h2>${titulo}</h2><p>${sub}</p></div>`;
}
function mostrar(v) {
  S.vista = v; $('pie').innerHTML = ''; $('celu').dataset.vista = AREAS[v] ? 'agente' : v;
  if (v === 'inicio') inicio(); else if (v === 'grupo') grupo(); else if (v === 'cierre') cierre(); else agente(v);
}
function inicio() {
  const faltan = CASOS.length - S.hechos.size;
  const saludo = S.hora < 12.5 ? 'Buen día' : S.hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  $('cabeza').innerHTML = `<div><h2 class="grande">${saludo}</h2><p><span data-empresa></span>, ${S.pasos ? `${S.pasos} tareas hechas hoy` : 'tu equipo ya llegó'}</p></div>`;
  $('cuerpo').replaceChildren(nodo(`<div class="inicio">
    ${S.caso ? `<button type="button" class="vivo ${S.pendiente ? 'llama' : ''}" data-ir="grupo"><b>${S.pendiente ? `${AREAS[S.pendiente].t} te necesita` : 'Están trabajando'}</b><span>${S.pendiente ? 'Tocá para decidir' : 'Tocá para ver el chat'}</span></button>` : ''}
    ${calma && !S.caso ? '<button type="button" class="vivo" data-mover><b>Activar movimiento</b><span>Tu dispositivo pide menos animación, por eso la oficina está quieta.</span></button>' : ''}
    <h3>¿Qué pasa si…</h3>
    <div class="casos">${CASOS.map((c) => `<button type="button" data-caso="${c.id}" ${S.caso ? 'disabled' : ''} class="${S.hechos.has(c.id) ? 'hecho' : ''}">${icono(c.id)}<b>${c.t}?</b>${S.hechos.has(c.id) ? '<small>Ya lo viste</small>' : ''}</button>`).join('')}</div>
    ${S.hechos.size && !S.caso ? `<button type="button" class="cerrar" data-ir="cierre">${faltan ? 'Cerrar el día' : 'Cerrar el día y elegir por dónde empezar'}</button>` : ''}
    <h3>Preguntale a alguien</h3>
    <div class="equipo">${ids.map((a) => `<button type="button" data-ag="${a}">${foto(a)}<span>${AREAS[a].t}</span></button>`).join('')}</div>
    <p class="pielegal">No manda, compra ni factura nada. ${AVISA}Hecha por <a href="https://thiago-baranczuk.vercel.app" target="_blank" rel="noopener">Thiago Baranczuk</a></p>
  </div>`));
  $('cuerpo').scrollTop = 0;
  $('cabeza').querySelector('[data-empresa]').textContent = empresa();
}
function grupo() {
  cabeza('Equipo de <span data-empresa></span>', '8 agentes y vos', `<span class="caras">${['ventas', 'stock', 'marketing'].map((a) => foto(a)).join('')}</span>`);
  $('cabeza').querySelector('[data-empresa]').textContent = empresa();
  $('cuerpo').replaceChildren(hilo); abajo();
}
function agente(a) {
  const A = AREAS[a], ps = CHARLA[a](R());
  cabeza(A.t, S.ultimo === a && S.caso ? 'trabajando ahora' : 'en su escritorio', foto(a));
  charlas[a] ||= nodo(`<div class="hilo"><div class="ficha"><p>${A.hace}</p><p><b>Se conecta con</b>${A.conecta}</p><p><b>Te pregunta antes de</b>${A.pregunta}</p></div></div>`);
  $('cuerpo').replaceChildren(charlas[a]);
  $('pie').innerHTML = ps.map(([q], i) => `<button type="button" data-q="${i}">${esc(q)}</button>`).join('');
}
function abrirAgente(a) { E.saludar(a); if (!S.caso) E.ver(a); tono(660); mostrar(a); }
async function contestar(a, i) {
  const [q, r] = CHARLA[a](R())[i], c = charlas[a], b = $('pie').querySelectorAll('button');
  c.append(nodo(`<p class="msj mio">${esc(q)}</p>`)); b.forEach((x) => { x.disabled = true; }); abajo();
  const e = nodo('<p class="msj escribe" aria-label="Escribiendo"><i></i><i></i><i></i></p>'); c.append(e); abajo();
  await espera(900); e.replaceWith(nodo(`<p class="msj">${esc(r)}</p>`)); b.forEach((x) => { x.disabled = false; }); tono(740); if (S.vista === a) abajo();
}
function mensaje(a, html, clase = '') {
  const seguido = hilo.lastElementChild?.dataset.de === a;
  const m = nodo(`<div class="fila ${clase} ${seguido ? 'seguido' : ''}" data-de="${a}" style="--a:${AREAS[a].color}">${foto(a)}<div class="msj">${seguido ? '' : `<b class="de">${AREAS[a].t}</b>`}${html}</div></div>`);
  hilo.append(m); if (S.vista === 'grupo') abajo(); return m;
}
const aviso = (t) => { hilo.append(nodo(`<p class="aviso">${esc(t)}</p>`)); if (S.vista === 'grupo') abajo(); };
const hora = () => { const m = Math.round(S.hora * 60 / 5) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
function pasaElTiempo(h) { S.hora = Math.min(20, S.hora + h); $('reloj').textContent = hora(); E.hora(S.hora); }
const contar = () => E.numeros(S.pasos, S.decisiones);

// ---------- Los casos ----------
function preguntar(p) {
  const hoja = p.hoja.replaceAll('{{empresa}}', esc(empresa()));
  const m = mensaje(p.a, `<strong>${esc(p.titulo)}</strong><div class="hojita">${hoja}</div><p class="porque">${esc(p.porque)}</p><div class="ops">${p.opciones.map((o, i) => `<button type="button" data-op="${i}">${esc(o.t)}</button>`).join('')}</div>`, 'pide');
  S.pendiente = p.a; $('celu').classList.add('suena'); setTimeout(() => $('celu').classList.remove('suena'), 700);
  tono(880, 1170); $('voz').textContent = `${AREAS[p.a].t} pregunta: ${p.titulo}`;
  if (S.vista === 'inicio') inicio(); else if (S.vista !== 'grupo') mostrar('grupo');
  if (S.vista === 'grupo') setTimeout(() => { const c = $('cuerpo'); c.scrollTo({ top: c.scrollTop + m.getBoundingClientRect().top - c.getBoundingClientRect().top - 12, behavior: calma || rapido ? 'auto' : 'smooth' }); }, rapido ? 0 : 60);
  return new Promise((ok) => {
    m.onclick = (e) => {
      const b = e.target.closest('[data-op]'); if (!b) return;
      m.onclick = null; m.classList.remove('pide'); m.classList.add('resuelto');
      m.querySelectorAll('[data-op]').forEach((x) => { x.disabled = true; x.classList.toggle('elegida', x === b); });
      ok(p.opciones[b.dataset.op]);
    };
  });
}
async function correr(pasos, turno) {
  const sigue = () => turno === S.turno;
  let previo = null;
  for (const p of pasos) {
    if (S.ultimo && S.ultimo !== p.a) { E.listo(S.ultimo); await E.pasar(S.ultimo, p.a, previo?.carga); if (!sigue()) return; }
    S.ultimo = p.a; previo = p;
    if (p.opciones) {
      E.pedirOK(p.a);
      const o = await preguntar(p); if (!sigue()) return;
      S.pendiente = null; S.decisiones++; contar(); pasaElTiempo(.1); tono(590, 740);
      hilo.append(nodo(`<p class="msj mio">${esc(o.t)}</p>`)); abajo(); E.listo(p.a);
      await espera(450); if (sigue()) await correr(o.sigue, turno);
      return;
    }
    const llega = E.trabajar(p.a, AREAS[p.a].dice), e = mensaje(p.a, '<span class="escribe" aria-label="Trabajando"><i></i><i></i><i></i></span>');
    await Promise.all([llega, espera(1250)]); if (!sigue()) return;
    S.pasos++; contar(); pasaElTiempo(.22); tono(700);
    e.querySelector('.escribe').replaceWith(nodo(`<span>${esc(p.t)}</span>`)); if (S.vista === 'grupo') abajo();
    if (p.fiesta) { E.festejar(COLORES[S.color || R().color].marca); tono(523, 659, 784, 1046); }
    if (p.camion) await E.despachar();
    await espera(650); if (!sigue()) return;
  }
}
async function empezar(id) {
  const turno = ++S.turno, p0 = S.pasos, d0 = S.decisiones, c = CASOS.find((x) => x.id === id);
  S.caso = id; S.ultimo = null; S.pendiente = null; hilo.replaceChildren(); E.empezar(); document.body.classList.add('ocupado');
  aviso(`${c.t[0].toUpperCase() + c.t.slice(1)}. ${c.s}.`); mostrar('grupo'); personalizar(false);
  await correr(GUION[id](R()), turno); if (turno !== S.turno) return;
  const p = S.pasos - p0, d = S.decisiones - d0, quedan = CASOS.filter((x) => x.id !== id && !S.hechos.has(x.id));
  S.caso = null; S.hechos.add(id); E.terminar(); document.body.classList.remove('ocupado');
  hilo.append(nodo(`<div class="fin"><b>Listo</b><p>Ellos hicieron ${p} tareas. Vos tocaste ${d === 1 ? 'un botón' : `${d} botones`}.</p>${quedan.length ? `<button type="button" data-caso="${quedan[0].id}">¿Y si ${quedan[0].t}?</button>` : '<button type="button" data-ir="cierre">Cerrar el día</button>'}${quedan.length ? '<button type="button" class="otro" data-ir="cierre">Quiero algo así</button>' : '<button type="button" class="otro" data-ir="inicio">Ver todo</button>'}</div>`));
  avisarUso('caso', { c: id });
  $('voz').textContent = 'Terminaron.'; if (S.vista === 'grupo') abajo(); else if (S.vista === 'inicio') inicio();
}
function cierre() {
  S.hora = Math.max(S.hora, 19); pasaElTiempo(.5); E.ver(null);
  cabeza('Cierre del día', `${S.pasos} tareas de ellos, ${S.decisiones} ${S.decisiones === 1 ? 'decisión tuya' : 'decisiones tuyas'}`);
  $('cuerpo').replaceChildren(nodo(`<div class="cierre"><h3>¿Por dónde empezarías en <span data-empresa></span>?</h3><p>Marcá las áreas que hoy te llevan más tiempo.</p>
    <div class="areas">${ids.map((a) => `<button type="button" data-area="${a}" aria-pressed="${S.elegidas.has(a)}" style="--a:${AREAS[a].color}">${foto(a)}${AREAS[a].t}</button>`).join('')}</div>
    <div id="lista" aria-live="polite"></div></div>`));
  $('cuerpo').scrollTop = 0; $('cuerpo').querySelector('[data-empresa]').textContent = empresa(); lista();
}
const textoLista = () => (S.elegidas.size
  ? `Hola Thiago, en ${S.empresa || 'mi empresa'} empezaríamos por: ${listar([...S.elegidas].map((a) => AREAS[a].t.toLowerCase()))}.`
  : `Hola Thiago, vi la demo y quiero saber cómo sería en ${S.empresa || 'mi empresa'}.`);
const enlace = () => `mailto:${CONTACTO}?subject=${encodeURIComponent(`Agentes para ${S.empresa || 'mi empresa'}`)}&body=${encodeURIComponent(textoLista())}`;
function lista() {
  const l = $('lista'); if (!l) return;
  l.innerHTML = `<p class="carta">${esc(textoLista())}</p><a id="escribir" href="${esc(enlace())}">Escribirle a Thiago</a><button type="button" id="copiar">Copiar mensaje</button><p class="nota">Se abre tu mail con esto escrito. Lo mandás vos.</p>`;
}
async function copiar(b) {
  try { await navigator.clipboard.writeText(textoLista()); b.textContent = 'Copiado'; }
  catch { getSelection().selectAllChildren(document.querySelector('.carta')); b.textContent = 'Seleccionado: copialo con tu teclado'; }
}
function cortar() {
  S.turno++; S.caso = S.pendiente = S.ultimo = null; S.pasos = S.decisiones = 0; S.hora = 9; S.hechos.clear(); S.elegidas.clear();
  hilo.replaceChildren(); ids.forEach((a) => delete charlas[a]); E.terminar(); document.body.classList.remove('ocupado'); contar(); pasaElTiempo(0); mostrar('inicio');
}
function personalizar(v) { $('perso').classList.toggle('abierto', v); $('abrir').setAttribute('aria-expanded', v); $('abrir').textContent = v ? 'Cerrar' : 'Personalizar'; }

const mover = () => { guardado('movimiento', calma ? 'si' : 'no'); location.reload(); };

// ---------- Arranque ----------
opciones(); $('nombre').value = S.empresa; vestir(); E.rubro(S.rubro); contar(); mostrar('inicio'); E.llegar();
document.fonts?.ready.then(vestir);
$('nombre').oninput = (e) => { S.empresa = e.target.value.trim(); vestir(); };
$('nombre').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
$('perso').onsubmit = (e) => e.preventDefault();
$('perso').onchange = (e) => {
  if (e.target.name === 'color') { S.color = e.target.value; vestir(); tono(660); return; }
  S.rubro = e.target.value; if (!S.color) $('perso').elements.color.value = R().color;
  vestir(); E.rubro(S.rubro); tono(520, 660); cortar();
};
$('abrir').onclick = () => personalizar(!$('perso').classList.contains('abierto'));
$('ritmo').onclick = (e) => { S.vel = S.vel === 1 ? 2.2 : 1; E.velocidad(S.vel); e.target.setAttribute('aria-pressed', S.vel > 1); };
$('sonido').onclick = (e) => { S.sonido = !S.sonido; e.target.setAttribute('aria-pressed', S.sonido); tono(660, 880); };
$('mover').hidden = !pideCalma;
$('mover').setAttribute('aria-pressed', !calma);
$('mover').onclick = mover;
$('todo').onclick = () => E.ver(null);
$('celu').onclick = (e) => {
  if (e.target.closest('#escribir')) avisarUso('contacto', { a: [...S.elegidas] });
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (b.classList.contains('volver')) { if (!S.caso) E.ver(null); mostrar('inicio'); } else if ('mover' in d) mover(); else if (d.caso) empezar(d.caso); else if (d.ir) mostrar(d.ir); else if (d.ag) abrirAgente(d.ag);
  else if (d.q) contestar(S.vista, +d.q); else if (b.id === 'copiar') { avisarUso('contacto', { a: [...S.elegidas] }); copiar(b); }
  else if (d.area) { if (!S.elegidas.delete(d.area)) S.elegidas.add(d.area); b.setAttribute('aria-pressed', S.elegidas.has(d.area)); E.saludar(d.area); tono(660); lista(); }
};
