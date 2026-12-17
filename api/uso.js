// Función de Vercel: recibe los avisos de uso de la demo y los pasa a ntfy (que no acepta avisos directos desde páginas web).
// El canal va en la variable NTFY_TEMA_DEMO de Vercel, nunca en el código. Lo lee comercial/demo.py.
const ORIGENES = ['https://thiagobaran.github.io'];
const CASOS = ['pedido', 'reponer', 'publicidad', 'reclamo'];
const AREAS = ['atencion', 'ventas', 'stock', 'proveedores', 'facturacion', 'administracion', 'marketing', 'contenido'];
const TOPE = 30; // avisos por hora y por conexión (aproximado: se cuenta en la memoria de cada instancia)
const cuentas = new Map();

// Arma el aviso de nuevo campo por campo: nada de lo que mande un desconocido pasa tal cual
function validar(d) {
  if (!d || !['uso', 'caso', 'contacto'].includes(d.e) || !/^([0-9a-f]{12})?$/.test(d.id) || !/^[a-z0-9]{1,12}$/.test(d.v)) return null;
  return { e: d.e, id: d.id, v: d.v, c: CASOS.includes(d.c) ? d.c : '', a: Array.isArray(d.a) ? AREAS.filter((x) => d.a.includes(x)) : [] };
}
function pasado(ip, ahora = Date.now()) {
  if (cuentas.size > 5000) cuentas.clear();
  const c = cuentas.get(ip);
  if (!c || ahora - c.t > 3600e3) { cuentas.set(ip, { t: ahora, n: 1 }); return false; }
  return ++c.n > TOPE;
}

module.exports = async (req, res) => {
  const origen = req.headers.origin;
  if (!ORIGENES.includes(origen)) return res.status(403).end();
  res.setHeader('Access-Control-Allow-Origin', origen);
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'POST'); return res.status(204).end(); }
  if (req.method !== 'POST') return res.status(405).end();
  if (pasado(String(req.headers['x-forwarded-for'] || '').split(',')[0])) return res.status(429).end();
  let d = null;
  try { d = validar(typeof req.body === 'string' ? (req.body.length < 600 ? JSON.parse(req.body) : null) : req.body); } catch { /* no era JSON */ }
  if (!d) return res.status(400).end();
  if (!process.env.NTFY_TEMA_DEMO) return res.status(503).end();
  try {
    const r = await fetch(`https://ntfy.sh/${process.env.NTFY_TEMA_DEMO}`, { method: 'POST', body: JSON.stringify(d), signal: AbortSignal.timeout(8000) });
    return res.status(r.ok ? 204 : 502).end();
  } catch { return res.status(502).end(); }
};
