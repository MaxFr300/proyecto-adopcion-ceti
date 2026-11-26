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
      <a href="panel-solicitudes.html">Solicitudes</a>
      <a href="panel-angelito.html" class="btn btn-secundario">Mi Panel</a>
      <button onclick="cerrarSesion()" class="btn btn-outline">Salir</button>
    `;
  } else {
    navMenu.innerHTML = `
      <span>Hola, <strong>${nombre || 'Adoptante'}</strong></span>
      <a href="index.html">Catálogo</a>
      <a href="panel-solicitudes.html">Mis Solicitudes</a>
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
  const rolActual = localStorage.getItem('rol');
  const usuarioIdActual = localStorage.getItem('usuarioId');

  if (lista.length === 0) {
    contenedor.innerHTML = '<p>No hay mascotas registradas con esos filtros por el momento.</p>';
    return;
  }

  contenedor.innerHTML = lista
    .map((mascota) => {
      const imagen = mascota.imagen || 'https://placehold.co/400x300?text=Sin+Foto';
      const estadoClase = mascota.estado === 'disponible' ? 'badge-disponible' : 'badge-proceso';

      // Extraer el ID del dueño (puede venir populado como objeto o como string)
      const idDueno = typeof mascota.duenoId === 'object' && mascota.duenoId !== null
        ? mascota.duenoId._id
        : mascota.duenoId;

      // Validar si el usuario actual es el Angelito dueño de esta publicación
      const esSuPublicacion = rolActual === 'angelito' && String(idDueno) === String(usuarioIdActual);

      const botonEliminar = esSuPublicacion
        ? `
          <button onclick="eliminarMascotaCatalogo('${mascota._id}')" class="btn" style="background-color: #fee2e2; color: #991b1b; width: 100%; margin-top: 0.5rem;">
            Eliminar publicación
          </button>
        `
        : '';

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
              ${mascota.ubicacion ? `• 📍 ${mascota.ubicacion}` : ''}
            </p>
            <p class="card-desc">${mascota.descripcion || 'En busca de un hogar lleno de cariño.'}</p>
            <a href="detalle-mascota.html?id=${mascota._id}" class="btn btn-primario" style="text-align: center;">
              Conocer más
            </a>
            ${botonEliminar}
          </div>
        </article>
      `;
    })
    .join('');
}

// 4. Eliminar publicación propia desde el catálogo
async function eliminarMascotaCatalogo(id) {
  const token = localStorage.getItem('token');
  if (!token) return;

  if (!confirm('¿Seguro que deseas eliminar esta publicación?')) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.mensaje || 'No se pudo eliminar la publicación');
      return;
    }

    cargarMascotas();
  } catch (error) {
    alert('Error de conexión con el servidor');
    console.error(error);
  }
}

// 5. Filtros en tiempo real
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