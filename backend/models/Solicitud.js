const mongoose = require('mongoose');

const solicitudSchema = new mongoose.Schema(
  {
    mascotaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mascota',
      required: true
    },
    adoptanteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },
    angelitoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },
    respuestasTest: {
      tipoVivienda: {
        type: String,
        enum: ['departamento', 'casa_sin_patio', 'casa_con_patio'],
        required: true
      },
      tiempoDisponible: {
        type: String,
        enum: ['poco', 'moderado', 'mucho'],
        required: true
      },
      tieneNinos: {
        type: Boolean,
        required: true
      },
      tieneOtrasMascotas: {
        type: Boolean,
        required: true
      },
      experienciaPrevia: {
        type: Boolean,
        required: true
      }
    },
    porcentajeCompatibilidad: {
      type: Number,
      required: true
    },
    mensajeAdoptante: {
      type: String,
      trim: true
    },
    estado: {
      type: String,
      enum: ['pendiente', 'aceptada', 'rechazada'],
      default: 'pendiente'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Solicitud', solicitudSchema);