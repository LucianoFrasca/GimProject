require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando la siembra de datos...');

    // 1. Crear un Usuario (Alumno)
    const userRes = await pool.query(`
      INSERT INTO users (email, password_hash, role) 
      VALUES ('alumno@gym.com', '123456', 'student') 
      RETURNING id
    `);
    const userId = userRes.rows[0].id;
    console.log(`✅ Usuario creado con ID: ${userId}`);

    // 2. Crear un Día de Rutina
    const dayRes = await pool.query(`
      INSERT INTO routine_days (name) VALUES ('Día 1: Pierna Power') RETURNING id
    `);
    const dayId = dayRes.rows[0].id;
    console.log(`✅ Día de rutina creado con ID: ${dayId}`);

    // 3. Crear Ejercicios
    await pool.query(`
      INSERT INTO exercises (name, muscle_group) VALUES 
      ('Sentadilla Libre', 'Piernas'),
      ('Peso Muerto Rumano', 'Isquios'),
      ('Prensa 45', 'Piernas')
    `);
    console.log(`✅ Ejercicios creados`);

    console.log('🚀 ¡Base de datos lista para usar!');
  } catch (err) {
    console.error('❌ Error sembrando datos:', err);
  } finally {
    pool.end();
  }
};

seedDatabase();