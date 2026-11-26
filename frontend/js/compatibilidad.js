const API_URL = 'http://localhost:3000/api';
const params = new URLSearchParams(window.location.search);
const mascotaId = params.get('id');

let mascotaActual = null;

// Replica del algoritmo del servidor para vista previa instantánea (RF04)
function calcularPorcentajeLocal(requisitos, respuestas) {
  let puntos = 0;
  const jerarquiaEspacio = { departamento: 1, casa_sin_patio: 2, casa_con_patio: 3 };
  const jerarquiaTiempo = { poco: 1, moderado: 2, mucho: 3 };
  const jerarquiaEnergia = { bajo: 1, medio: 2, alto: 3 };

  const nivVivienda = jerarquiaEspacio[respuestas.tipoVivienda] || 1;
  const nivReq = jerarquiaEspacio[requisitos.espacioRequerido] || 1;
  if (nivVivienda >= nivReq) puntos += 35;
  else if (nivReq - nivVivienda === 1) puntos += 15;

  const nivTiempo = jerarquiaTiempo[respuestas.tiempoDisponible] || 1;
  const nivEnergia = jerarquiaEnergia[requisitos.nivelEnergia] || 1;
  if (nivTiempo >= nivEnergia) puntos += 30;
  else if (nivEnergia - nivTiempo === 1) puntos += 15;

  if (!respuestas.tieneNinos || requisitos.conviveConNinos) puntos += 15;
  if (!respuestas.tieneOtrasMascotas || requisitos.conviveConOtrasMascotas) puntos += 15;
  if (respuestas.experienciaPrevia) puntos += 5;

  return Math.min(100, puntos);
}

function leerRespuestasFormulario() {
  return {
    tipoVivienda: document.getElementById('tipoVivienda').value,
    tiempoDisponible: document.getElementById('tiempoDisponible').value,
    tieneNinos: document.getElementById('tieneNinos').value === 'true',
    tieneOtrasMascotas: document.getElementById('tieneOtrasMascotas').value === 'true',
    experienciaPrevia: document.getElementById('experienciaPrevia').value === 'true'
  };
}

function actualizarVistaPrevia() {
  if (!mascotaActual) return;
  const respuestas = leerRespuestasFormulario();
  const porcentaje = calcularPorcentajeLocal(mascotaActual.requisitosCompatibilidad, respuestas);
  document.getElementById('porcentaje-preview').textContent = `${porcentaje}%`;
}

async function cargarDetalleMascota() {
  const contenedor = document.getElementById('ficha-mascota');
  if (!mascotaId) {
    contenedor.innerHTML = '<p>No se especificó ninguna mascota.</p>';
    return;
  }

  try {
    const res = await fetch(`${API_URL}/mascotas/${mascotaId}`);
    if (!res.ok) throw new Error('Mascota no encontrada');
    mascotaActual = await res.json();

    contenedor.innerHTML = `
      <img src="${mascotaActual.imagen}" alt="${mascotaActual.nombre}" class="foto-detalle" />
      <div class="info-detalle">
        <h1>${mascotaActual.nombre}</h1>
        <p><strong>Especie / Raza:</strong> ${mascotaActual.especie} - ${mascotaActual.raza}</p>
        <p><strong>Edad / Tamaño:</strong> ${mascotaActual.edad} | ${mascotaActual.tamano}</p>
        <p><strong>Ubicación:</strong> ${mascotaActual.ubicacion}</p>
        <p>${mascotaActual.descripcion}</p>
        <ul>
          <li>Espacio ideal: ${mascotaActual.requisitosCompatibilidad.espacioRequerido}</li>
          <li>Nivel de energía: ${mascotaActual.requisitosCompatibilidad.nivelEnergia}</li>
          <li>Convive con niños: ${mascotaActual.requisitosCompatibilidad.conviveConNinos ? 'Sí' : 'No'}</li>
          <li>Convive con otras mascotas: ${mascotaActual.requisitosCompatibilidad.conviveConOtrasMascotas ? 'Sí' : 'No'}</li>
        </ul>
      </div>
    `;

    // Mostrar el test solo si hay sesión activa con rol adoptante
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    if (token && usuario && usuario.rol === 'adoptante' && mascotaActual.estado === 'disponible') {
      document.getElementById('seccion-test').classList.remove('oculto');
      actualizarVistaPrevia();
    }
  } catch (error) {
    contenedor.innerHTML = `<p>Error al cargar la mascota: ${error.message}</p>`;
  }
}

document.getElementById('form-compatibilidad')?.addEventListener('change', actualizarVistaPrevia);

document.getElementById('form-compatibilidad')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('token');
  const alerta = document.getElementById('mensaje-estado');

  try {
    const res = await fetch(`${API_URL}/solicitudes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        mascotaId,
        respuestasTest: leerRespuestasFormulario(),
        mensajeAdoptante: document.getElementById('mensajeAdoptante').value.trim()
      })
    });

    const data = await res.json();
    if (!res.ok) {
      alerta.textContent = data.mensaje || 'Error al enviar la solicitud';
      return;
    }

    alerta.textContent = `¡Solicitud enviada! Tu compatibilidad registrada fue del ${data.porcentajeCompatibilidad}%.`;
    setTimeout(() => {
      window.location.href = 'panel-solicitudes.html';
    }, 1500);
  } catch (error) {
    alerta.textContent = 'Error de conexión con el servidor.';
  }
});

cargarDetalleMascota();