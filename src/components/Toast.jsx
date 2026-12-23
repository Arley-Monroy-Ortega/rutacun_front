import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react';

export default function Toast({ toast, onCerrar }) {
  if (!toast) return null;

  const esError = toast.tipo === 'error';
  const esAviso = toast.tipo === 'aviso';

  return (
    <div className="fixed right-4 bottom-4 z-50 max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 text-[#0F172A] shadow-lg ${
          esError
            ? 'border-red-200'
            : esAviso
            ? 'border-amber-200'
            : 'border-emerald-200'
        }`}
      >
        {esError ? (
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
        ) : esAviso ? (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
        )}

        <p className="text-sm font-medium leading-snug">{toast.mensaje}</p>

        <button
          type="button"
          onClick={onCerrar}
          className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Cerrar aviso"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
