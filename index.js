require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(express.json()); // Importante para entender JSON
app.use(cors());

// Conexión a Base de Datos
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('🏋️‍♂️ API del Gym funcionando correctamente');
});

// 📌 RUTA PRINCIPAL: Guardar Entrenamiento
app.post('/api/workouts', async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { userId, routineDayId, duration, rpeSession, notes, sets } = req.body;

    // Iniciar transacción (Todo o nada)
    await client.query('BEGIN');

    // 1. Guardar la sesión (Workout)
    const workoutRes = await client.query(
      `INSERT INTO workouts (user_id, routine_day_id, duration_minutes, rpe_session, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [userId, routineDayId, duration, rpeSession, notes]
    );
    const workoutId = workoutRes.rows[0].id;

    // 2. Guardar cada serie (Sets)
    for (const set of sets) {
      await client.query(
        `INSERT INTO workout_sets (workout_id, exercise_id, set_number, reps_performed, weight_kg, actual_rir)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [workoutId, set.exerciseId, set.setNumber, set.reps, set.weight, set.rir]
      );
    }

    await client.query('COMMIT'); // Confirmar cambios
    
    console.log(`✅ Entrenamiento guardado! ID: ${workoutId}`);
    res.status(201).json({ success: true, workoutId });

  } catch (err) {
    await client.query('ROLLBACK'); // Deshacer si hay error
    console.error('Error guardando:', err);
    res.status(500).json({ error: 'Error al guardar entrenamiento' });
  } finally {
    client.release();
  }
});
// GET /api/routines/student/:id
// Obtiene la rutina activa de un alumno
app.get('/api/routines/student/:userId', async (req, res) => {
  const client = await pool.connect();
  try {
    const { userId } = req.params;

    // 1. Buscamos la rutina activa
    const routineQuery = `
      SELECT r.id, r.name, r.goal 
      FROM routines r 
      WHERE r.student_id = $1 AND r.is_active = TRUE
      LIMIT 1
    `;
    const routineRes = await client.query(routineQuery, [userId]);
    
    if (routineRes.rows.length === 0) {
      return res.status(404).json({ message: "No tienes rutina activa." });
    }
    const routine = routineRes.rows[0];

    // 2. Buscamos los días de esa rutina
    const daysQuery = `
      SELECT id, day_name, order_index 
      FROM routine_days 
      WHERE routine_id = $1 
      ORDER BY order_index ASC
    `;
    const daysRes = await client.query(daysQuery, [routine.id]);
    
    // 3. Para cada día, buscamos sus ejercicios (Esto se puede optimizar con JOINs, pero así es más didáctico)
    const daysWithExercises = await Promise.all(daysRes.rows.map(async (day) => {
      const exercisesQuery = `
        SELECT re.id, e.name, re.sets, re.reps_range, re.target_rir, re.rest_seconds, re.notes
        FROM routine_exercises re
        JOIN exercises e ON re.exercise_id = e.id
        WHERE re.routine_day_id = $1
        ORDER BY re.order_index ASC
      `;
      const exRes = await client.query(exercisesQuery, [day.id]);
      return { ...day, exercises: exRes.rows };
    }));

    res.json({
      routineName: routine.name,
      days: daysWithExercises
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo rutina" });
  } finally {
    client.release();
  }
});
// Iniciar servidor
app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});