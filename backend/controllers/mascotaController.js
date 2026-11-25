const { validationResult } = require('express-validator');
const Mascota = require('../models/Mascota');

// @desc    Obtener catálogo público de mascotas disponibles con filtros (RF03)
// @route   GET /api/mascotas
// @access  Público
const obtenerMascotas = async (req, res) => {
  try {
    const { especie, tamano, ubicacion } = req.query;
    const filtro = { estado: 'disponible' };

    if (especie) {
      filtro.especie = { $regex: especie, $options: 'i' };
    }
    if (tamano) {
      filtro.tamano = tamano;
    }
    if (ubicacion) {
      filtro.ubicacion = { $regex: ubicacion, $options: 'i' };
    }

    const mascotas = await Mascota.find(filtro)
      .populate('duenoId', 'nombre telefono ubicacion')
      .sort({ createdAt: -1 });

    res.json(mascotas);
  } catch (error) {
    console.error('Error al obtener mascotas:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor al obtener mascotas' });
  }
};

// @desc    Obtener el detalle de una mascota por ID (necesario para vista detalle y test)
// @route   GET /api/mascotas/:id
// @access  Público
const obtenerMascotaPorId = async (req, res) => {
  try {
    const mascota = await Mascota.findById(req.params.id).populate(
      'duenoId',
      'nombre telefono ubicacion'
    );

    if (!mascota) {
      return res.status(404).json({ mensaje: 'Mascota no encontrada' });
    }

    res.json(mascota);
  } catch (error) {
    console.error('Error al obtener mascota por ID:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ mensaje: 'ID de mascota no válido' });
    }
    res.status(500).json({ mensaje: 'Error del servidor al obtener la mascota' });
  }
};

// @desc    Obtener las mascotas publicadas por el angelito autenticado (RF02)
// @route   GET /api/mascotas/mis-mascotas
// @access  Privado (Solo angelito)
const obtenerMisMascotas = async (req, res) => {
  try {
    const mascotas = await Mascota.find({ duenoId: req.usuario.id }).sort({
      createdAt: -1
    });
    res.json(mascotas);
  } catch (error) {
    console.error('Error al obtener mis mascotas:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor al obtener tus mascotas' });
  }
};

// @desc    Publicar una nueva mascota en adopción (RF02)
// @route   POST /api/mascotas
// @access  Privado (Solo angelito)
const crearMascota = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  try {
    const {
      nombre,
      especie,
      raza,
      edad,
      tamano,
      descripcion,
      ubicacion,
      imagen,
      requisitosCompatibilidad
    } = req.body;

    const nuevaMascota = new Mascota({
      nombre,
      especie,
      raza,
      edad,
      tamano,
      descripcion,
      ubicacion,
      imagen,
      requisitosCompatibilidad,
      duenoId: req.usuario.id
    });

    const mascotaGuardada = await nuevaMascota.save();
    res.status(201).json({
      mensaje: 'Mascota publicada exitosamente',
      mascota: mascotaGuardada
    });
  } catch (error) {
    console.error('Error al crear mascota:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor al publicar mascota' });
  }
};

// @desc    Actualizar una mascota existente (RF02)
// @route   PUT /api/mascotas/:id
// @access  Privado (Solo angelito dueño)
const actualizarMascota = async (req, res) => {
  try {
    let mascota = await Mascota.findById(req.params.id);

    if (!mascota) {
      return res.status(404).json({ mensaje: 'Mascota no encontrada' });
    }

    if (mascota.duenoId.toString() !== req.usuario.id) {
      return res
        .status(403)
        .json({ mensaje: 'No tienes permiso para editar esta mascota' });
    }

    mascota = await Mascota.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({
      mensaje: 'Mascota actualizada correctamente',
      mascota
    });
  } catch (error) {
    console.error('Error al actualizar mascota:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor al actualizar mascota' });
  }
};

// @desc    Eliminar una mascota (RF02)
// @route   DELETE /api/mascotas/:id
// @access  Privado (Solo angelito dueño)
const eliminarMascota = async (req, res) => {
  try {
    const mascota = await Mascota.findById(req.params.id);

    if (!mascota) {
      return res.status(404).json({ mensaje: 'Mascota no encontrada' });
    }

    if (mascota.duenoId.toString() !== req.usuario.id) {
      return res
        .status(403)
        .json({ mensaje: 'No tienes permiso para eliminar esta mascota' });
    }

    await mascota.deleteOne();
    res.json({ mensaje: 'Mascota eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar mascota:', error.message);
    res.status(500).json({ mensaje: 'Error del servidor al eliminar mascota' });
  }
};

module.exports = {
  obtenerMascotas,
  obtenerMascotaPorId,
  obtenerMisMascotas,
  crearMascota,
  actualizarMascota,
  eliminarMascota
};