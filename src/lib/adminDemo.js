export const CUENTAS_EDIFICIO = [
  { id: '3b', apartamento: 'Apto. 3-B', propietario: 'Reinaldo Requena', avisos: 3, saldo: 333.75, porConciliar: 0 },
  { id: '1a', apartamento: 'Apto. 1-A', propietario: 'Carmen Díaz', avisos: 1, saldo: 98, porConciliar: 0 },
  { id: '2c', apartamento: 'Apto. 2-C', propietario: 'Luis Herrera', avisos: 2, saldo: 210.4, porConciliar: 0 },
  { id: '5a', apartamento: 'Apto. 5-A', propietario: 'Sofía Mendoza', avisos: 2, saldo: 180, porConciliar: 180 },
  { id: '4a', apartamento: 'Apto. 4-A', propietario: 'María López', avisos: 5, saldo: 540.2, porConciliar: 0 },
  { id: '5d', apartamento: 'Apto. 5-D', propietario: 'José Sierra', avisos: 6, saldo: 612, porConciliar: 0 },
  { id: '6b', apartamento: 'Apto. 6-B', propietario: 'Diego Torres', avisos: 4, saldo: 260.5, porConciliar: 120 },
  { id: '6a', apartamento: 'Apto. 6-A', propietario: 'Ana Meléndez', avisos: 8, saldo: 890.15, porConciliar: 0 },
  { id: '7b', apartamento: 'Apto. 7-B', propietario: 'Pedro Camacho', avisos: 9, saldo: 1024.8, porConciliar: 0 },
  { id: '8c', apartamento: 'Apto. 8-C', propietario: 'Elena Navarro', avisos: 12, saldo: 1480, porConciliar: 0 },
  { id: '1c', apartamento: 'Apto. 1-C', propietario: 'Pablo Rivas', avisos: 11, saldo: 1310.5, porConciliar: 0 },
  { id: '2a', apartamento: 'Apto. 2-A', propietario: 'Laura Pérez', avisos: 0, saldo: -85, porConciliar: 0 },
  { id: '4d', apartamento: 'Apto. 4-D', propietario: 'Andrés Gil', avisos: 0, saldo: -42.3, porConciliar: 0 },
];

const MESES = [
  ['Diciembre 2026', '05/12/2026'],
  ['Noviembre 2026', '05/11/2026'],
  ['Octubre 2026', '05/10/2026'],
  ['Septiembre 2026', '05/09/2026'],
  ['Agosto 2026', '05/08/2026'],
  ['Julio 2026', '05/07/2026'],
  ['Junio 2026', '05/06/2026'],
  ['Mayo 2026', '05/05/2026'],
  ['Abril 2026', '05/04/2026'],
  ['Marzo 2026', '05/03/2026'],
  ['Febrero 2026', '05/02/2026'],
  ['Enero 2026', '05/01/2026'],
];

function partir(total, partes) {
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / partes);
  const extra = cents - base * partes;
  return Array.from({ length: partes }, (_, index) => (base + (index < extra ? 1 : 0)) / 100);
}

export function lineasIniciales(cuenta) {
  if (cuenta.avisos <= 0 || cuenta.saldo <= 0) return [];
  const conciliar = Math.round(cuenta.porConciliar * 100);
  const saldo = Math.round(cuenta.saldo * 100);
  let montos;
  let marcas;
  if (conciliar <= 0 || cuenta.avisos === 1) {
    montos = partir(cuenta.saldo, cuenta.avisos);
    marcas = montos.map(() => conciliar > 0);
  } else if (conciliar >= saldo) {
    montos = partir(cuenta.saldo, cuenta.avisos);
    marcas = montos.map(() => true);
  } else {
    const resto = (saldo - conciliar) / 100;
    montos = [cuenta.porConciliar, ...partir(resto, cuenta.avisos - 1)];
    marcas = montos.map((_, index) => index === 0);
  }
  return montos.map((monto, index) => ({
    id: `${cuenta.id}-${index}`,
    titulo: `Recibo ${MESES[index][0]}`,
    fechaEmision: MESES[index][1],
    monto,
    porConciliar: marcas[index],
  }));
}

export const TRAMOS_DEUDA = [
  { id: '1-3', label: '1 a 3 avisos', min: 1, max: 3 },
  { id: '4-6', label: '4 a 6 avisos', min: 4, max: 6 },
  { id: '7-9', label: '7 a 9 avisos', min: 7, max: 9 },
  { id: '10', label: '10 o más', min: 10, max: Infinity },
];

export function resumenEdificio(cuentas) {
  const deudoras = cuentas.filter((cuenta) => cuenta.saldo > 0);
  const aFavor = cuentas.filter((cuenta) => cuenta.saldo < 0);
  const conciliar = cuentas.filter((cuenta) => cuenta.porConciliar > 0);
  const conAvisos = cuentas.filter((cuenta) => cuenta.avisos > 0);
  const tramos = TRAMOS_DEUDA.map((tramo) => {
    const cantidad = conAvisos.filter((cuenta) => cuenta.avisos >= tramo.min && cuenta.avisos <= tramo.max).length;
    return {
      ...tramo,
      cantidad,
      porcentaje: conAvisos.length ? Math.round((cantidad / conAvisos.length) * 100) : 0,
    };
  });

  return {
    saldoDeudor: deudoras.reduce((sum, cuenta) => sum + cuenta.saldo, 0),
    avisos: cuentas.reduce((sum, cuenta) => sum + cuenta.avisos, 0),
    porConciliar: conciliar.length,
    montoConciliar: conciliar.reduce((sum, cuenta) => sum + cuenta.porConciliar, 0),
    saldoFavor: aFavor.reduce((sum, cuenta) => sum + Math.abs(cuenta.saldo), 0),
    tramos,
  };
}
