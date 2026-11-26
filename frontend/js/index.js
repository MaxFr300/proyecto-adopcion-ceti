const API_URL = 'http://localhost:3000/api/mascotas';
let todasLasMascotas = [];

// 1. Configurar barra de navegación según el usuario logueado
function renderizarMenu() {
  const navMenu = document.getElementById('nav-menu');
  const token = localStorage.getItem('token');
  const rol = localStorage.getItem('rol');
  const nombre = localStorage.getItem('nombre');

  if (!token) {
    navMenu.innerHTML = `
      <a href="index.html">Catálogo</a>
      <a href="login.html" class="btn btn-outline">Iniciar Sesión</a>
      <a href="registro.html" class="btn btn-primario">Registrarse</a>
    `;
  } else if (rol === 'angelito') {
    navMenu.innerHTML = `
      <span>Hola, <strong>${nombre || 'Angelito'}</strong></span>
      <a href="index.html">Catálogo</a>
      <a href="panel-angelito.html" class="btn btn-secundario">Mi Panel</a>
      <button onclick="cerrarSesion()" class="btn btn-outline">Salir</button>
    `;
  } else {
    navMenu.innerHTML = `
      <span>Hola, <strong>${nombre || 'Adoptante'}</strong></span>
      <a href="index.html">Catálogo</a>
      <a href="mis-solicitudes.html">Mis Solicitudes</a>
      <button onclick="cerrarSesion()" class="btn btn-outline">Salir</button>
    `;
  }
}

function cerrarSesion() {
  localStorage.clear();
  window.location.href = 'login.html';
}

// 2. Obtener mascotas del backend
async function cargarMascotas() {
  const contenedor = document.getElementById('catalogo-mascotas');
  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) throw new Error('Error al consultar el catálogo');

    todasLasMascotas = await respuesta.json();
    mostrarMascotas(todasLasMascotas);
  } catch (error) {
    contenedor.innerHTML = `
      <p style="color: #991b1b;">No se pudo conectar con el servidor. Asegúrate de que el backend esté encendido en el puerto 3000.</p>
    `;
    console.error(error);
  }
}

// 3. Dibujar tarjetas en pantalla
function mostrarMascotas(lista) {
  const contenedor = document.getElementById('catalogo-mascotas');

  if (lista.length === 0) {
    contenedor.innerHTML = '<p>No hay mascotas registradas con esos filtros por el momento.</p>';
    return;
  }

  contenedor.innerHTML = lista
    .map((mascota) => {
      const imagen = mascota.foto || 'https://placehold.co/400x300?text=Sin+Foto';
      const estadoClase = mascota.estado === 'disponible' ? 'badge-disponible' : 'badge-proceso';

      return `
        <article class="card-mascota">
          <img src="${imagen}" alt="${mascota.nombre}" />
          <div class="card-body">
            <div class="card-header">
              <h3>${mascota.nombre}</h3>
              <span class="badge ${estadoClase}">${mascota.estado || 'disponible'}</span>
            </div>
            <p class="card-meta">
              ${mascota.especie} • Tamaño ${mascota.tamano} • ${mascota.edad}
            </p>
            <p class="card-desc">${mascota.descripcion || 'En busca de un hogar lleno de cariño.'}</p>
            <a href="detalle-mascota.html?id=${mascota._id}" class="btn btn-primario" style="text-align: center;">
              Conocer más
            </a>
          </div>
        </article>
      `;
    })
    .join('');
}

// 4. Filtros en tiempo real
function aplicarFiltros() {
  const especie = document.getElementById('filtro-especie').value.toLowerCase();
  const tamano = document.getElementById('filtro-tamano').value.toLowerCase();

  const filtradas = todasLasMascotas.filter((m) => {
    const coincideEspecie = !especie || (m.especie && m.especie.toLowerCase() === especie);
    const coincideTamano = !tamano || (m.tamano && m.tamano.toLowerCase() === tamano);
    return coincideEspecie && coincideTamano;
  });

  mostrarMascotas(filtradas);
}

document.getElementById('filtro-especie').addEventListener('change', aplicarFiltros);
document.getElementById('filtro-tamano').addEventListener('change', aplicarFiltros);

// Inicializar
renderizarMenu();
cargarMascotas();