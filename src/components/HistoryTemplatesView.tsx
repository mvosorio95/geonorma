import { Bookmark, Clock, FileText, Trash2 } from 'lucide-react';
import { RD_PROJECT_TEMPLATES } from '../data/projectTemplates';
import { ComplianceQuery, SavedConsultRecord } from '../types/compliance';

interface HistoryTemplatesViewProps {
  history: SavedConsultRecord[];
  onLoadQuery: (query: ComplianceQuery, checkedPermissionIds?: string[]) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteRecord: (id: string) => void;
}

export function HistoryTemplatesView({
  history,
  onLoadQuery,
  onToggleFavorite,
  onDeleteRecord,
}: HistoryTemplatesViewProps) {
  const favorites = history.filter((h) => h.isFavorite);

  return (
    <div className="space-y-6">
      {/* Plantillas Preconfiguradas RD */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-4">
          <h1 className="text-xl font-semibold text-slate-900">Plantillas de Proyectos Frecuentes en RD</h1>
          <p className="text-sm text-slate-600 mt-1">
            Casos tipo listos para cargar con normativas MOPC, MIMARENA, INDRHI y especificaciones Maccaferri preseleccionadas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RD_PROJECT_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className="p-4 border border-slate-200 rounded-md flex flex-col justify-between gap-3 hover:border-slate-300 transition-colors">
              <div>
                <div className="text-xs text-slate-500 mb-1">
                  {tpl.badge} · {tpl.query.province}
                </div>
                <h2 className="text-sm font-semibold text-slate-900">{tpl.title}</h2>
                <p className="text-xs text-slate-600 mt-1">{tpl.subtitle}</p>
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onLoadQuery(tpl.query)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] rounded transition-colors cursor-pointer"
                >
                  Cargar plantilla en asistente
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Favoritos */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bookmark className="w-4 h-4 text-amber-600" />
          <h2 className="text-base font-semibold text-slate-900">Consultas Guardadas como Favoritas ({favorites.length})</h2>
        </div>

        {favorites.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 border border-dashed border-slate-200 rounded-md text-center">
            Aún no ha marcado ninguna consulta como favorita. Use el botón “Guardar plantilla” dentro de cualquier informe generado.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {favorites.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {new Date(item.createdAt).toLocaleString('es-DO')} · {item.query.province} · {item.checkedPermissionIds.length} permisos marcados
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadQuery(item.query, item.checkedPermissionIds)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#004B87] border border-[#004B87]/30 hover:bg-[#004B87]/5 rounded cursor-pointer"
                  >
                    Abrir informe
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label="Quitar de favoritos"
                    className="p-1.5 text-amber-600 hover:bg-amber-50 rounded cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 fill-amber-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Historial Reciente */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-slate-600" />
          <h2 className="text-base font-semibold text-slate-900">Historial Reciente de Consultas ({history.length})</h2>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 rounded-md">
            <FileText className="w-6 h-6 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-600">Sus consultas normativas se guardarán automáticamente aquí en este navegador.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {history.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {new Date(item.createdAt).toLocaleString('es-DO')} · Modo {item.query.mode} · {item.query.province}
                  </div>
                  <div className="text-sm font-medium text-slate-900 truncate mt-0.5">{item.title}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadQuery(item.query, item.checkedPermissionIds)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                  >
                    Cargar
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label="Alternar favorito"
                    className="p-1.5 text-slate-500 hover:text-amber-600 rounded cursor-pointer"
                  >
                    <Bookmark className={`w-4 h-4 ${item.isFavorite ? 'fill-amber-500 text-amber-600' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(item.id)}
                    aria-label="Eliminar del historial"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
