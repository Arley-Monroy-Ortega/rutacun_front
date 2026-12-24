export default function ProgressBar({ porcentaje = 0, mostrarTexto = true, altura = 'h-2.5' }) {
  // Aseguramos que el porcentaje nunca se salga de 0 a 100 por si llega algún dato raro
  const valor = Math.min(100, Math.max(0, Number(porcentaje) || 0));

  return (
    <div className="w-full">
      {mostrarTexto && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-[#475569]">Avance</span>
          <span className="font-semibold text-[#0F172A]">{valor}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${altura}`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] via-[#14B8A6] to-[#10B981] transition-all duration-300"
          style={{ width: `${valor}%` }}
        />
      </div>
    </div>
  );
}
