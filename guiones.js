// Los cuatro casos. Todos los números salen de las cuentas con datos.js.
// Una pregunta siempre es lo último de su tramo: lo que sigue depende de lo que elijas.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plata = (n) => (Math.round(n) < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('es-AR');
const min = (s) => s[0].toLowerCase() + s.slice(1);
const dias = (n) => (n === 1 ? '1 día' : `${n} días`);
// extra: carga (lo que lleva en la mano el que viene), camion, fiesta
const paso = (a, t, extra) => ({ a, t, ...extra });
const pregunta = (a, titulo, hoja, porque, opciones) => ({ a, titulo, hoja, porque, opciones });
const op = (t, dijo, sigue) => ({ t, dijo, sigue });

const fila = (f) => f.map((c) => `<td>${c}</td>`).join('');
const tabla = (cab, filas, total) => `<table><thead><tr>${cab.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr>${fila(f)}</tr>`).join('')}${total ? `<tr class="total">${fila(total)}</tr>` : ''}</tbody></table>`;
const placa = (r, p, texto) => `<div class="post"><p class="cuenta"><i></i>{{empresa}}</p><div class="foto">${icono(p.i || r.icono)}<b>${esc(p.n)}</b></div><p>${esc(texto)}</p></div>`;

const GUION = {
  pedido(r) {
    const [a, b] = r.prod, [qa, qb] = r.pedido, falta = qa - a.s, sur = PROVEEDORES[1];
    const neto = qa * a.p + qb * b.p, compra = falta * a.c * sur.f;
    const hoja = (d) => {
      const n = neto * (1 - d);
      return tabla(['Producto', 'Importe'], [
        [`${qa} × ${min(a.n)}`, plata(qa * a.p)], [`${qb} × ${min(b.n)}`, plata(qb * b.p)],
        ...(d ? [['Descuento del 5%', plata(-neto * d)]] : []), ['IVA 21%', plata(n * 0.21)],
      ], ['Total', plata(n * 1.21)]);
    };
    const cobro = (d, completo) => {
      const total = neto * (1 - d) * 1.21;
      return [
        paso('facturacion', `Preparó la factura para ${r.cliente} con los datos del presupuesto.`),
        pregunta('facturacion', `¿Emito la factura a ${r.cliente}?`, hoja(d), 'Coincide con el presupuesto que aceptaron. Al emitirla queda registrada en ARCA.', [
          op('Emitila', 'Aprobaste la factura.', [
            paso('administracion', `Anotó que ${r.cliente} tiene que pagar ${plata(total)} y puso un recordatorio para dentro de 7 días.`),
            paso('marketing', `Sumó a ${r.cliente} a la lista de empresas que compran por cantidad, para volver a escribirles.`),
            paso('stock', completo ? 'Tres días después llegó lo que faltaba. Armó el pedido completo y lo despachó.' : 'Armó la primera entrega y la despachó.', { camion: true, fiesta: true })]),
          op('Esperá a que paguen', 'Pediste facturar cuando paguen.', [
            paso('administracion', `Dejó la factura en espera. Avisa apenas entren los ${plata(total)}.`)]),
        ]),
      ];
    };
    const acepta = (d) => [
      paso('ventas', `Le mandó el presupuesto a ${r.quien}.`),
      paso('atencion', `${r.quien} contestó que sí. Acá pasan segundos, en la vida real pueden ser días.`, { fiesta: true }),
      paso('stock', `Reservó lo que hay: ${a.s} de ${min(a.n)} y ${qb} de ${min(b.n)}.`),
      pregunta('proveedores', `¿Compro lo que falta para ${r.cliente}?`,
        tabla(['Orden de compra', 'Importe'], [[`${falta} × ${min(a.n)}<small>${sur.n}, llega en ${dias(sur.dias)}</small>`, plata(compra)]]),
        `Tenés ${a.s} y pidieron ${qa}. ${sur.n} sale ${Math.round((1 - sur.f) * 100)}% menos que tu proveedor de siempre.`, [
          op('Comprá', 'Aprobaste la compra.', [paso('proveedores', `Mandó la orden a ${sur.n}. Llega en ${dias(sur.dias)}.`), ...cobro(d, true)]),
          op('No, entregá lo que hay', 'Preferiste entregar en dos partes.', [paso('atencion', `Le avisó a ${r.quien} que ${falta === 1 ? 'la unidad que falta va' : `las ${falta} unidades que faltan van`} en una segunda entrega.`), ...cobro(d)]),
        ]),
    ];
    return [
      paso('atencion', `Leyó el mail de ${r.quien}, de ${r.cliente}. Quiere ${qa} de ${min(a.n)} y ${qb} de ${min(b.n)} para ${r.para}.`),
      paso('stock', `De ${min(b.n)} alcanza. De ${min(a.n)} hay ${a.s}, faltan ${falta}.`),
      paso('proveedores', `Consultó por las ${falta} unidades que faltan. ${sur.n} las entrega en ${dias(sur.dias)}.`),
      paso('ventas', 'Armó el presupuesto con tu lista de precios.'),
      pregunta('ventas', `¿Le mando este presupuesto a ${r.cliente}?`, hoja(0), `Comprando lo que falta, se entrega completo en ${dias(sur.dias)}.`, [
        op('Mandalo', 'Aprobaste el presupuesto.', acepta(0)),
        op('Con 5% de descuento', 'Pediste un 5% de descuento.', [paso('ventas', `Rehízo el presupuesto. Quedó en ${plata(neto * 0.95 * 1.21)}.`), ...acepta(0.05)]),
        op('Dejalo, lo veo yo', 'Te quedaste con el presupuesto.', [paso('ventas', 'Lo guardó como borrador y no mandó nada.')]),
      ]),
    ];
  },

  reponer(r) {
    const p = r.prod[2], otro = r.prod[3], quedan = Math.floor(p.s / p.d), q = p.min * 2, [norte, sur, oeste] = PROVEEDORES;
    const costo = (v) => q * p.c * v.f, hueco = (v) => Math.max(0, v.dias - quedan);
    const llega = (v) => (hueco(v) ? `${dias(hueco(v))} sin stock` : 'Llega a tiempo');
    const texto = `${otro.n}, con entrega inmediata. Nos quedan ${otro.s} y se puede pedir por la tienda o por mensaje.`;
    const cambio = () => [
      paso('marketing', `Vio que hay una publicación programada de ${min(p.n)}. No conviene mostrar algo que se está terminando.`),
      paso('contenido', `Armó otra con ${min(otro.n)}, que tiene ${otro.s} en stock.`),
      pregunta('contenido', '¿Cambio la publicación de mañana?', placa(r, otro, texto), `Reemplaza a la de ${min(p.n)} hasta que haya mercadería.`, [
        op('Cambiala', 'Aprobaste la publicación nueva.', [paso('contenido', 'La dejó programada para mañana a las 19.')]),
        op('Dejá la que estaba', 'Dejaste la publicación original.', [paso('contenido', 'No cambió nada.')]),
      ]),
    ];
    const compra = (v) => [
      paso('proveedores', `Le mandó la orden a ${v.n}: ${q} unidades por ${plata(costo(v))}.`),
      paso('administracion', `Anotó el pago de ${plata(costo(v))} con vencimiento a 30 días.`), ...cambio(),
    ];
    return [
      paso('stock', `Quedan ${p.s} de ${min(p.n)}. Se venden ${p.d} por día, así que alcanza para ${dias(quedan)}.`),
      paso('proveedores', `Pidió precio por ${q} unidades a tres proveedores y los comparó.`),
      paso('administracion', 'Revisó los pagos del mes. La compra entra si se paga a 30 días.'),
      pregunta('proveedores', `¿A quién le compro ${q} de ${min(p.n)}?`,
        tabla(['Proveedor', 'Total'], PROVEEDORES.map((v) => [`${v.n}<small>Tarda ${dias(v.dias)}. ${llega(v)}</small>`, plata(costo(v))])),
        `Recomienda ${sur.n}. ${oeste.n} es más barata, pero estarías ${dias(hueco(oeste))} sin vender.`, [
          op(`A ${sur.n}`, `Elegiste ${sur.n}.`, compra(sur)),
          op(`A ${norte.n}`, `Elegiste ${norte.n}.`, compra(norte)),
          op('Todavía no compres', 'Frenaste la compra.', [paso('proveedores', 'Guardó los tres precios y no compró nada.'), ...cambio()]),
        ]),
    ];
  },

  publicidad(r) {
    const bien = r.prod[1], mal = r.prod[3], gasto = 210000, dia = gasto / 7, pasa = dia * 0.7;
    const vm = Math.max(1, Math.round((gasto * 0.8) / mal.p)), vb = Math.ceil((gasto * 1.6) / (bien.p - bien.c));
    const queda = (p, v) => v * (p.p - p.c) - gasto;
    const texto = `${bien.n}, de lo más pedido de la tienda. Tenemos ${bien.s} para entregar.`;
    const post = () => [
      paso('contenido', `Preparó una publicación de ${min(bien.n)} para acompañar.`),
      pregunta('contenido', '¿Publico esto hoy a las 19?', placa(r, bien, texto), 'Usa el producto que mejor está vendiendo con publicidad.', [
        op('Publicalo', 'Aprobaste la publicación.', [paso('contenido', 'La dejó programada para hoy a las 19.'), paso('marketing', 'En 7 días te cuenta si funcionó.')]),
        op('No publiques', 'Frenaste la publicación.', [paso('contenido', 'La guardó como borrador.')]),
      ]),
    ];
    return [
      paso('marketing', `Comparó las dos campañas de la semana. Gastaron lo mismo, ${plata(gasto)} cada una.`),
      paso('administracion', 'Le pasó cuánto deja cada producto, descontado lo que te cuesta.'),
      paso('marketing', `La de ${min(mal.n)} pierde plata. La de ${min(bien.n)} gana.`),
      paso('stock', `De ${min(bien.n)} hay ${bien.s}. Alcanza para ${dias(Math.floor(bien.s / bien.d))} al ritmo actual.`),
      pregunta('marketing', `¿Paso ${plata(pasa)} por día a la campaña que gana?`,
        tabla(['Campaña', 'Dejó'], [
          [`${bien.n}<small>${vb} ventas en la semana</small>`, plata(queda(bien, vb))],
          [`${mal.n}<small>${vm === 1 ? '1 venta' : `${vm} ventas`} en la semana</small>`, plata(queda(mal, vm))]]),
        'Es lo que dejaron las ventas, menos el costo del producto y la publicidad. No gastás más, se reparte distinto.', [
          op('Pasalo', 'Aprobaste mover la publicidad.', [paso('marketing', `Dejó ${plata(dia - pasa)} por día en la que pierde y ${plata(dia + pasa)} en la que gana.`), ...post()]),
          op('Pausá la que pierde', 'Pediste pausar la que pierde.', [paso('marketing', `Pausó la de ${min(mal.n)}. Gastás ${plata(dia)} menos por día.`), ...post()]),
          op('Dejá todo igual', 'Dejaste las campañas como están.', [paso('marketing', 'No tocó nada. Vuelve a revisarlo en una semana.')]),
        ]),
    ];
  },

  reclamo(r) {
    const pidio = r.prod[1], llego = r.prod[4], total = pidio.p * 1.21;
    const fin = paso('administracion', 'Sumó el error de armado al resumen de la semana. Si se repite, te avisa.');
    return [
      paso('atencion', `Lucía escribió enojada. Compró ${min(pidio.n)} y le llegó ${min(llego.n)}.`),
      paso('stock', `Revisó el pedido. El error fue al armar el paquete. De ${min(pidio.n)} quedan ${pidio.s}.`),
      paso('administracion', `Confirmó que Lucía pagó ${plata(total)}.`),
      paso('atencion', 'Escribió una respuesta con el cambio resuelto.'),
      pregunta('atencion', '¿Le contesto esto a Lucía?',
        `<p>Hola Lucía, tenés razón, nos equivocamos al armar tu pedido.</p><p>Mañana te llevamos lo que compraste (${min(pidio.n)}) y en la misma visita retiramos lo que te llegó. No tenés que pagar nada.</p>`,
        'Hay stock y el error fue de la empresa, por eso propone el cambio sin cargo.', [
          op('Mandalo', 'Aprobaste el cambio.', [paso('atencion', 'Le mandó la respuesta a Lucía.'), paso('stock', 'Separó el producto correcto y lo mandó. En la misma visita retiran el otro.', { camion: true }), fin]),
          op('Mejor devolvele la plata', 'Elegiste devolver la plata.', [
            paso('atencion', 'Cambió la respuesta: se retira el producto y se devuelve el total.'),
            paso('facturacion', 'Preparó la nota de crédito.'),
            pregunta('facturacion', '¿Emito la nota de crédito y devuelvo la plata?',
              tabla(['Nota de crédito', 'Importe'], [[`1 × ${min(pidio.n)}`, plata(pidio.p)], ['IVA 21%', plata(total - pidio.p)]], ['Total', plata(total)]), 'Anula la factura original por el total.', [
                op('Emitila y devolvé', 'Aprobaste la devolución.', [paso('administracion', `Devolvió ${plata(total)} por el mismo medio de pago.`), paso('atencion', 'Le avisó a Lucía que la plata está en camino.'), fin]),
                op('Esperá el producto', 'Pediste esperar a que vuelva el producto.', [paso('facturacion', 'La dejó lista para cuando llegue.'), paso('atencion', 'Le avisó a Lucía que la devolución sale cuando se retire el producto.'), fin]),
              ])]),
          op('Le contesto yo', 'Te quedaste con la respuesta.', [paso('atencion', 'Te dejó el resumen y el borrador. No mandó nada.')]),
        ]),
    ];
  },
};

// Lo que le podés preguntar a cada uno. Contestan con los mismos datos de los casos.
const CHARLA = {
  atencion: (r) => [
    ['¿Qué te preguntan más?', `Si hay ${min(r.prod[1].n)} y cuánto tarda el envío. Eso lo contesto al toque, a cualquier hora.`],
    ['¿Y si no sabés algo?', 'No invento. Te lo paso a vos con el resumen y sigo con lo demás.']],
  ventas: (r) => [
    [`¿Cuánto sale ${min(r.prod[0].n)}?`, `${plata(r.prod[0].p)} más IVA, ${plata(r.prod[0].p * 1.21)} final. Lo saco de tu lista, así que si la cambiás, yo también cambio.`],
    ['¿Podés hacer descuentos?', 'Puedo proponerlos. El OK lo das vos.']],
  stock: (r) => [
    ['¿Qué se está terminando?', `${r.prod[2].n}. Quedan ${r.prod[2].s} y se venden ${r.prod[2].d} por día. Yo pediría ya.`],
    ['¿De qué hay de más?', `${r.prod[3].n}: hay ${r.prod[3].s}, para ${dias(Math.floor(r.prod[3].s / r.prod[3].d))}. Le avisé a Contenido para que lo muestre.`]],
  proveedores: (r) => [
    ['¿Quién es el más barato?', `${PROVEEDORES[2].n}, pero tarda ${dias(PROVEEDORES[2].dias)}. Si hay apuro conviene ${PROVEEDORES[1].n}.`],
    ['¿Comprás sin preguntarme?', 'Nunca. Te dejo la orden lista y vos decidís.']],
  facturacion: (r) => [
    ['¿Facturás sola?', 'Preparo todo con los datos del pedido. Se emite cuando vos tocás el botón.'],
    ['¿Y si me equivoco?', 'Preparo la nota de crédito y te la muestro antes de hacer nada.']],
  administracion: (r) => [
    [`¿Cuánto me deja ${min(r.prod[0].n)}?`, `${plata(r.prod[0].p - r.prod[0].c)} por unidad, antes de impuestos y gastos. Es el ${Math.round((1 - r.prod[0].c / r.prod[0].p) * 100)}% del precio.`],
    ['¿Quién me debe plata?', `Por ahora nadie. Cuando le factures a ${r.cliente}, lo anoto y te aviso si se atrasa.`]],
  marketing: (r) => [
    ['¿Qué conviene mostrar?', `${r.prod[1].n}. Deja ${plata(r.prod[1].p - r.prod[1].c)} por unidad y hay ${r.prod[1].s} en stock.`],
    ['¿Podés gastar de más?', 'No. Trabajo con el tope que me pongas y cualquier cambio te lo pregunto.']],
  contenido: (r) => [
    [`Escribime algo de ${min(r.prod[3].n)}`, `Va: "${r.prod[3].n}. Nos quedan ${r.prod[3].s} y salen hoy mismo. Pedilo por la tienda o escribinos." Si te gusta, lo programo.`],
    ['¿De dónde sacás las fotos?', 'De las que ya tenés. Si falta alguna, te la pido.']],
};
