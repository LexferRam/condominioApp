export const TIPOS_CARTELERA = {
  comunicados: { id: 'comunicados', label: 'Comunicados', color: '#0369A1', fondo: '#E0F2FE' },
  eventos: { id: 'eventos', label: 'Eventos', color: '#9A6700', fondo: '#F5EBE0' },
  jornadas: { id: 'jornadas', label: 'Jornadas', color: '#0F766E', fondo: '#CCFBF1' },
};

export const ESTADOS_CARTELERA = {
  Importante: { color: '#C62828', fondo: '#FDECEA' },
  Vigente: { color: '#1E7E34', fondo: '#E6F4EA' },
  Confirmado: { color: '#0369A1', fondo: '#E0F2FE' },
  Próximo: { color: '#9A6700', fondo: '#F5EBE0' },
  Programada: { color: '#6D28D9', fondo: '#EDE9FE' },
};

export const COMUNICADOS = [
  {
    id: 'agua',
    titulo: 'Corte de agua programado',
    dia: '22',
    mes: 'DIC',
    fecha: '22 de diciembre',
    detalle: '8:00 a 14:00 · Todo el edificio',
    texto: 'Se vacía el tanque para mantenimiento. Llena recipientes con anticipación.',
    estado: 'Importante',
  },
  {
    id: 'piscina',
    titulo: 'Horario de piscina en temporada',
    dia: '20',
    mes: 'DIC',
    fecha: 'Desde el 20 de diciembre',
    detalle: '8:00 a 20:00 · Piscina',
    texto: 'Los niños entran con un adulto. No se permite comida dentro del área mojada.',
    estado: 'Vigente',
  },
  {
    id: 'visitas',
    titulo: 'Estacionamiento de visitas',
    dia: '18',
    mes: 'DIC',
    fecha: '18 de diciembre',
    detalle: 'Puestos marcados · Planta baja',
    texto: 'Los puestos marcados son para visitas y el tiempo máximo es de 4 horas.',
    estado: 'Vigente',
  },
];

export const EVENTOS = [
  {
    id: 'asamblea',
    titulo: 'Asamblea ordinaria',
    dia: '20',
    mes: 'DIC',
    fecha: 'Sábado 20 de diciembre',
    detalle: '10:00 · Salón de usos múltiples',
    texto: 'Presupuesto del próximo año y elección de la junta. Lleva tu documento.',
    estado: 'Confirmado',
  },
  {
    id: 'fin-ano',
    titulo: 'Encuentro de fin de año',
    dia: '28',
    mes: 'DIC',
    fecha: 'Domingo 28 de diciembre',
    detalle: '18:00 · Área de la piscina',
    texto: 'Compartir entre vecinos. Cada apartamento puede llevar un acompañante.',
    estado: 'Confirmado',
  },
  {
    id: 'cine',
    titulo: 'Cine al aire libre',
    dia: '10',
    mes: 'ENE',
    fecha: 'Sábado 10 de enero',
    detalle: '19:30 · Jardín central',
    texto: 'Proyección familiar. Lleva tu silla. Se suspende si llueve.',
    estado: 'Próximo',
  },
];

export const JORNADAS = [
  {
    id: 'fumigacion',
    titulo: 'Fumigación de áreas comunes',
    dia: '05',
    mes: 'ENE',
    fecha: 'Lunes 5 de enero',
    detalle: '9:00 · Pasillos y jardines',
    texto: 'No dejes mascotas ni ropa tendida en los pasillos durante la mañana.',
    estado: 'Programada',
  },
  {
    id: 'reciclaje',
    titulo: 'Jornada de reciclaje',
    dia: '11',
    mes: 'ENE',
    fecha: 'Sábado 11 de enero',
    detalle: '8:00 a 12:00 · Puesto de basura',
    texto: 'Se reciben cartón, plástico y vidrio separados. El personal orienta la entrega.',
    estado: 'Programada',
  },
  {
    id: 'vacunacion',
    titulo: 'Vacunación de mascotas',
    dia: '18',
    mes: 'ENE',
    fecha: 'Sábado 18 de enero',
    detalle: '9:00 a 13:00 · Área social',
    texto: 'Anota a tu mascota en conserjería. Trae el carnet al día.',
    estado: 'Programada',
  },
];

export const SECCIONES_CARTELERA = [
  { ...TIPOS_CARTELERA.comunicados, items: COMUNICADOS },
  { ...TIPOS_CARTELERA.eventos, items: EVENTOS },
  { ...TIPOS_CARTELERA.jornadas, items: JORNADAS },
];
