// Colores para distinguir rápido qué tareas son urgentes
const ESTILOS_PRIORIDAD = {
  BAJA: {
    texto: 'Baja',
    clases: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  MEDIA: {
    texto: 'Media',
    clases: 'bg-violet-50 text-[#6D28D9] border-violet-200',
  },
  ALTA: {
    texto: 'Alta',
    clases: 'bg-rose-50 text-[#E11D48] border-rose-200',
  },
};

export default function PrioridadBadge({ prioridad }) {
  const config = ESTILOS_PRIORIDAD[prioridad] || ESTILOS_PRIORIDAD.MEDIA;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.clases}`}
    >
      Prioridad {config.texto}
    </span>
  );
}
