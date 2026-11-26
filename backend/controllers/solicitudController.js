const { validationResult } = require('express-validator');
const Solicitud = require('../models/Solicitud');
const Mascota = require('../models/Mascota');

// Algoritmo de cálculo de compatibilidad (RF04)
const calcularCompatibilidad = (requisitos, respuestas) => {
  let puntos = 0;

  // 1. Vivienda vs Espacio requerido (35 puntos)
  const jerarquiaEspacio = {
    departamento: 1,
    casa_sin_patio: 2,
    casa_con_patio: 3
  };
  const nivelVivienda = jerarquiaEspacio[respuestas.tipoVivienda] || 1;
  const nivelRequerido = jerarquiaEspacio[requisitos.espacioRequerido] || 1;

  if (nivelVivienda >= nivelRequerido) {
    puntos += 35;
  } else if (nivelRequerido - nivelVivienda === 1) {
    puntos += 15;
  }

  // 2. Tiempo disponible vs Nivel de energía (30 puntos)
  const jerarquiaTiempo = {
    poco: 1,
    moderado: 2,
    mucho: 3
  };
  const jerarquiaEnergia = {
    bajo: 1,
    medio: 2,
    alto: 3
  };
  const nivelTiempo = jerarquiaTiempo[respuestas.tiempoDisponible] || 1;
  const nivelEnergia = jerarquiaEnergia[requisitos.nivelEnergia] || 1;

  if (nivelTiempo >= nivelEnergia) {
    puntos += 30;
  } else if (nivelEnergia - nivelTiempo === 1) {
    puntos += 15;
  }

  // 3. Convivencia con niños (15 puntos)
  if (!respuestas.tieneNinos || requisitos.conviveConNinos) {
    puntos += 15;
  }

  // 4. Convivencia con otras mascotas (15 puntos)
  if (!respuestas.tieneOtrasMascotas || requisitos.conviveConOtrasMascotas) {
    puntos += 15;
  }

  // 5. Experiencia previa (5 puntos extra)
  if (respuestas.experienciaPrevia) {
    puntos += 5;
  }

  return Math.min(100, puntos);
};

// POST /api/solicitudes - Crear solicitud con test de compatibilidad (Solo Adoptante)
const crearSolicitud = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  try {
    const { mascotaId, respuestasTest, mensajeAdoptante } = req.body;

    // Verificar que la mascota exista y esté disponible
    const mascota = await Mascota.findById(mascotaId);
    if (!mascota) {
      return res.status(404).json({ mensaje: 'Mascota no encontrada' });
    }
    if (mascota.estado !== 'disponible') {
      return res.status(400).json({ mensaje: 'Esta mascota ya no está disponible para adopción' });
    }

    // Evitar que el adoptante envíe múltiples solicitudes pendientes a la misma mascota
    const solicitudExistente = await Solicitud.findOne({
      mascotaId,
      adoptanteId: req.usuario.id,
      estado: 'pendiente'
    });
    if (solicitudExistente) {
      return res.status(400).json({ mensaje: 'Ya tienes una solicitud pendiente para esta mascota' });
    }

    // Calcular compatibilidad (RF04)
    const porcentajeCompatibilidad = calcularCompatibilidad(
      mascota.requisitosCompatibilidad,
      respuestasTest
    );

    const nuevaSolicitud = new Solicitud({
      mascotaId,
      adoptanteId: req.usuario.id,
      angelitoId: mascota.duenoId,
      respuestasTest,
      porcentajeCompatibilidad,
      mensajeAdoptante
    });

    await nuevaSolicitud.save();

    res.status(201).json({
      mensaje: 'Solicitud enviada correctamente',
      porcentajeCompatibilidad,
      solicitud: nuevaSolicitud
    });
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    res.status(500).json({ mensaje: 'Error interno al procesar la solicitud' });
  }
};

// GET /api/solicitudes/mis-solicitudes - Listar solicitudes según rol (RF05 / RF06)
const obtenerMisSolicitudes = async (req, res) => {
  try {
    const filtro =
      req.usuario.rol === 'angelito'
        ? { angelitoId: req.usuario.id }
        : { adoptanteId: req.usuario.id };

    const solicitudes = await Solicitud.find(filtro)
      .populate('mascotaId', 'nombre especie raza imagen ubicacion estado')
      .populate('adoptanteId', 'nombre email telefono ubicacion')
      .populate('angelitoId', 'nombre telefono ubicacion')
      .sort({ createdAt: -1 });

    res.json(solicitudes);
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ mensaje: 'Error al obtener las solicitudes' });
  }
};

// PUT /api/solicitudes/:id - Aceptar o rechazar solicitud (Solo Angelito - RF06)
const responderSolicitud = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  try {
    const { estado } = req.body; // 'aceptada' o 'rechazada'
    const solicitud = await Solicitud.findById(req.params.id);

    if (!solicitud) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }

    // Verificar que el angelito sea el dueño de la publicación
    if (solicitud.angelitoId.toString() !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para responder esta solicitud' });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({ mensaje: 'Esta solicitud ya fue respondida anteriormente' });
    }

    solicitud.estado = estado;
    await solicitud.save();

    // Si se acepta, marcar la mascota como adoptada y rechazar otras solicitudes pendientes
    if (estado === 'aceptada') {
      await Mascota.findByIdAndUpdate(solicitud.mascotaId, { estado: 'adoptado' });
      await Solicitud.updateMany(
        {
          mascotaId: solicitud.mascotaId,
          _id: { $ne: solicitud._id },
          estado: 'pendiente'
        },
        { estado: 'rechazada' }
      );
    }

    res.json({
      mensaje: `Solicitud ${estado} exitosamente`,
      solicitud
    });
  } catch (error) {
    console.error('Error al responder solicitud:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado de la solicitud' });
  }
};

module.exports = {
  crearSolicitud,
  obtenerMisSolicitudes,
  responderSolicitud
};