const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { registrarUsuario, loginUsuario } = require('../controllers/authController');

// POST /api/auth/registro
router.post(
  '/registro',
  [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('correo', 'Agrega un correo válido').isEmail(),
    check('password', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
    check('rol', 'El rol debe ser adoptante o angelito').isIn(['adoptante', 'angelito']),
    check('telefono', 'El teléfono es obligatorio').not().isEmpty(),
    check('ubicacion', 'La ubicación es obligatoria').not().isEmpty()
  ],
  registrarUsuario
);

// POST /api/auth/login
router.post(
  '/login',
  [
    check('correo', 'Agrega un correo válido').isEmail(),
    check('password', 'La contraseña es obligatoria').exists()
  ],
  loginUsuario
);

module.exports = router;