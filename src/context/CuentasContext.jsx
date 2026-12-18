'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { CUENTAS_EDIFICIO, lineasIniciales, resumenEdificio } from '@/lib/adminDemo';
import { useRecibos } from '@/context/RecibosContext';

const CuentasContext = createContext(null);

function redondear(valor) {
  return Math.round(valor * 100) / 100;
}

function resumir(cuenta, avisosDetalle) {
  const porConciliar = avisosDetalle.filter((aviso) => aviso.porConciliar);
  return {
    ...cuenta,
    avisos: avisosDetalle.length,
    saldo: redondear(avisosDetalle.reduce((sum, aviso) => sum + aviso.monto, 0)),
    porConciliar: redondear(porConciliar.reduce((sum, aviso) => sum + aviso.monto, 0)),
    avisosDetalle,
  };
}

const LINEAS_INICIALES = Object.fromEntries(
  CUENTAS_EDIFICIO.filter((cuenta) => cuenta.id !== '3b').map((cuenta) => [cuenta.id, lineasIniciales(cuenta)]),
);

export function CuentasProvider({ children }) {
  const { recibos, registrarCobro } = useRecibos();
  const [lineas, setLineas] = useState(LINEAS_INICIALES);

  const cuentas = useMemo(() => CUENTAS_EDIFICIO.map((cuenta) => {
    if (cuenta.saldo < 0) return { ...cuenta, avisosDetalle: [] };
    if (cuenta.id === '3b') {
      const abiertos = recibos
        .filter((recibo) => recibo.estatus !== 'PAGADO')
        .map((recibo) => ({
          id: recibo.id,
          titulo: recibo.titulo,
          fechaEmision: recibo.fechaEmision,
          monto: recibo.monto,
          porConciliar: recibo.estatus === 'PAGO_AVISADO',
        }));
      return resumir(cuenta, abiertos);
    }
    return resumir(cuenta, lineas[cuenta.id] || []);
  }), [lineas, recibos]);

  function registrarPago(cuentaId, avisoIds) {
    const ids = new Set(avisoIds);
    if (ids.size === 0) return;
    if (cuentaId === '3b') {
      registrarCobro([...ids]);
      return;
    }
    setLineas((current) => ({
      ...current,
      [cuentaId]: (current[cuentaId] || []).filter((aviso) => !ids.has(aviso.id)),
    }));
  }

  const value = {
    cuentas,
    resumen: resumenEdificio(cuentas),
    registrarPago,
  };

  return <CuentasContext.Provider value={value}>{children}</CuentasContext.Provider>;
}

export function useCuentas() {
  const value = useContext(CuentasContext);
  if (!value) throw new Error('useCuentas debe usarse dentro de CuentasProvider');
  return value;
}
