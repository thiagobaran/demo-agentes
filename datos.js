// Todo inventado. n = nombre, i = dibujo propio (si no, usa el del rubro), p = precio sin IVA, c = costo, s = stock, min = mínimo, d = ventas por día
const RUBROS = {
  hogar: { color: 'mostaza', t: 'Hogar y deco', cliente: 'Hotel Los Tilos', quien: 'Carla', pedido: [40, 25], para: 'renovar las habitaciones', icono: 'hogar', prod: [
    { n: 'Juego de sábanas 2 plazas', p: 62000, c: 37000, s: 28, min: 20, d: 3 }, { n: 'Toallón de algodón', i: 'tela', p: 24000, c: 13500, s: 140, min: 40, d: 6 },
    { n: 'Almohada viscoelástica', p: 38000, c: 21000, s: 9, min: 25, d: 3 }, { n: 'Manta tejida', i: 'tela', p: 54000, c: 29000, s: 96, min: 15, d: 1 }, { n: 'Acolchado liviano', p: 89000, c: 52000, s: 31, min: 10, d: 2 }] },
  cosmetica: { color: 'fucsia', t: 'Cosmética', cliente: 'Spa Las Acacias', quien: 'Julieta', pedido: [60, 45], para: 'los kits de fin de año', icono: 'cosmetica', prod: [
    { n: 'Sérum de vitamina C', p: 27000, c: 14000, s: 42, min: 30, d: 5 }, { n: 'Crema hidratante', p: 22000, c: 11500, s: 180, min: 50, d: 7 },
    { n: 'Protector solar facial', p: 25000, c: 13000, s: 14, min: 40, d: 7 }, { n: 'Mascarilla de arcilla', p: 16000, c: 7800, s: 210, min: 30, d: 2 }, { n: 'Limpiador en espuma', p: 19000, c: 9600, s: 88, min: 30, d: 4 }] },
  compu: { color: 'cobalto', t: 'Computación', cliente: 'Estudio Barrancas', quien: 'Martín', pedido: [15, 15], para: 'equipar la oficina nueva', icono: 'compu', prod: [
    { n: 'Monitor de 27 pulgadas', p: 310000, c: 236000, s: 8, min: 6, d: 1 }, { n: 'Teclado mecánico', i: 'teclado', p: 88000, c: 58000, s: 46, min: 15, d: 3 },
    { n: 'Disco SSD de 1 TB', p: 119000, c: 87000, s: 7, min: 20, d: 4 }, { n: 'Auriculares con micrófono', i: 'auris', p: 74000, c: 45000, s: 85, min: 15, d: 2 }, { n: 'Mouse inalámbrico', p: 42000, c: 25000, s: 63, min: 20, d: 4 }] },
  bebidas: { color: 'uva', t: 'Vinos y café', cliente: 'Restó La Higuera', quien: 'Nicolás', pedido: [48, 36], para: 'la carta de verano', icono: 'bebidas', prod: [
    { n: 'Malbec reserva', p: 15500, c: 9200, s: 30, min: 36, d: 6 }, { n: 'Café en grano, 1 kg', i: 'cafe', p: 36000, c: 22000, s: 110, min: 30, d: 5 },
    { n: 'Espumante extra brut', p: 14000, c: 8100, s: 12, min: 60, d: 6 }, { n: 'Torrontés', p: 11500, c: 6400, s: 190, min: 30, d: 3 }, { n: 'Caja regalo de 3 botellas', p: 47000, c: 28000, s: 40, min: 15, d: 3 }] },
  ropa: { color: 'tomate', t: 'Indumentaria', cliente: 'Club El Ceibo', quien: 'Florencia', pedido: [50, 30], para: 'vestir al equipo', icono: 'ropa', prod: [
    { n: 'Remera de algodón', p: 26000, c: 12500, s: 34, min: 30, d: 6 }, { n: 'Buzo con capucha', p: 64000, c: 34000, s: 72, min: 20, d: 3 },
    { n: 'Jean recto', p: 79000, c: 42000, s: 11, min: 25, d: 4 }, { n: 'Campera liviana', p: 98000, c: 53000, s: 90, min: 12, d: 1 }, { n: 'Zapatilla urbana', p: 112000, c: 64000, s: 38, min: 15, d: 3 }] },
  mascotas: { color: 'verde', t: 'Mascotas', cliente: 'Guardería Patitas', quien: 'Sofía', pedido: [30, 24], para: 'el mes de enero', icono: 'mascotas', prod: [
    { n: 'Alimento para perro, 15 kg', p: 58000, c: 41000, s: 22, min: 25, d: 5 }, { n: 'Piedras sanitarias', p: 12000, c: 7000, s: 160, min: 40, d: 11 },
    { n: 'Alimento para gato, 7 kg', p: 46000, c: 32000, s: 10, min: 25, d: 4 }, { n: 'Cama mediana', p: 39000, c: 20000, s: 75, min: 10, d: 1 }, { n: 'Correa regulable', p: 17000, c: 8200, s: 55, min: 15, d: 2 }] },
};

// marca = muebles y botones (lleva texto blanco), fondo = lo que rodea a la oficina
const COLORES = {
  mostaza: { t: 'Mostaza', marca: '#8f5600', fondo: '#f6c95c', claro: '#f3c14b' },
  tomate: { t: 'Tomate', marca: '#c2371d', fondo: '#f8ab95', claro: '#ee7f63' },
  fucsia: { t: 'Fucsia', marca: '#b81668', fondo: '#f7b1cf', claro: '#ee7fb0' },
  uva: { t: 'Uva', marca: '#6b33ab', fondo: '#cfb6f0', claro: '#a987dd' },
  cobalto: { t: 'Cobalto', marca: '#2549cc', fondo: '#aec2f8', claro: '#7f9df0' },
  verde: { t: 'Verde', marca: '#0f6d4b', fondo: '#a5d6ba', claro: '#63b48c' },
};

const AREAS = {
  atencion: { dice: 'Leyendo…', t: 'Atención', color: '#2b6fd6', hace: 'Lee los mails y los mensajes, contesta lo que se repite y le pasa cada pedido al área que corresponde.', conecta: 'Mail, WhatsApp e Instagram', pregunta: 'Devolver plata, hacer un cambio o contestar algo que no sabe.' },
  ventas: { dice: 'Haciendo cuentas…', t: 'Ventas', color: '#cf5327', hace: 'Arma los presupuestos con tu lista de precios y vuelve a escribirle al que no contestó.', conecta: 'Lista de precios, tienda online y planillas', pregunta: 'Mandar un presupuesto o dar un descuento.' },
  stock: { dice: 'Contando cajas…', t: 'Stock', color: '#54656d', hace: 'Mira cuánto queda de cada producto y avisa antes de que se termine.', conecta: 'Tienda online, depósito o una planilla', pregunta: 'Corregir una diferencia de stock.' },
  proveedores: { dice: 'Pidiendo precios…', t: 'Proveedores', color: '#9a6417', hace: 'Pide precios, los compara y deja lista la orden de compra.', conecta: 'Mail y listas de precios', pregunta: 'Comprar. Siempre.' },
  facturacion: { dice: 'Preparando…', t: 'Facturación', color: '#6a48bd', hace: 'Prepara las facturas y las notas de crédito con los datos del pedido.', conecta: 'ARCA y tu sistema actual', pregunta: 'Emitir cualquier comprobante.' },
  administracion: { dice: 'Revisando números…', t: 'Administración', color: '#2c7a4b', hace: 'Anota cobros y pagos, recuerda vencimientos y te dice cuánta plata hay disponible.', conecta: 'Mercado Pago, extractos del banco y planillas', pregunta: 'Pagar o reclamarle a un cliente.' },
  marketing: { dice: 'Mirando campañas…', t: 'Marketing', color: '#c03069', hace: 'Mira qué publicidad vende y cuál no, y propone dónde poner la plata.', conecta: 'Publicidad de Meta y Google, y datos de la tienda', pregunta: 'Cambiar lo que gastás en publicidad.' },
  contenido: { dice: 'Escribiendo…', t: 'Contenido', color: '#0c7f86', hace: 'Escribe y arma las publicaciones con los productos que conviene mostrar.', conecta: 'Instagram, mailing y fotos de tus productos', pregunta: 'Publicar.' },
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

// Dibujos de los casos, los rubros y algunos productos
const ICONO = {
  pedido: '<path d="M12 26h76v50H12z"/><path d="m14 30 36 27 36-27" fill="none" stroke="var(--hueco,#fff)" stroke-width="6" stroke-linejoin="round"/>',
  reponer: '<path d="M14 20h72v7H14zM14 50h72v7H14zM14 80h72v7H14z"/><path d="M20 61h18v19H20z"/><path d="M44 61h18v19H44zM20 31h18v19H20z" opacity=".3"/>',
  publicidad: '<path d="M16 42h18l38-20v56L34 58H16z"/><path d="M26 60h12l5 22H32z"/><path d="M80 40c7 5 7 15 0 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  reclamo: '<path d="M14 18h72v48H50L32 84V66H14z"/><path d="M47 26h7v20h-7zM47 52h7v7h-7z" fill="var(--hueco,#fff)"/>',
  cafe: '<path d="M22 38h46v26a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16z"/><path d="M68 44h6a10 10 0 0 1 0 20h-6M36 30c-4-6 4-8 0-14M50 30c-4-6 4-8 0-14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  tela: '<path d="M16 60h68v18H16z"/><path d="M16 41h68v16H16z" opacity=".7"/><path d="M16 22h68v16H16z"/>',
  teclado: '<path d="M8 32h84v38H8z"/><path d="M15 39h8v7h-8zM27 39h8v7h-8zM39 39h8v7h-8zM51 39h8v7h-8zM63 39h8v7h-8zM75 39h10v7H75zM15 52h8v8h-8zM27 52h46v8H27zM77 52h8v8h-8z" fill="var(--a)"/>',
  auris: '<path d="M22 58V48a28 28 0 0 1 56 0v10" fill="none" stroke="currentColor" stroke-width="7"/><path d="M14 54h16v26H14zM70 54h16v26H70z"/>',
  hogar: '<path d="M14 58h72v18H14z"/><path d="M14 44h30v12H14zM22 36h16v7H22z" opacity=".6"/><path d="M10 30h5v50h-5zM85 52h5v28h-5z"/>',
  cosmetica: '<path d="M36 40h28v42H36z"/><path d="M42 28h16v10H42zM46 16h8v11h-8z" opacity=".6"/>',
  compu: '<path d="M14 24h72v44H14z"/><path d="M20 30h60v32H20z" opacity=".35" fill="#fff"/><path d="M44 68h12v9H44zM32 77h36v5H32z"/>',
  bebidas: '<path d="M42 14h16v22l8 12v36H34V48l8-12z"/><path d="M34 56h32v16H34z" opacity=".45" fill="#fff"/>',
  ropa: '<path d="m34 18 8 6h16l8-6 22 14-9 16-9-5v39H30V43l-9 5-9-16z"/>',
  mascotas: '<ellipse cx="50" cy="64" rx="19" ry="15"/><ellipse cx="26" cy="46" rx="7" ry="10"/><ellipse cx="42" cy="32" rx="7" ry="10"/><ellipse cx="59" cy="32" rx="7" ry="10"/><ellipse cx="75" cy="46" rx="7" ry="10"/>',
};
const icono = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">${ICONO[id]}</svg>`;

// El mail ya es público en el portfolio. AVISOS es la función de api/uso.js: le llega un código, nunca el nombre de la empresa.
// Vacío = no avisa. Se completa con la dirección del proyecto de Vercel cuando exista (demo-agentes.vercel.app es de otra persona).
const CONTACTO = 'thiagobaranczuk@gmail.com', AVISOS = '';
