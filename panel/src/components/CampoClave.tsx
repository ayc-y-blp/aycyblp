'use client';

/**
 * **Un campo de contraseña con el ojo para verla** (2026-11-30, lo pidió el
 * cliente en *Contraseña de …* de Cuentas: *"aquí quiere tener el típico ojo
 * para ver contraseña también"*). Una sola pieza para la entrada al panel y
 * para poner la contraseña de una cuenta: el 👁 la muestra y el 🙈 la vuelve
 * a tapar. El botón no envía el formulario.
 */
import { useState, type InputHTMLAttributes } from 'react';

export default function CampoClave({ className = '', entrada, ...props }:
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
    /** Las clases del campo de esa pantalla (cada una tiene su `ENTRADA`). */
    entrada: string;
  }) {
  const [ver, setVer] = useState(false);
  return (
    <div className={`relative ${className}`}>
      <input {...props} type={ver ? 'text' : 'password'} className={`${entrada} pr-14`} />
      <button type="button" onClick={() => setVer((v) => !v)} aria-pressed={ver}
        aria-label={ver ? 'Ocultar la contraseña' : 'Ver la contraseña'} title={ver ? 'Ocultar' : 'Ver'}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r text-[20px] text-hueso/70 hover:text-oro">
        <span aria-hidden>{ver ? '🙈' : '👁'}</span>
      </button>
    </div>
  );
}
