const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  crearSolicitud,
  obtenerMisSolicitudes,
  responderSolicitud
} = require('../controllers/solicitudController');

const {
  verificarToken,
  soloAdoptante,
  soloAngelito
} = require('../middlewares/authMiddleware');

// Enviar solicitud con test de compatibilidad (Solo Adoptante)
router.post(
  '/',
  [
    verificarToken,
    soloAdoptante,
    body('mascotaId').notEmpty().withMessage('El ID de la mascota es obligatorio'),
    body('respuestasTest.tipoVivienda')
      .isIn(['departamento', 'casa_sin_patio', 'casa_con_patio'])
      .withMessage('Tipo de vivienda inválido'),
    body('respuestasTest.tiempoDisponible')
      .isIn(['poco', 'moderado', 'mucho'])
      .withMessage('Tiempo disponible inválido'),
    body('respuestasTest.tieneNinos')
      .isBoolean()
      .withMessage('Debe indicar si tiene niños'),
    body('respuestasTest.tieneOtrasMascotas')
      .isBoolean()
      .withMessage('Debe indicar si tiene otras mascotas'),
    body('respuestasTest.experienciaPrevia')
      .isBoolean()
      .withMessage('Debe indicar si tiene experiencia previa')
  ],
  crearSolicitud
);

// Obtener solicitudes del usuario autenticado (Adoptante o Angelito)
router.get('/mis-solicitudes', verificarToken, obtenerMisSolicitudes);

// Responder una solicitud (Solo Angelito)
router.put(
  '/:id',
  [
    verificarToken,
    soloAngelito,
    body('estado')
      .isIn(['aceptada', 'rechazada'])
      .withMessage('El estado debe ser aceptada o rechazada')
  ],
  responderSolicitud
);

module.exports = router;