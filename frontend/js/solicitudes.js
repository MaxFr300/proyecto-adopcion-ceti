const API_URL = 'http://localhost:3000/api';
const token = localStorage.getItem('token');
const rol = localStorage.getItem('rol');
const nombreUsuario = localStorage.getItem('nombre');
const usuarioId = localStorage.getItem('usuarioId');

// Validar sesión activa con las llaves reales de localStorage
if (!token || !rol || !usuarioId) {
  window.location.href = 'login.html';
}

// Ajustar navegación y encabezados según el rol
const nav = document.getElementById('nav-solicitudes');
const titulo = document.getElementById('titulo-panel');
const subtitulo = document.getElementById('subtitulo-panel');

if (rol === 'angelito') {
  titulo.textContent = 'Solicitudes de Adopción Recibidas';
  subtitulo.textContent = 'Evalúa la compatibilidad de los interesados y gestiona sus solicitudes.';
  nav.innerHTML = `
    <span style="font-weight: 600; color: var(--secundario);">Hola, ${nombreUsuario || 'Angelito'}</span>
    <a href="index.html">Ver Catálogo</a>
    <a href="panel-angelito.html" class="btn btn-secundario">Mi Panel</a>
    <button id="btn-cerrar-sesion" class="btn btn-outline">Salir</button>
  `;
} else {
  titulo.textContent = 'Mis Solicitudes Enviadas';
  subtitulo.textContent = 'Da seguimiento a tus postulaciones para adoptar un peludito.';
  nav.innerHTML = `
    <span style="font-weight: 600; color: var(--secundario);">Hola, ${nombreUsuario || 'Adoptante'}</span>
    <a href="index.html">Ver Catálogo</a>
    <button id="btn-cerrar-sesion" class="btn btn-outline">Salir</button>
  `;
}

// Botón cerrar sesión
document.getElementById('btn-cerrar-sesion')?.addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'login.html';
});

async function cargarSolicitudes() {
  const contenedor = document.getElementById('lista-solicitudes');

  try {
    const res = await fetch(`${API_URL}/solicitudes/mis-solicitudes`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();

    if (!res.ok) {
      contenedor.innerHTML = `<p style="color: #dc2626;">${data.mensaje || 'No se pudieron obtener las solicitudes.'}</p>`;
      return;
    }

    const solicitudes = Array.isArray(data) ? data : data.solicitudes || [];

    if (!solicitudes.length) {
      contenedor.innerHTML = `
        <div class="card-solicitud" style="grid-column: 1 / -1; text-align: center; padding: 2.5rem;">
          <p style="color: var(--texto-suave); margin-bottom: 1rem;">Aún no tienes solicitudes registradas.</p>
          ${rol !== 'angelito' ? '<a href="index.html" class="btn btn-primario">Explorar Mascotas</a>' : ''}
        </div>
      `;
      return;
    }

    contenedor.innerHTML = solicitudes
      .map((sol) => {
        const esAngelito = rol === 'angelito';
        const estadoActual = (sol.estado || 'pendiente').toLowerCase();
        const imagenMascota = sol.mascotaId?.imagen || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400';

        const botonesAngelito =
          esAngelito && estadoActual === 'pendiente'
            ? `
              <div class="acciones-solicitud">
                <button onclick="responderSolicitud('${sol._id}', 'aceptada')" class="btn btn-aceptar">Aceptar Adopción</button>
                <button onclick="responderSolicitud('${sol._id}', 'rechazada')" class="btn btn-rechazar">Rechazar</button>
              </div>
            `
            : '';

        const detallesCuerpo = esAngelito
          ? `
            <div class="info-bloque-solicitud">
              <p><strong>Adoptante:</strong> ${sol.adoptanteId?.nombre || 'Usuario'} (${sol.adoptanteId?.telefono || sol.adoptanteId?.correo || 'Sin contacto'})</p>
              <p><strong>Vivienda:</strong> ${formatearTexto(sol.respuestasTest?.tipoVivienda)} &bull; <strong>Tiempo:</strong> ${formatearTexto(sol.respuestasTest?.tiempoDisponible)}</p>
              <p><strong>Niños en casa:</strong> ${sol.respuestasTest?.tieneNinos ? 'Sí' : 'No'} &bull; <strong>Otras mascotas:</strong> ${sol.respuestasTest?.tieneOtrasMascotas ? 'Sí' : 'No'}</p>
              <p style="margin-top: 0.5rem; font-style: italic; color: var(--texto-suave);">"${sol.mensajeAdoptante || 'Sin mensaje adicional'}"</p>
            </div>
          `
          : `
            <div class="info-bloque-solicitud">
              <p><strong>Rescatista (Angelito):</strong> ${sol.angelitoId?.nombre || 'Asignado'}</p>
              <p><strong>Ubicación:</strong> ${sol.mascotaId?.ubicacion || sol.angelitoId?.ubicacion || 'Zona Metropolitana'}</p>
              ${sol.mensajeAdoptante ? `<p style="margin-top: 0.5rem; font-style: italic; color: var(--texto-suave);">Tu mensaje: "${sol.mensajeAdoptante}"</p>` : ''}
            </div>
          `;

        return `
          <article class="card-solicitud">
            <div class="cabecera-card-solicitud">
              <img src="${imagenMascota}" alt="${sol.mascotaId?.nombre || 'Mascota'}" class="thumb-solicitud" />
              <div>
                <h3 style="color: var(--secundario); margin-bottom: 0.25rem;">${sol.mascotaId?.nombre || 'Mascota'}</h3>
                <span style="font-size: 0.85rem; color: var(--texto-suave);">${sol.mascotaId?.especie || ''} ${sol.mascotaId?.tamano ? '• ' + sol.mascotaId.tamano : ''}</span>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin: 0.85rem 0; flex-wrap: wrap; gap: 0.5rem;">
              <span class="badge-compatibilidad" style="margin: 0;">Compatibilidad: <strong>${sol.porcentajeCompatibilidad ?? '--'}%</strong></span>
              <span class="badge-estado estado-${estadoActual}">${estadoActual.toUpperCase()}</span>
            </div>

            ${detallesCuerpo}
            ${botonesAngelito}
          </article>
        `;
      })
      .join('');
  } catch (error) {
    console.error('Error cargando solicitudes:', error);
    contenedor.innerHTML = '<p style="color: #dc2626;">Error de conexión al cargar las solicitudes.</p>';
  }
}

function formatearTexto(valor) {
  if (!valor) return 'No especificado';
  return valor.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

async function responderSolicitud(id, estado) {
  try {
    const res = await fetch(`${API_URL}/solicitudes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ estado })
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.mensaje || 'No se pudo actualizar la solicitud');
      return;
    }

    cargarSolicitudes();
  } catch (error) {
    alert('Error de conexión con el servidor');
  }
}

cargarSolicitudes();