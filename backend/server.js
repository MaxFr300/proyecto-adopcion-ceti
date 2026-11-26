require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const conectarDB = require('./config/db');

const app = express();

// Conectar a MongoDB Atlas
conectarDB();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Servir los archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Rutas de la API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/solicitudes', require('./routes/solicitudRoutes'));
app.use('/api/mascotas', require('./routes/mascotaRoutes'));

// Ruta de estado de la API
app.get('/api/status', (req, res) => {
  res.json({ mensaje: 'API de Adopción CETI funcionando correctamente 🐾' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});