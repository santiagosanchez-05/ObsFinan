const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // Bolivia (La Paz) no tiene horario de verano: UTC-4 todo el año.
  // Esto asegura que las fechas se guarden/lean igual sin importar en qué
  // servidor corra el backend (dev local, AlwaysData, Render, etc.).
  timezone: '-04:00',
});

// La opción `timezone` solo afecta cómo mysql2 convierte las fechas de JS. El
// servidor de AlwaysData trabaja en hora de Europa (CET, UTC+1), así que NOW()
// y CURRENT_TIMESTAMP devolvían la hora 5 horas adelantada respecto a Bolivia.
// Cada conexión nueva usa la zona de Bolivia para que ambas cosas coincidan
// (las columnas TIMESTAMP se guardan en UTC y MariaDB las convierte al leer).
pool.pool?.on('connection', (conexion) => {
  conexion.query("SET time_zone = '-04:00'");
});

module.exports = pool;