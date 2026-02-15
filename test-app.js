// Esto simula lo que haría el celular del alumno
async function enviarEntrenamiento() {
  const datos = {
    userId: 1,        // El ID del usuario que creamos en seed.js
    routineDayId: 1,  // El ID del día de rutina
    duration: 60,
    rpeSession: 8,
    notes: "Me sentí fuerte hoy!",
    sets: [
      { exerciseId: 1, setNumber: 1, reps: 10, weight: 80, rir: 2 },
      { exerciseId: 1, setNumber: 2, reps: 8, weight: 85, rir: 0 }
    ]
  };

  console.log("📱 Enviando datos al servidor...");

  const respuesta = await fetch('http://localhost:3000/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });

  const resultado = await respuesta.json();
  console.log("Servidor respondió:", resultado);
}

enviarEntrenamiento();