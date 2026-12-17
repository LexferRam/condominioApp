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
