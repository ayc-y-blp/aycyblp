/**
 * **Tus datos, en el link personal** (2026-12-17, lo pidió Juan Manuel,
 * gerencia: *"que ahí mismo el garzón actualice sus datos para que queden en la
 * plataforma, ejemplo cuenta corriente, teléfono, mail"*). Un trabajador o un
 * colaborador ve lo que hay guardado de él y, con *✎ Actualizar mis datos*,
 * lo cambia.
 *
 * **Sin JavaScript**, como toda esta página: el formulario es un `<details>`
 * que le pega a `/mi/<token>/datos` y vuelve acá (`lib/datosPropios.ts`). Solo
 * contacto y banco; el número de cuenta se muestra tapado salvo sus últimos 4
 * dígitos. Cada nombre en una columna y su valor en otra.
 */
import { BANCOS, TIPOS_CUENTA, rutConPuntos } from '@/lib/banco';
import { numeroTapado, type DatosPropios } from '@/lib/datosPropios';

const ENTRADA = 'min-h-[44px] w-full rounded-xl border-2 border-hueso/40 bg-tinta px-3 text-[16px] focus:border-anil-fuerte focus:outline-none';
const ROTULO = 'text-[14px] font-semibold text-hueso/80 sm:pt-3';

export default function DatosDelLink({ datos, token, aviso }: {
  datos: DatosPropios; token: string;
  /** Lo que pasó con el último guardado: `ok`, `ok-igual`, o por qué no se pudo. */
  aviso?: string;
}) {
  const hay = Object.values(datos).some(Boolean);
  const fila = (nombre: string, valor: string) => (
    <div className="grid grid-cols-[8.5rem_1fr] gap-x-3 text-[15px]">
      <dt className="text-hueso/70">{nombre}</dt>
      <dd className="min-w-0 break-words font-semibold">{valor || <span className="font-normal text-hueso/50">sin anotar</span>}</dd>
    </div>
  );
  const campo = (id: keyof DatosPropios, nombre: string, extra: React.ReactNode) => (
    <div className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-x-3">
      <label htmlFor={`dato-${id}`} className={ROTULO}>{nombre}</label>
      {extra}
    </div>
  );
  return (
    <section id="datos" className="mt-5 overflow-hidden rounded-2xl border-[3px] border-anil-fuerte/80 bg-anil/[0.06]">
      <h2 className="flex min-h-[40px] items-center gap-2 bg-anil px-3 text-[15px] font-extrabold uppercase tracking-wide text-white">
        <span aria-hidden>🪪</span><span className="flex-1">Tus datos</span>
      </h2>
      <div className="space-y-3 p-3">
        {aviso && (
          <p role="status" className={`rounded-xl border-2 px-3 py-2 text-[15px] font-semibold ${aviso.startsWith('ok')
            ? 'border-verde-fuerte bg-verde/10 text-verde-texto' : 'border-rojo-fuerte bg-rojo/10 text-rojo-texto'}`}>
            {aviso === 'ok' ? '✓ Guardado. Quien paga lo va a revisar antes de transferir.'
              : aviso === 'ok-igual' ? '✓ Ya estaba así: no cambió nada.' : aviso}
          </p>
        )}
        <dl className="space-y-1.5">
          {fila('Teléfono', datos.telefono)}
          {fila('Banco', [datos.banco, datos.tipo].filter(Boolean).join(' · '))}
          {fila('N° de cuenta', numeroTapado(datos.numero))}
          {fila('RUT', datos.rut ? rutConPuntos(datos.rut) : '')}
          {datos.titular && fila('Titular', datos.titular)}
          {fila('Correo', datos.correo)}
        </dl>
        <details className="group rounded-xl border-2 border-anil-fuerte/70 bg-panel" open={!!aviso && !aviso.startsWith('ok')}>
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-center gap-2 px-4 text-[16px] font-bold text-anil-texto">
            ✎ {hay ? 'Actualizar mis datos' : 'Anotar mis datos'}
            <span aria-hidden className="text-[13px] group-open:hidden">▼</span>
            <span aria-hidden className="hidden text-[13px] group-open:inline">▲</span>
          </summary>
          <form method="post" action={`/mi/${encodeURIComponent(token)}/datos`} className="space-y-3 border-t-2 border-anil-fuerte/40 p-3">
            <p className="text-[14px] text-hueso/75">Lo que dejes en blanco no se borra. Cambiar la cuenta le avisa a quien paga.</p>
            {campo('telefono', 'Teléfono', <input id="dato-telefono" name="telefono" type="tel" inputMode="tel" autoComplete="tel"
              defaultValue={datos.telefono} placeholder="+56 9 1234 5678" className={ENTRADA} />)}
            {campo('banco', 'Banco', <>
              <input id="dato-banco" name="banco" list="bancos-datos" defaultValue={datos.banco} className={ENTRADA} />
              <datalist id="bancos-datos">{BANCOS.map((b) => <option key={b} value={b} />)}</datalist>
            </>)}
            {campo('tipo', 'Tipo de cuenta', (
              <select id="dato-tipo" name="tipo" defaultValue={datos.tipo} className={ENTRADA}>
                <option value="">— sin cambiar —</option>
                {TIPOS_CUENTA.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>))}
            {campo('numero', 'N° de cuenta', <input id="dato-numero" name="numero" inputMode="numeric" autoComplete="off"
              placeholder={datos.numero ? `Termina en ${datos.numero.slice(-4)}` : 'Solo dígitos'} className={ENTRADA} />)}
            {campo('rut', 'RUT', <input id="dato-rut" name="rut" autoComplete="off" defaultValue={datos.rut ? rutConPuntos(datos.rut) : ''}
              placeholder="12.345.678-9" className={ENTRADA} />)}
            {campo('titular', 'Titular', <input id="dato-titular" name="titular" defaultValue={datos.titular}
              placeholder="Si la cuenta no es tuya" className={ENTRADA} />)}
            {campo('correo', 'Correo', <input id="dato-correo" name="correo" type="email" autoComplete="email"
              defaultValue={datos.correo} placeholder="Para el comprobante" className={ENTRADA} />)}
            <button type="submit" className="flex min-h-[48px] w-full items-center justify-center rounded-xl border-[3px] border-anil-fuerte bg-anil px-4 text-[16px] font-bold text-white">
              Guardar mis datos
            </button>
          </form>
        </details>
      </div>
    </section>
  );
}
