const API_URL = 'http://localhost:3000/api';
const token = localStorage.getItem('token');
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

if (!token || !usuario) {
  window.location.href = 'login.html';
}

async function cargarSolicitudes() {
  const contenedor = document.getElementById('lista-solicitudes');
  const titulo = document.getElementById('titulo-panel');

  titulo.textContent =
    usuario.rol === 'angelito' ? 'Solicitudes Recibidas' : 'Mis Solicitudes Enviadas';

  try {
    const res = await fetch(`${API_URL}/solicitudes/mis-solicitudes`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const solicitudes = await res.json();

    if (!solicitudes.length) {
      contenedor.innerHTML = '<p>Aún no tienes solicitudes registradas.</p>';
      return;
    }

    contenedor.innerHTML = solicitudes
      .map((sol) => {
        const esAngelito = usuario.rol === 'angelito';
        const botonesAngelito =
          esAngelito && sol.estado === 'pendiente'
            ? `
              <div class="acciones-solicitud">
                <button onclick="responderSolicitud('${sol._id}', 'aceptada')" class="btn-aceptar">Aceptar</button>
                <button onclick="responderSolicitud('${sol._id}', 'rechazada')" class="btn-rechazar">Rechazar</button>
              </div>
            `
            : '';

        const infoExtra = esAngelito
          ? `
            <p><strong>Adoptante:</strong> ${sol.adoptanteId?.nombre} (${sol.adoptanteId?.telefono})</p>
            <p><strong>Vivienda:</strong> ${sol.respuestasTest.tipoVivienda} | <strong>Tiempo:</strong> ${sol.respuestasTest.tiempoDisponible}</p>
            <p><strong>Mensaje:</strong> ${sol.mensajeAdoptante || 'Sin mensaje'}</p>
          `
          : `<p><strong>Angelito:</strong> ${sol.angelitoId?.nombre} (${sol.angelitoId?.ubicacion})</p>`;

        return `
          <article class="card-solicitud">
            <h3>${sol.mascotaId?.nombre || 'Mascota'} (${sol.mascotaId?.especie || ''})</h3>
            <span class="badge-compatibilidad">Compatibilidad: ${sol.porcentajeCompatibilidad}%</span>
            <span class="badge-estado estado-${sol.estado}">${sol.estado.toUpperCase()}</span>
            ${infoExtra}
            ${botonesAngelito}
          </article>
        `;
      })
      .join('');
  } catch (error) {
    contenedor.innerHTML = '<p>Error al cargar las solicitudes.</p>';
  }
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