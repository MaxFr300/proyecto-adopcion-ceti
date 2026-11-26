const API_MASCOTAS = 'http://localhost:3000/api/mascotas';
const token = localStorage.getItem('token');
const rol = localStorage.getItem('rol');
const nombreUsuario = localStorage.getItem('nombre');
const usuarioId = localStorage.getItem('usuarioId');

// 1. Proteger ruta: solo acceso a usuarios con rol 'angelito'
if (!token || rol !== 'angelito') {
  window.location.href = 'login.html';
}

document.getElementById('saludo-angelito').innerHTML = `Hola, <strong>${nombreUsuario || 'Angelito'}</strong>`;

document.getElementById('btn-cerrar-sesion').addEventListener('click', () => {
  localStorage.clear();
  window.location.href = 'login.html';
});

function mostrarMensaje(texto, tipo) {
  const box = document.getElementById('mensaje-panel');
  box.textContent = texto;
  box.className = `alerta-msg ${tipo === 'exito' ? 'alerta-exito' : 'alerta-error'}`;
  setTimeout(() => {
    box.className = 'alerta-msg';
  }, 4000);
}

// 2. Registrar nueva mascota (POST /api/mascotas)
document.getElementById('form-mascota').addEventListener('submit', async (e) => {
  e.preventDefault();

  const nuevaMascota = {
    nombre: document.getElementById('nombre').value.trim(),
    especie: document.getElementById('especie').value,
    raza: document.getElementById('raza').value.trim() || 'Mestizo',
    tamano: document.getElementById('tamano').value,
    edad: document.getElementById('edad').value.trim(),
    ubicacion: document.getElementById('ubicacion').value.trim(),
    imagen: document.getElementById('imagen').value.trim(),
    descripcion: document.getElementById('descripcion').value.trim(),
    requisitosCompatibilidad: {
      espacioRequerido: document.getElementById('espacioRequerido').value,
      nivelEnergia: document.getElementById('nivelEnergia').value,
      conviveConNinos: document.getElementById('conviveConNinos').value === 'true',
      conviveConOtrasMascotas: document.getElementById('conviveConOtrasMascotas').value === 'true'
    }
  };

  try {
    const res = await fetch(API_MASCOTAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(nuevaMascota)
    });

    const data = await res.json();

    if (!res.ok) {
      mostrarMensaje(data.mensaje || 'Error al registrar la mascota', 'error');
      return;
    }

    mostrarMensaje('¡Mascota publicada exitosamente!', 'exito');
    e.target.reset();
    cargarMascotasPanel();
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor.', 'error');
    console.error(error);
  }
});

// 3. Cargar únicamente las mascotas del angelito logueado
async function cargarMascotasPanel() {
  const contenedor = document.getElementById('lista-mis-mascotas');

  try {
    const res = await fetch(`${API_MASCOTAS}/mis-mascotas`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const mascotas = await res.json();

    if (!res.ok) {
      contenedor.innerHTML = `<p style="color: #991b1b;">${mascotas.mensaje || 'Error al cargar tus mascotas.'}</p>`;
      return;
    }

    // Filtro estricto por dueño (sin fallback que deje pasar publicaciones ajenas)
    const misMascotas = mascotas.filter((m) => {
      const rawDueno = m.duenoId || m.angelitoId || m.usuarioId || m.angelito;
      const idDueno = typeof rawDueno === 'object' && rawDueno !== null ? rawDueno._id : rawDueno;
      return Boolean(idDueno) && String(idDueno) === String(usuarioId);
    });

    if (misMascotas.length === 0) {
      contenedor.innerHTML = '<p>Aún no has publicado ninguna mascota. ¡Usa el formulario de arriba para agregar la primera!</p>';
      return;
    }

    contenedor.innerHTML = misMascotas
      .map((m) => {
        const imagen = m.imagen || 'https://placehold.co/400x300?text=Sin+Foto';
        const claseEstado = m.estado === 'disponible' ? 'badge-disponible' : 'badge-proceso';
        const energia = m.requisitosCompatibilidad?.nivelEnergia || m.nivelEnergia || 'media';

        return `
          <article class="card-mascota">
            <img src="${imagen}" alt="${m.nombre}" />
            <div class="card-body">
              <div class="card-header">
                <h3>${m.nombre}</h3>
                <span class="badge ${claseEstado}">${m.estado || 'disponible'}</span>
              </div>
              <p class="card-meta">${m.especie} • ${m.tamano} • ${m.edad} • Energía: ${energia}</p>
              <p class="card-desc">${m.descripcion}</p>

              <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                <select onchange="cambiarEstado('${m._id}', this.value)" style="padding: 0.45rem; border-radius: 6px; border: 1px solid var(--borde);">
                  <option value="disponible" ${m.estado === 'disponible' ? 'selected' : ''}>Estado: Disponible</option>
                  <option value="en proceso" ${m.estado === 'en proceso' ? 'selected' : ''}>Estado: En proceso</option>
                  <option value="adoptada" ${m.estado === 'adoptada' ? 'selected' : ''}>Estado: Adoptada</option>
                </select>

                <button onclick="eliminarMascota('${m._id}')" class="btn" style="background-color: #fee2e2; color: #991b1b; width: 100%;">
                  Eliminar publicación
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  } catch (error) {
    contenedor.innerHTML = '<p style="color: #991b1b;">Error al cargar las mascotas.</p>';
    console.error(error);
  }
}

// 4. Actualizar estado de mascota (PUT /api/mascotas/:id)
async function cambiarEstado(id, nuevoEstado) {
  try {
    const res = await fetch(`${API_MASCOTAS}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ estado: nuevoEstado })
    });

    if (!res.ok) {
      mostrarMensaje('No se pudo actualizar el estado.', 'error');
      return;
    }

    mostrarMensaje(`Estado actualizado a "${nuevoEstado}"`, 'exito');
    cargarMascotasPanel();
  } catch (error) {
    mostrarMensaje('Error de conexión al actualizar.', 'error');
  }
}

// 5. Eliminar mascota (DELETE /api/mascotas/:id)
async function eliminarMascota(id) {
  if (!confirm('¿Seguro que deseas eliminar esta publicación?')) return;

  try {
    const res = await fetch(`${API_MASCOTAS}/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      mostrarMensaje('No se pudo eliminar la mascota.', 'error');
      return;
    }

    mostrarMensaje('Publicación eliminada.', 'exito');
    cargarMascotasPanel();
  } catch (error) {
    mostrarMensaje('Error de conexión al eliminar.', 'error');
  }
}

cargarMascotasPanel();