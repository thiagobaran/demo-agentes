const $ = (id) => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const url = new URLSearchParams(location.search);
const ritmo = url.has('rapido') ? 0.02 : 1; // ?rapido: para probar sin esperar
const S = {
  rubro: Object.hasOwn(RUBROS, url.get('rubro')) ? url.get('rubro') : 'hogar',
  empresa: (url.get('empresa') || '').trim().slice(0, 28),
  turno: 0, pasos: 0, pases: 0, decisiones: 0, ultimo: null,
};
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms * ritmo));
const cuarto = (a) => document.querySelector(`[data-area="${a}"]`);
const angosto = () => innerWidth <= 980;

function armar() {
  $('rubro').innerHTML = Object.entries(RUBROS).map(([k, r]) => `<option value="${k}">${r.t}</option>`).join('');
  $('rubro').value = S.rubro;
  $('nombre').value = S.empresa;
  $('casos').innerHTML = CASOS.map((c) => `<button type="button" class="caso" data-caso="${c.id}"><b>${c.t}?</b><small>${c.s}</small></button>`).join('');
  $('cuartos').innerHTML = Object.entries(AREAS).map(([k, a]) => `<button type="button" class="cuarto" data-area="${k}" style="--a:${a.color}"><b>${a.t}</b><span>Libre</span>${dibujo(k)}</button>`).join('');
}
function nombre() {
  $('empresa').textContent = S.empresa || 'tu empresa';
  const q = new URLSearchParams({ rubro: S.rubro });
  if (S.empresa) q.set('empresa', S.empresa);
  if (ritmo !== 1) q.set('rapido', '1');
  history.replaceState(null, '', '?' + q);
}
function estado(a, clase, texto) {
  const c = cuarto(a);
  c.classList.remove('trabajando', 'espera', 'listo');
  if (clase) c.classList.add(clase);
  c.querySelector('span').textContent = texto;
}
function numeros() {
  const t = (n, uno, varios) => `<div><dt>${n === 1 ? uno : varios}</dt><dd>${n}</dd></div>`;
  $('numeros').innerHTML = t(S.pasos, 'tarea de los agentes', 'tareas de los agentes') + t(S.pases, 'pase entre áreas', 'pases entre áreas') + t(S.decisiones, 'decisión tuya', 'decisiones tuyas');
}
function anotar(quien, texto, color) {
  $('registro').querySelector('.nada')?.remove();
  const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
  if (color) li.style.setProperty('--a', color); else li.className = 'vos';
  b.textContent = quien;
  s.textContent = texto;
  li.append(b, s);
  $('registro').prepend(li);
}
function vacio(titulo, texto) {
  $('pantalla').innerHTML = `<div class="vacio"><strong>${titulo}</strong><p>${texto}</p></div>`;
  $('aviso').hidden = true;
}

// Los caños van por el pasillo del medio: horizontal en la compu, vertical en el celular.
function ruta(a, b) {
  const caja = $('edificio').getBoundingClientRect(), g = $('cuartos').getBoundingClientRect();
  const [p, q] = [a, b].map((k) => cuarto(k).getBoundingClientRect());
  const mx = g.left - caja.left + g.width / 2, my = g.top - caja.top + g.height / 2;
  if (getComputedStyle($('cuartos')).gridTemplateColumns.split(' ').length === 2) {
    const x = (r) => (r.left - caja.left < mx ? r.right : r.left) - caja.left, y = (r) => r.top - caja.top + r.height / 2;
    return `M${x(p)} ${y(p)}H${mx}V${y(q)}H${x(q)}`;
  }
  const y = (r) => (r.top - caja.top < my ? r.bottom : r.top) - caja.top, x = (r) => r.left - caja.left + r.width / 2;
  return `M${x(p)} ${y(p)}V${my}H${x(q)}V${y(q)}`;
}
function canos() {
  const k = Object.keys(AREAS);
  $('tubos').innerHTML = k.map((a, i) => `<path class="cano" d="${ruta(a, k[(i + 1) % k.length])}"/>`).join('');
}
async function pase(a, b, turno) {
  S.pases++;
  numeros();
  const nuevo = (t) => document.createElementNS('http://www.w3.org/2000/svg', t), linea = nuevo('path'), bola = nuevo('circle');
  linea.setAttribute('class', 'va');
  linea.setAttribute('d', ruta(a, b));
  bola.setAttribute('r', 7);
  $('tubos').append(linea, bola);
  const largo = linea.getTotalLength(), dura = 750 * ritmo, t0 = performance.now();
  linea.style.strokeDasharray = largo;
  for (let f = 0; f < 1 && turno === S.turno;) {
    f = calma ? 1 : Math.min(1, (performance.now() - t0) / dura);
    const e = f * f * (3 - 2 * f), p = linea.getPointAtLength(largo * e);
    linea.style.strokeDashoffset = largo * (1 - e);
    bola.setAttribute('cx', p.x);
    bola.setAttribute('cy', p.y);
    await new Promise((ok) => setTimeout(ok, 16));
  }
  if (calma) await espera(600);
  linea.remove();
  bola.remove();
}

function preguntar(p) {
  const a = AREAS[p.a];
  $('pantalla').innerHTML = `<p class="quien" style="--a:${a.color}"><i></i>${a.t} te pregunta</p><h3>${esc(p.titulo)}</h3><div class="hojita" style="--a:${a.color}">${p.hoja}</div><p class="porque">${esc(p.porque)}</p><div class="opciones">${p.opciones.map((o, i) => `<button type="button" data-op="${i}">${esc(o.t)}</button>`).join('')}</div>`;
  $('pantalla').scrollTop = 0;
  $('aviso').hidden = false;
  $('reloj').textContent = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
  return new Promise((ok) => {
    $('pantalla').onclick = (e) => {
      const b = e.target.closest('[data-op]');
      if (!b) return;
      $('pantalla').onclick = null;
      ok(p.opciones[b.dataset.op]);
    };
  });
}
const mirarEdificio = () => { if (angosto()) $('edificio').scrollIntoView({ block: 'start' }); };
async function correr(pasos, turno) {
  for (const p of pasos) {
    if (S.ultimo && S.ultimo !== p.a) {
      estado(S.ultimo, 'listo', 'Hizo su parte');
      await pase(S.ultimo, p.a, turno);
      if (turno !== S.turno) return;
    }
    S.ultimo = p.a;
    if (p.opciones) {
      estado(p.a, 'espera', 'Espera tu OK');
      const o = await preguntar(p);
      if (turno !== S.turno) return;
      S.decisiones++;
      numeros();
      anotar('Vos', o.dijo);
      estado(p.a, 'listo', 'Ya le contestaste');
      vacio('Siguen ellos', 'Si necesitan otra decisión tuya, aparece acá.');
      mirarEdificio();
      await correr(o.sigue, turno);
      return;
    }
    estado(p.a, 'trabajando', 'Trabajando');
    await espera(1100);
    if (turno !== S.turno) return;
    S.pasos++;
    numeros();
    anotar(AREAS[p.a].t, p.t, AREAS[p.a].color);
    await espera(1000);
    if (turno !== S.turno) return;
  }
  estado(S.ultimo, 'listo', 'Hizo su parte');
}
function casos(activo) {
  document.querySelectorAll('.caso').forEach((b) => { b.disabled = !!activo; b.classList.toggle('activo', b.dataset.caso === activo); });
}
function libres() { S.ultimo = null; Object.keys(AREAS).forEach((a) => estado(a, '', 'Libre')); }
async function empezar(id) {
  const turno = ++S.turno, p0 = S.pasos, d0 = S.decisiones;
  libres();
  casos(id);
  anotar('Vos', `Elegiste: ${CASOS.find((c) => c.id === id).t}.`);
  vacio('Están trabajando', 'Cuando necesiten una decisión tuya, te llega acá.');
  mirarEdificio();
  await correr(GUION[id](RUBROS[S.rubro]), turno);
  if (turno !== S.turno) return;
  casos();
  const p = S.pasos - p0, d = S.decisiones - d0;
  vacio('Terminaron', `Ellos hicieron ${p} tareas y vos tomaste ${d === 1 ? 'una decisión' : `${d} decisiones`}. Probá otro caso, o repetilo y elegí distinto para ver qué cambia.`);
}
function cero() {
  S.turno++;
  S.pasos = S.pases = S.decisiones = 0;
  libres();
  numeros();
  canos();
  casos();
  $('registro').innerHTML = '<li class="nada">Todavía nada. Elegí un caso de arriba.</li>';
  $('pantalla').onclick = null;
  $('reloj').textContent = '';
  vacio('No hay nada esperando', 'Elegí un caso. Los agentes se pasan el trabajo entre ellos y te preguntan acá antes de mandar, comprar, publicar o facturar.');
}
function ficha(k) {
  const a = AREAS[k];
  $('ventana').style.setProperty('--a', a.color);
  $('ventana-cuerpo').innerHTML = `<h3>${a.t}</h3><p>${a.hace}</p><dl><dt>Se conecta con</dt><dd>${a.conecta}</dd><dt>Te pregunta antes de</dt><dd>${a.pregunta}</dd></dl>`;
  $('ventana').showModal();
}

armar();
nombre();
cero();
$('ajustes').onsubmit = (e) => e.preventDefault();
$('rubro').onchange = (e) => { S.rubro = e.target.value; nombre(); cero(); };
$('nombre').oninput = (e) => { S.empresa = e.target.value.trim(); nombre(); };
$('casos').onclick = (e) => { const b = e.target.closest('.caso'); if (b) empezar(b.dataset.caso); };
$('cuartos').onclick = (e) => { const b = e.target.closest('.cuarto'); if (b) ficha(b.dataset.area); };
$('reiniciar').onclick = cero;
$('aviso').onclick = () => { $('celu').scrollIntoView({ block: 'start' }); $('pantalla').focus({ preventScroll: true }); $('aviso').hidden = true; };
new ResizeObserver(canos).observe($('edificio'));
document.fonts?.ready.then(canos);
