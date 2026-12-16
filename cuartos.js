// Dibujo de cada cuarto: una persona en su escritorio y lo propio del área en la pared.
const GENTE = {
  atencion: ['#e8b592', '#3a2a22', 'rodete'], ventas: ['#c98d62', '#1f1a18', 'corto'], stock: ['#f0c7a4', '#8a4b22', 'gorra'], proveedores: ['#9c6238', '#17120f', 'rulos'],
  facturacion: ['#f2cdae', '#b8873f', 'largo'], administracion: ['#d9a077', '#77706b', 'corto'], marketing: ['#b87a50', '#2a1c17', 'largo'], contenido: ['#f0c19c', '#a33d2c', 'rulos'],
};
const PELO = {
  corto: '<path d="M113 49c-1-15 27-15 26 0-4-6-21-7-26 0z"/>',
  rodete: '<circle cx="126" cy="31" r="6"/><path d="M112 52c-3-20 31-20 28 0-4-9-23-9-28 0z"/>',
  gorra: '<path d="M112 47c0-16 28-16 28 0z"/><path d="M136 44h14v4h-16z"/>',
  rulos: '<circle cx="115" cy="43" r="6"/><circle cx="121" cy="37" r="7"/><circle cx="130" cy="37" r="7"/><circle cx="137" cy="43" r="6"/>',
  largo: '<path d="M111 70c-5-40 35-40 30 0h-5V50c-6-5-14-5-20 0v20z"/>',
};
const PARED = {
  atencion: '<g class="pa"><path d="M16 22h44v22H32l-8 8v-8h-8z" fill="#fff"/><path d="M34 54h40v18h-6v7l-8-7H34z" fill="var(--a)"/></g><g stroke-linecap="round" stroke-width="3"><path d="M23 30h28M23 37h18" stroke="#b9c6c2"/><path d="M41 63h24" stroke="#fff"/></g>',
  ventas: '<rect x="14" y="18" width="66" height="50" rx="2" fill="#fff"/><g stroke="#b9c6c2" stroke-width="3" stroke-linecap="round"><path d="M21 29h26M21 39h20M21 49h28M21 59h16"/></g><g stroke="var(--a)" stroke-width="3" stroke-linecap="round"><path d="M60 29h12M60 39h12M60 49h12M60 59h12"/></g>',
  stock: '<g fill="#7d8c92"><path d="M10 20h4v80h-4zM84 20h4v80h-4zM10 44h78v4H10zM10 70h78v4H10zM10 96h78v4H10z"/></g><g fill="#c99a5b"><path d="M18 28h18v16H18zM40 24h16v20H40zM20 54h24v16H20zM62 52h18v18H62zM18 80h16v16H18zM38 84h22v12H38z"/></g><g fill="var(--a)"><path d="M25 28h4v16h-4zM46 24h4v20h-4zM30 54h4v16h-4zM69 52h4v18h-4zM47 84h4v12h-4z"/></g>',
  proveedores: '<rect x="12" y="18" width="72" height="50" rx="2" fill="#fff"/><path d="M18 60c10-22 18 4 30-14s18 2 30-20" fill="none" stroke="#b9c6c2" stroke-width="3" stroke-dasharray="5 5"/><g fill="var(--a)"><circle cx="18" cy="60" r="4"/><circle cx="48" cy="46" r="4"/><circle cx="78" cy="26" r="4"/></g>',
  facturacion: '<path d="M18 62h52v26H18z" fill="#7d8c92"/><path d="M26 30h36v34H26z" fill="#fff" class="hoja"/><g stroke="var(--a)" stroke-width="3" stroke-linecap="round"><path d="M32 39h24M32 47h16"/></g><path d="M14 88h60v12H14z" fill="#5c696e"/><circle cx="63" cy="69" r="2.5" fill="#ffc629"/>',
  administracion: '<g fill="#7d8c92"><path d="M14 44h34v56H14z"/></g><g fill="#95a3a8"><path d="M17 47h28v15H17zM17 65h28v15H17zM17 83h28v14H17z"/></g><g fill="#fff"><path d="M27 53h8v3h-8zM27 71h8v3h-8zM27 89h8v3h-8z"/><path d="M56 20h30v32H56z"/></g><path d="M56 20h30v8H56z" fill="var(--a)"/><g fill="#b9c6c2"><path d="M60 32h5v5h-5zM69 32h5v5h-5zM78 32h5v5h-5zM60 42h5v5h-5z"/></g><path d="M69 42h5v5h-5z" fill="var(--a)"/>',
  marketing: '<rect x="12" y="16" width="76" height="54" rx="2" fill="#fff"/><g fill="#b9c6c2"><path d="M20 50h9v14h-9zM34 42h9v22h-9zM62 46h9v18h-9z"/></g><path d="M48 28h9v36h-9z" fill="var(--a)"/><path d="M76 34h6v30h-6z" fill="#b9c6c2"/>',
  contenido: '<g stroke="#5c696e" stroke-width="3" stroke-linecap="round"><path d="M44 62 30 100M44 62l14 38M44 62v38"/></g><path d="M26 40h36v24H26z" fill="#37444a"/><circle cx="44" cy="52" r="8" fill="var(--a)"/><circle cx="44" cy="52" r="3.5" fill="#fff"/><path d="M32 35h12v5H32z" fill="#37444a"/><path d="M72 16h18v22H72z" fill="#fff"/><path d="m74 35 5-8 4 5 2-2 3 5z" fill="var(--a)"/>',
};
function dibujo(id) {
  const [piel, pelo, corte] = GENTE[id];
  const auri = id === 'atencion' ? '<path d="M112 52c-2-20 30-20 28 0" fill="none" stroke="#37444a" stroke-width="3"/><rect x="109" y="49" width="6" height="10" rx="3" fill="#37444a"/><path d="M112 59c1 6 6 7 10 7" fill="none" stroke="#37444a" stroke-width="2"/>' : '';
  return `<svg viewBox="0 0 200 112" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  ${PARED[id]}
  <path d="M104 74h44v34h-44z" fill="#37444a" opacity=".35"/>
  <g class="cuerpo"><path d="M103 100c0-24 8-32 23-32s23 8 23 32z" fill="var(--a)"/><path d="M121 60h10v10c-3 4-7 4-10 0z" fill="${piel}"/>
  <ellipse cx="126" cy="51" rx="12.500" ry="14" fill="${piel}"/><g fill="${pelo}">${PELO[corte]}</g>${auri}
  <g fill="#1d2422"><circle cx="122" cy="53" r="1.500"/><circle cx="131" cy="53" r="1.500"/></g><path d="M123 59c2 2 5 2 7 0" fill="none" stroke="#1d2422" stroke-width="1.300" stroke-linecap="round"/></g>
  <path d="M150 56h34v25h-34z" fill="#26302f"/><path d="M153 59h28v19h-28z" class="pantallita"/><path d="M164 81h6v7h-6z" fill="#26302f"/>
  <g class="manos" fill="${piel}"><circle cx="134" cy="87" r="4"/><circle cx="145" cy="87" r="4"/></g>
  <path d="M96 88h98v5H96z" fill="#8b6a45"/><path d="M101 93h5v19h-5zM184 93h5v19h-5z" fill="#73563a"/></svg>`;
}
const ICONO = {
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
