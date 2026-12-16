/** Mostra quantos caracteres já foram usados de um campo. */
export default function Contador({ texto, max }: { texto: string; max: number }) {
  return (
    <p className="text-[11px] text-ink-soft mt-1 text-right">
      {texto.length}/{max}
    </p>
  );
}
