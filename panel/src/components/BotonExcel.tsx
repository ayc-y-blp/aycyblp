'use client';
/**
 * **⬇ Excel** (2026-12-17, lo pidió Juan Manuel, gerencia). Una sola pieza en
 * todas las pantallas con una base de datos: el mismo botón, secundario, en el
 * mismo lugar de la barra. Arma el .xlsx en el navegador con lo que la
 * pantalla muestra (`lib/exportar.ts`) y avisa al servidor, que comprueba el
 * permiso y deja la descarga en la bitácora. Sin permiso, no se dibuja.
 */
import { useState } from 'react';
import AyudaCorta from './AyudaCorta';
import { puede, type Rol } from '@/lib/auth';
import { usarRol } from './SesionCliente';
import { aXlsx } from '@/lib/xlsxEscribir';
import { nombreDeArchivo, type Tabla } from '@/lib/exportar';

export default function BotonExcel({ rol: rolPedido, pantalla, filtros = '', cuando = '', tabla, className = '' }: {
  /** Sin `rol`, el de la sesión. */
  rol?: string;
  /** Qué pantalla es: queda en la bitácora y arma el nombre del archivo. */
  pantalla: string;
  /** Los filtros puestos, dichos en palabras (van a la bitácora). */
  filtros?: string;
  /** De cuándo es lo que se baja (`2026-12`, `hoy`): va en el nombre. */
  cuando?: string;
  /** Se arma al apretar: así una lista grande no se recalcula en cada pasada. */
  tabla: () => Tabla;
  className?: string;
}) {
  const delaSesion = usarRol();
  const rol = rolPedido ?? delaSesion;
  const [estado, setEstado] = useState<'' | 'bajando' | 'error'>('');
  if (!puede(rol as Rol, 'exportar')) return null;

  async function bajar() {
    setEstado('bajando');
    try {
      const t = tabla();
      const archivo = nombreDeArchivo(pantalla, cuando);
      const r = await fetch('/api/exportar', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pantalla, filtros, filas: t.filas.length, archivo })
      });
      // Sin permiso (o sin sesión) no se baja nada: la bitácora manda.
      if (!r.ok) throw new Error('sin permiso');
      const datos = aXlsx(t.hoja, t.encabezado, t.filas);
      const url = URL.createObjectURL(new Blob([datos.slice()], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }));
      const a = document.createElement('a');
      a.href = url; a.download = archivo; a.click();
      URL.revokeObjectURL(url);
      setEstado('');
    } catch { setEstado('error'); }
  }

  return (
    <span className={`inline-flex items-center gap-1 max-lg:w-full [&>button]:max-lg:flex-1 ${className}`}>
    <button type="button" onClick={bajar} disabled={estado === 'bajando'}
      title="Descarga a Excel lo que ves ahora, con sus filtros"
      className={`boton min-h-[44px] ${estado === 'error' ? 'border-rojo text-rojo' : ''}`}>
      {estado === 'bajando' ? 'Armando…' : estado === 'error' ? '⬇ Reintentar Excel' : '⬇ Excel'}
    </button>
    <AyudaCorta tema="excel" />
    </span>
  );
}
