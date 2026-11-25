const mongoose = require('mongoose');

const mascotaSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    especie: {
      type: String,
      required: true,
      trim: true
    },
    raza: {
      type: String,
      default: 'Mestizo',
      trim: true
    },
    edad: {
      type: String,
      required: true
    },
    tamano: {
      type: String,
      enum: ['Pequeño', 'Mediano', 'Grande'],
      required: true
    },
    descripcion: {
      type: String,
      required: true
    },
    ubicacion: {
      type: String,
      required: true,
      trim: true
    },
    imagen: {
      type: String,
      required: true
    },
    estado: {
      type: String,
      enum: ['disponible', 'en_proceso', 'adoptado'],
      default: 'disponible'
    },
    requisitosCompatibilidad: {
      espacioRequerido: {
        type: String,
        enum: ['departamento', 'casa_sin_patio', 'casa_con_patio'],
        required: true
      },
      nivelEnergia: {
        type: String,
        enum: ['bajo', 'medio', 'alto'],
        required: true
      },
      conviveConNinos: {
        type: Boolean,
        default: true
      },
      conviveConOtrasMascotas: {
        type: Boolean,
        default: true
      }
    },
    duenoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mascota', mascotaSchema);