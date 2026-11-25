const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { verificarToken, soloAngelito } = require('../middlewares/authMiddleware');
const {
  obtenerMascotas,
  obtenerMascotaPorId,
  obtenerMisMascotas,
  crearMascota,
  actualizarMascota,
  eliminarMascota
} = require('../controllers/mascotaController');

// Rutas públicas
router.get('/', obtenerMascotas);

// Rutas protegidas (deben ir antes de /:id si tienen ruta fija)
router.get('/mis-mascotas', verificarToken, soloAngelito, obtenerMisMascotas);

// Ruta pública por ID
router.get('/:id', obtenerMascotaPorId);

// Crear, editar y eliminar (Solo angelito autenticado)
router.post(
  '/',
  [
    verificarToken,
    soloAngelito,
    body('nombre', 'El nombre es obligatorio').notEmpty(),
    body('especie', 'La especie es obligatoria').notEmpty(),
    body('edad', 'La edad es obligatoria').notEmpty(),
    body('tamano', 'Tamaño inválido').isIn(['Pequeño', 'Mediano', 'Grande']),
    body('descripcion', 'La descripción es obligatoria').notEmpty(),
    body('ubicacion', 'La ubicación es obligatoria').notEmpty(),
    body('imagen', 'La URL de la imagen es obligatoria').notEmpty(),
    body('requisitosCompatibilidad.espacioRequerido', 'Espacio requerido inválido').isIn([
      'departamento',
      'casa_sin_patio',
      'casa_con_patio'
    ]),
    body('requisitosCompatibilidad.nivelEnergia', 'Nivel de energía inválido').isIn([
      'bajo',
      'medio',
      'alto'
    ])
  ],
  crearMascota
);

router.put('/:id', verificarToken, soloAngelito, actualizarMascota);
router.delete('/:id', verificarToken, soloAngelito, eliminarMascota);

module.exports = router;