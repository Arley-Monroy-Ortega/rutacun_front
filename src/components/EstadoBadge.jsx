// Colores y textos amigables para cada estado que maneja el backend
const ESTILOS_ESTADO = {
  PENDIENTE: {
    texto: 'Pendiente',
    clases: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  EN_PROCESO: {
    texto: 'En proceso',
    clases: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  COMPLETADA: {
    texto: 'Completada',
    clases: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export default function EstadoBadge({ estado }) {
  const config = ESTILOS_ESTADO[estado] || ESTILOS_ESTADO.PENDIENTE;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.clases}`}
    >
      {config.texto}
    </span>
  );
}
