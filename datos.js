// Todo inventado. n = nombre, i = dibujo propio (si no, usa el del rubro), p = precio sin IVA, c = costo, s = stock, min = mínimo, d = ventas por día
const RUBROS = {
  hogar: { t: 'Hogar y deco', cliente: 'Hotel Los Tilos', quien: 'Carla', pedido: [40, 25], para: 'renovar las habitaciones', icono: 'hogar', prod: [
    { n: 'Juego de sábanas 2 plazas', p: 62000, c: 37000, s: 28, min: 20, d: 3 }, { n: 'Toallón de algodón', i: 'tela', p: 24000, c: 13500, s: 140, min: 40, d: 6 },
    { n: 'Almohada viscoelástica', p: 38000, c: 21000, s: 9, min: 25, d: 3 }, { n: 'Manta tejida', i: 'tela', p: 54000, c: 29000, s: 96, min: 15, d: 1 }, { n: 'Acolchado liviano', p: 89000, c: 52000, s: 31, min: 10, d: 2 }] },
  cosmetica: { t: 'Cosmética', cliente: 'Spa Las Acacias', quien: 'Julieta', pedido: [60, 45], para: 'los kits de fin de año', icono: 'cosmetica', prod: [
    { n: 'Sérum de vitamina C', p: 27000, c: 14000, s: 42, min: 30, d: 5 }, { n: 'Crema hidratante', p: 22000, c: 11500, s: 180, min: 50, d: 7 },
    { n: 'Protector solar facial', p: 25000, c: 13000, s: 14, min: 40, d: 7 }, { n: 'Mascarilla de arcilla', p: 16000, c: 7800, s: 210, min: 30, d: 2 }, { n: 'Limpiador en espuma', p: 19000, c: 9600, s: 88, min: 30, d: 4 }] },
  compu: { t: 'Computación', cliente: 'Estudio Barrancas', quien: 'Martín', pedido: [15, 15], para: 'equipar la oficina nueva', icono: 'compu', prod: [
    { n: 'Monitor de 27 pulgadas', p: 310000, c: 236000, s: 8, min: 6, d: 1 }, { n: 'Teclado mecánico', i: 'teclado', p: 88000, c: 58000, s: 46, min: 15, d: 3 },
    { n: 'Disco SSD de 1 TB', p: 119000, c: 87000, s: 7, min: 20, d: 4 }, { n: 'Auriculares con micrófono', i: 'auris', p: 74000, c: 45000, s: 85, min: 15, d: 2 }, { n: 'Mouse inalámbrico', p: 42000, c: 25000, s: 63, min: 20, d: 4 }] },
  bebidas: { t: 'Vinos y café', cliente: 'Restó La Higuera', quien: 'Nicolás', pedido: [48, 36], para: 'la carta de verano', icono: 'bebidas', prod: [
    { n: 'Malbec reserva', p: 15500, c: 9200, s: 30, min: 36, d: 6 }, { n: 'Café en grano, 1 kg', i: 'cafe', p: 36000, c: 22000, s: 110, min: 30, d: 5 },
    { n: 'Espumante extra brut', p: 14000, c: 8100, s: 12, min: 60, d: 6 }, { n: 'Torrontés', p: 11500, c: 6400, s: 190, min: 30, d: 3 }, { n: 'Caja regalo de 3 botellas', p: 47000, c: 28000, s: 40, min: 15, d: 3 }] },
  ropa: { t: 'Indumentaria', cliente: 'Club El Ceibo', quien: 'Florencia', pedido: [50, 30], para: 'vestir al equipo', icono: 'ropa', prod: [
    { n: 'Remera de algodón', p: 26000, c: 12500, s: 34, min: 30, d: 6 }, { n: 'Buzo con capucha', p: 64000, c: 34000, s: 72, min: 20, d: 3 },
    { n: 'Jean recto', p: 79000, c: 42000, s: 11, min: 25, d: 4 }, { n: 'Campera liviana', p: 98000, c: 53000, s: 90, min: 12, d: 1 }, { n: 'Zapatilla urbana', p: 112000, c: 64000, s: 38, min: 15, d: 3 }] },
  mascotas: { t: 'Mascotas', cliente: 'Guardería Patitas', quien: 'Sofía', pedido: [30, 24], para: 'el mes de enero', icono: 'mascotas', prod: [
    { n: 'Alimento para perro, 15 kg', p: 58000, c: 41000, s: 22, min: 25, d: 5 }, { n: 'Piedras sanitarias', p: 12000, c: 7000, s: 160, min: 40, d: 11 },
    { n: 'Alimento para gato, 7 kg', p: 46000, c: 32000, s: 10, min: 25, d: 4 }, { n: 'Cama mediana', p: 39000, c: 20000, s: 75, min: 10, d: 1 }, { n: 'Correa regulable', p: 17000, c: 8200, s: 55, min: 15, d: 2 }] },
};

const AREAS = {
  atencion: { t: 'Atención', color: '#2b6fd6', hace: 'Lee los mails y los mensajes, contesta lo que se repite y le pasa cada pedido al área que corresponde.', conecta: 'Mail, WhatsApp e Instagram', pregunta: 'Devolver plata, hacer un cambio o contestar algo que no sabe.' },
  ventas: { t: 'Ventas', color: '#cf5327', hace: 'Arma los presupuestos con tu lista de precios y vuelve a escribirle al que no contestó.', conecta: 'Lista de precios, tienda online y planillas', pregunta: 'Mandar un presupuesto o dar un descuento.' },
  stock: { t: 'Stock', color: '#54656d', hace: 'Mira cuánto queda de cada producto y avisa antes de que se termine.', conecta: 'Tienda online, depósito o una planilla', pregunta: 'Corregir una diferencia de stock.' },
  proveedores: { t: 'Proveedores', color: '#9a6417', hace: 'Pide precios, los compara y deja lista la orden de compra.', conecta: 'Mail y listas de precios', pregunta: 'Comprar. Siempre.' },
  facturacion: { t: 'Facturación', color: '#6a48bd', hace: 'Prepara las facturas y las notas de crédito con los datos del pedido.', conecta: 'ARCA y tu sistema actual', pregunta: 'Emitir cualquier comprobante.' },
  administracion: { t: 'Administración', color: '#2c7a4b', hace: 'Anota cobros y pagos, recuerda vencimientos y te dice cuánta plata hay disponible.', conecta: 'Mercado Pago, extractos del banco y planillas', pregunta: 'Pagar o reclamarle a un cliente.' },
  marketing: { t: 'Marketing', color: '#c03069', hace: 'Mira qué publicidad vende y cuál no, y propone dónde poner la plata.', conecta: 'Publicidad de Meta y Google, y datos de la tienda', pregunta: 'Cambiar lo que gastás en publicidad.' },
  contenido: { t: 'Contenido', color: '#0c7f86', hace: 'Escribe y arma las publicaciones con los productos que conviene mostrar.', conecta: 'Instagram, mailing y fotos de tus productos', pregunta: 'Publicar.' },
};

const PROVEEDORES = [
  { n: 'Distribuidora Norte', f: 1, dias: 5, nota: 'El de siempre' },
  { n: 'Mayorista Sur', f: 0.93, dias: 3, nota: 'Entrega más rápido' },
  { n: 'Importadora Oeste', f: 0.88, dias: 14, nota: 'Más barato, pero tarda' },
];

const CASOS = [
  { id: 'pedido', t: 'llega un pedido grande', s: 'Una empresa escribe por mail' },
  { id: 'reponer', t: 'se termina un producto', s: 'Queda stock para pocos días' },
  { id: 'publicidad', t: 'la publicidad rinde poco', s: 'Hay que decidir dónde gastar' },
  { id: 'reclamo', t: 'un cliente reclama', s: 'Le llegó el producto equivocado' },
];
