const API_AUTH = 'http://localhost:3000/api/auth';

function mostrarAlerta(texto, tipo) {
  const alerta = document.getElementById('mensaje-alerta');
  alerta.textContent = texto;
  alerta.className = `alerta-msg ${tipo === 'exito' ? 'alerta-exito' : 'alerta-error'}`;
}

// --- LÓGICA DE INICIO DE SESIÓN ---
const formLogin = document.getElementById('form-login');
if (formLogin) {
  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const res = await fetch(`${API_AUTH}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        mostrarAlerta(data.mensaje || 'Credenciales incorrectas', 'error');
        return;
      }

      // Guardar sesión en localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('rol', data.usuario.rol);
      localStorage.setItem('nombre', data.usuario.nombre);
      localStorage.setItem('usuarioId', data.usuario.id || data.usuario._id);

      mostrarAlerta('¡Inicio de sesión exitoso! Redirigiendo...', 'exito');

      setTimeout(() => {
        if (data.usuario.rol === 'angelito') {
          window.location.href = 'panel-angelito.html';
        } else {
          window.location.href = 'index.html';
        }
      }, 1000);
    } catch (error) {
      mostrarAlerta('Error de conexión con el servidor.', 'error');
      console.error(error);
    }
  });
}

// --- LÓGICA DE REGISTRO ---
const formRegistro = document.getElementById('form-registro');
if (formRegistro) {
  formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datosUsuario = {
      nombre: document.getElementById('nombre').value.trim(),
      email: document.getElementById('email').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      ubicacion: document.getElementById('ubicacion').value.trim(),
      rol: document.getElementById('rol').value,
      password: document.getElementById('password').value
    };

    try {
      const res = await fetch(`${API_AUTH}/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosUsuario)
      });

      const data = await res.json();

      if (!res.ok) {
        mostrarAlerta(data.mensaje || 'No se pudo completar el registro', 'error');
        return;
      }

      mostrarAlerta('¡Cuenta creada con éxito! Redirigiendo al login...', 'exito');

      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1200);
    } catch (error) {
      mostrarAlerta('Error de conexión con el servidor.', 'error');
      console.error(error);
    }
  });
}