require('dotenv').config();
const express = require('express');
const cors = require('cors');
const conectarDB = require('./config/db');

const app = express();

// Conectar a MongoDB Atlas
conectarDB();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/solicitudes', require('./routes/solicitudRoutes'));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de Adopción CETI funcionando correctamente 🐾' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});