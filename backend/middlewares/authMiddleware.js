const jwt = require('jsonwebtoken');

// 1. Verificar si el token JWT es válido
const verificarToken = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodificado = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decodificado; // Guarda { id, rol } en la petición
    next();
  } catch (error) {
    res.status(401).json({ mensaje: 'Token inválido o expirado.' });
  }
};

// 2. Restringir acceso solo a usuarios con rol "angelito"
const soloAngelito = (req, res, next) => {
  if (req.usuario.rol !== 'angelito') {
    return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol de Angelito.' });
  }
  next();
};

// 3. Restringir acceso solo a usuarios con rol "adoptante"
const soloAdoptante = (req, res, next) => {
  if (req.usuario.rol !== 'adoptante') {
    return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol de Adoptante.' });
  }
  next();
};

module.exports = { verificarToken, soloAngelito, soloAdoptante };