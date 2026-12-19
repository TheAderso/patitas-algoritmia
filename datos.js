// Datos ficticios de la clínica veterinaria Patitas, para el ejercicio.
const mascotas = [
  { id: 'M01', nombre: 'Luna', especie: 'Canina', historial: [
    { id: 'C01', fecha: '2026-12-01', motivo: 'Control de rutina', costo: 45000 },
    { id: 'C02', fecha: '2026-12-08', motivo: 'Consulta de seguimiento', costo: 35000 },
    { id: 'C03', fecha: '2026-12-15', motivo: 'Control preventivo', costo: 40000 }
  ]},
  { id: 'M02', nombre: 'Toby', especie: 'Canina', historial: [
    { id: 'C04', fecha: '2026-12-03', motivo: 'Consulta general', costo: 50000 },
    { id: 'C05', fecha: '2026-12-12', motivo: 'Control de rutina', costo: 45000 }
  ]},
  { id: 'M03', nombre: 'Mía', especie: 'Felina', historial: [] }
];

// Llegadas y duración de atención en minutos desde la apertura.
// El orden del arreglo resuelve empates de hora de llegada.
const turnos = [
  { id: 'T01', mascota: 'Luna', llegada: 0, duracion: 10, urgente: false },
  { id: 'T02', mascota: 'Toby', llegada: 2, duracion: 8, urgente: false },
  { id: 'T03', mascota: 'Mía', llegada: 4, duracion: 5, urgente: true },
  { id: 'T04', mascota: 'Rocky', llegada: 4, duracion: 6, urgente: true },
  { id: 'T05', mascota: 'Nala', llegada: 8, duracion: 4, urgente: false },
  { id: 'T06', mascota: 'Coco', llegada: 25, duracion: 3, urgente: true },
  { id: 'T07', mascota: 'Milo', llegada: 45, duracion: 4, urgente: false },
  { id: 'T08', mascota: 'Kira', llegada: 45, duracion: 2, urgente: true }
];

const catalogo = {
  id: 'CAT', nombre: 'Patitas', tipo: 'categoria', hijos: [
    {
      id: 'CAT-C', nombre: 'Consultas', tipo: 'categoria', hijos: [
        { id: 'S01', nombre: 'Consulta general', tipo: 'servicio', precio: 45000 },
        { id: 'S02', nombre: 'Seguimiento', tipo: 'servicio', precio: 35000 }
      ]
    },
    {
      id: 'CAT-B', nombre: 'Bienestar', tipo: 'categoria', hijos: [
        { id: 'S03', nombre: 'Baño', tipo: 'servicio', precio: 30000 },
        { id: 'CAT-B-C', nombre: 'Cuidado', tipo: 'categoria', hijos: [
          { id: 'S04', nombre: 'Corte de uñas', tipo: 'servicio', precio: 15000 }
        ]}
      ]
    },
    {
      id: 'CAT-P', nombre: 'Paquetes', tipo: 'categoria', hijos: [
        { id: 'P01', nombre: 'Visita completa', tipo: 'paquete', hijos: [
          { id: 'S05', nombre: 'Consulta incluida', tipo: 'servicio', precio: 45000 },
          { id: 'P02', nombre: 'Kit de cuidado', tipo: 'paquete', hijos: [
            { id: 'S06', nombre: 'Baño incluido', tipo: 'servicio', precio: 30000 },
            { id: 'S07', nombre: 'Corte de uñas incluido', tipo: 'servicio', precio: 15000 }
          ]}
        ]}
      ]
    }
  ]
};

module.exports = { mascotas, turnos, catalogo };
