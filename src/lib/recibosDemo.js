export const APARTAMENTO = 'Apto. 3-B';

export const CONDOMINIO_AVISO = {
  nombre: 'Condominio Residencial Mediterranée Aquasal',
  rif: 'J-40123456-0',
  direccion: 'Av. Costanera Sur, Sector Aquasal, Higuerote',
};

const ALICUOTA = 2.5;
const BASE_ALICUOTA = 100;

function conceptos(lineas) {
  return lineas.map(([descripcion, monto]) => ({
    descripcion,
    monto,
    montoEdificio: Math.round(monto * 40 * 100) / 100,
  }));
}

function adicionales(subtotal, operativo, reserva) {
  return [
    { descripcion: 'Fondo operativo', porcentaje: 10, base: subtotal, monto: operativo },
    { descripcion: 'Fondo de reserva', porcentaje: 9, base: subtotal, monto: reserva },
  ];
}

export const RECIBOS_INICIALES = [
  {
    id: 'dic-2026',
    titulo: 'Recibo diciembre 2026',
    mes: 'Diciembre 2026',
    apartamento: APARTAMENTO,
    fechaEmision: '05/12/2026',
    fechaPago: null,
    monto: 112.5,
    estatus: 'PENDIENTE',
    alicuota: ALICUOTA,
    baseAlicuota: BASE_ALICUOTA,
    observaciones: 'Este recibo debe cancelarse en dólares. El aviso de pago no confirma el cobro hasta que la administración lo revise.',
    conceptos: conceptos([
      ['Cuota de condominio', 70],
      ['Mantenimiento de áreas comunes', 14.5],
      ['Jardín y piscina', 6],
      ['Servicio de administración', 4.04],
    ]),
    adicionales: adicionales(94.54, 9.45, 8.51),
  },
  {
    id: 'nov-2026',
    titulo: 'Recibo noviembre 2026',
    mes: 'Noviembre 2026',
    apartamento: APARTAMENTO,
    fechaEmision: '05/11/2026',
    fechaPago: null,
    monto: 112.5,
    estatus: 'PENDIENTE',
    alicuota: ALICUOTA,
    baseAlicuota: BASE_ALICUOTA,
    observaciones: 'Este recibo debe cancelarse en dólares. El aviso de pago no confirma el cobro hasta que la administración lo revise.',
    conceptos: conceptos([
      ['Cuota de condominio', 70],
      ['Mantenimiento de áreas comunes', 14.5],
      ['Jardín y piscina', 6],
      ['Servicio de administración', 4.04],
    ]),
    adicionales: adicionales(94.54, 9.45, 8.51),
  },
  {
    id: 'oct-2026',
    titulo: 'Recibo octubre 2026',
    mes: 'Octubre 2026',
    apartamento: APARTAMENTO,
    fechaEmision: '05/10/2026',
    fechaPago: null,
    monto: 108.75,
    estatus: 'PENDIENTE',
    alicuota: ALICUOTA,
    baseAlicuota: BASE_ALICUOTA,
    observaciones: 'Este recibo debe cancelarse en dólares. El aviso de pago no confirma el cobro hasta que la administración lo revise.',
    conceptos: conceptos([
      ['Cuota de condominio', 68],
      ['Mantenimiento de áreas comunes', 14],
      ['Jardín y piscina', 5.5],
      ['Servicio de administración', 3.88],
    ]),
    adicionales: adicionales(91.38, 9.14, 8.23),
  },
  {
    id: 'sep-2026',
    titulo: 'Recibo septiembre 2026',
    mes: 'Septiembre 2026',
    apartamento: APARTAMENTO,
    fechaEmision: '05/09/2026',
    fechaPago: '08/10/2026',
    monto: 102.4,
    estatus: 'PAGADO',
    alicuota: ALICUOTA,
    baseAlicuota: BASE_ALICUOTA,
    observaciones: 'Pago registrado el 08/10/2026.',
    conceptos: conceptos([
      ['Cuota de condominio', 64],
      ['Mantenimiento de áreas comunes', 13],
      ['Jardín y piscina', 5.05],
      ['Servicio de administración', 4],
    ]),
    adicionales: adicionales(86.05, 8.61, 7.74),
  },
  {
    id: 'ago-2026',
    titulo: 'Recibo agosto 2026',
    mes: 'Agosto 2026',
    apartamento: APARTAMENTO,
    fechaEmision: '05/08/2026',
    fechaPago: '10/09/2026',
    monto: 98,
    estatus: 'PAGADO',
    alicuota: ALICUOTA,
    baseAlicuota: BASE_ALICUOTA,
    observaciones: 'Pago registrado el 10/09/2026.',
    conceptos: conceptos([
      ['Cuota de condominio', 62],
      ['Mantenimiento de áreas comunes', 12],
      ['Jardín y piscina', 4.85],
      ['Servicio de administración', 3.5],
    ]),
    adicionales: adicionales(82.35, 8.24, 7.41),
  },
];

export const NOTICIAS_INICIALES = [
  {
    id: 'n-pendientes',
    titulo: 'Recibos pendientes',
    mensaje: 'Tienes 3 recibos por pagar. El más reciente es diciembre 2026 por $ 112,50.',
    fecha: '05/12/2026',
    leida: false,
  },
  {
    id: 'n-reserva',
    titulo: 'Reserva confirmada',
    mensaje: 'Tu reserva de la piscina quedó registrada. Revisa el horario en Mis reservas.',
    fecha: '02/12/2026',
    leida: false,
  },
  {
    id: 'n-mantenimiento',
    titulo: 'Aviso del condominio',
    mensaje: 'El mantenimiento de jardines se realizará el próximo martes de 8:00 a 12:00.',
    fecha: '28/11/2026',
    leida: true,
  },
];

export function formatDolar(value) {
  const [entero, decimal] = Number(value).toFixed(2).split('.');
  const grouped = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${grouped},${decimal}`;
}

export function formatPercent(value) {
  const number = Number(value);
  const text = Number.isInteger(number) ? String(number) : number.toFixed(2).replace('.', ',');
  return `${text} %`;
}

export function resumenRecibos(recibos) {
  const cobroTotal = recibos.reduce((sum, recibo) => sum + recibo.monto, 0);
  const pagosRegistrados = recibos
    .filter((recibo) => recibo.estatus === 'PAGADO')
    .reduce((sum, recibo) => sum + recibo.monto, 0);
  const montoPagar = recibos
    .filter((recibo) => recibo.estatus !== 'PAGADO')
    .reduce((sum, recibo) => sum + recibo.monto, 0);
  return { cobroTotal, pagosRegistrados, saldoFavor: 0, montoPagar };
}

export const ESTADO_RECIBO = {
  PENDIENTE: { label: 'Pendiente', bgcolor: '#F5EBE0', color: '#9A6700' },
  PAGO_AVISADO: { label: 'Pago avisado', bgcolor: '#E0F2FE', color: '#0369A1' },
  PAGADO: { label: 'Pagado', bgcolor: '#E6F4EA', color: '#1E7E34' },
};
