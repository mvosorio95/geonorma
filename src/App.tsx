import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { ComplianceReportView } from './components/ComplianceReportView';
import { HistoryTemplatesView } from './components/HistoryTemplatesView';
import { QueryWorkspace } from './components/QueryWorkspace';
import { SystemSpecView } from './components/SystemSpecView';
import { TechnicalDatabaseView } from './components/TechnicalDatabaseView';
import { buildLocalComplianceReport } from './data/complianceEngine';
import { RD_PROJECT_TEMPLATES } from './data/projectTemplates';
import { ComplianceQuery, ComplianceReport, SavedConsultRecord } from './types/compliance';

type ActiveSection = 'asistente' | 'base_tecnica' | 'historial' | 'especificacion';

const STORAGE_KEY_HISTORY = 'geonorma_rd_history_v1';

const DEFAULT_QUERY: ComplianceQuery = {
  ...RD_PROJECT_TEMPLATES[0].query,
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('asistente');
  const [query, setQuery] = useState<ComplianceQuery>(DEFAULT_QUERY);
  const [report, setReport] = useState<ComplianceReport>(() => buildLocalComplianceReport(DEFAULT_QUERY));
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);

  const [history, setHistory] = useState<SavedConsultRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
      return raw ? (JSON.parse(raw) as SavedConsultRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const currentRecord = history.find((h) => h.id === currentRecordId) || null;
  const [adhocCheckedIds, setAdhocCheckedIds] = useState<string[]>([]);

  const activeCheckedIds = currentRecord ? currentRecord.checkedPermissionIds : adhocCheckedIds;

  const saveReportToHistory = (generatedReport: ComplianceReport) => {
    const recordId = generatedReport.reportId;
    const title =
      generatedReport.query.naturalQuery.trim() || generatedReport.detectedCriteriaSummary;
    const newRecord: SavedConsultRecord = {
      id: recordId,
      title,
      createdAt: generatedReport.generatedAt,
      isFavorite: false,
      query: generatedReport.query,
      checkedPermissionIds: [],
    };
    setHistory((prev) => [newRecord, ...prev].slice(0, 30));
    setCurrentRecordId(recordId);
    setAdhocCheckedIds([]);
  };

  const runAnalysis = async (useAi: boolean, customQuery?: ComplianceQuery) => {
    const targetQuery = customQuery || query;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/compliance/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: targetQuery, useAi }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Error HTTP ${response.status}`);
      }

      const data = (await response.json()) as { report: ComplianceReport };
      setQuery(data.report.query);
      setReport(data.report);
      saveReportToHistory(data.report);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo conectar con el servidor.';
      setErrorMsg(`No fue posible completar el análisis remoto (${msg}). Se generó la evaluación con el motor local verificado.`);
      const fallbackReport = buildLocalComplianceReport(targetQuery);
      setQuery(fallbackReport.query);
      setReport(fallbackReport);
      saveReportToHistory(fallbackReport);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePermission = (permId: string) => {
    if (currentRecordId) {
      setHistory((prev) =>
        prev.map((item) => {
          if (item.id !== currentRecordId) return item;
          const exists = item.checkedPermissionIds.includes(permId);
          return {
            ...item,
            checkedPermissionIds: exists
              ? item.checkedPermissionIds.filter((id) => id !== permId)
              : [...item.checkedPermissionIds, permId],
          };
        })
      );
    } else {
      setAdhocCheckedIds((prev) =>
        prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
      );
    }
  };

  const handleToggleFavoriteForCurrent = () => {
    if (currentRecordId) {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === currentRecordId ? { ...item, isFavorite: !item.isFavorite } : item
        )
      );
    } else {
      const id = report.reportId;
      const newRecord: SavedConsultRecord = {
        id,
        title: report.query.naturalQuery.trim() || report.detectedCriteriaSummary,
        createdAt: report.generatedAt,
        isFavorite: true,
        query: report.query,
        checkedPermissionIds: adhocCheckedIds,
      };
      setHistory((prev) => [newRecord, ...prev].slice(0, 30));
      setCurrentRecordId(id);
    }
  };

  const handleResetConsult = () => {
    const fresh: ComplianceQuery = {
      naturalQuery: '',
      mode: 'proyecto',
      productIds: [],
      workTypes: [],
      province: 'Santo Domingo / Distrito Nacional',
      zoneFlags: [],
      soilTypes: [],
      projectNature: 'privada',
      projectPhase: 'diseno',
    };
    setQuery(fresh);
    setActiveSection('asistente');
  };

  const handleSelectProductFromDb = (productId: string) => {
    const nextQuery: ComplianceQuery = {
      naturalQuery: '',
      mode: 'producto',
      productIds: [productId],
      workTypes: [],
      province: query.province,
      zoneFlags: [],
      soilTypes: [],
      projectNature: query.projectNature,
      projectPhase: 'diseno',
    };
    setActiveSection('asistente');
    void runAnalysis(false, nextQuery);
  };

  const handleLoadFromHistory = (loadedQuery: ComplianceQuery, checkedIds?: string[]) => {
    const generated = buildLocalComplianceReport(loadedQuery);
    setQuery(generated.query);
    setReport(generated);
    setCurrentRecordId(null);
    setAdhocCheckedIds(checkedIds || []);
    setActiveSection('asistente');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 no-print">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('asistente');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            GeoNorma RD
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Navegación principal">
            <button
              type="button"
              onClick={() => setActiveSection('asistente')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeSection === 'asistente'
                  ? 'text-[#004B87] border-[#004B87] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Asistente
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('base_tecnica')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeSection === 'base_tecnica'
                  ? 'text-[#004B87] border-[#004B87] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Base Técnica
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('historial')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeSection === 'historial'
                  ? 'text-[#004B87] border-[#004B87] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Historial
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('especificacion')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeSection === 'especificacion'
                  ? 'text-[#004B87] border-[#004B87] font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Especificación
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetConsult}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Nueva Consulta
            </button>
          </div>
        </div>

        {/* Mobile Secondary Nav */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600">
          {(
            [
              ['asistente', 'Asistente'],
              ['base_tecnica', 'Base Técnica'],
              ['historial', 'Historial'],
              ['especificacion', 'Especificación'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSection(key)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                activeSection === key ? 'text-[#004B87] font-semibold' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Persistent Legal Notice */}
        <div className="bg-slate-100 border border-slate-200 rounded-md px-4 py-2.5 text-xs text-slate-700 flex items-center gap-2.5 no-print">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Herramienta técnica de orientación para soluciones Maccaferri en República Dominicana. No constituye dictamen legal ni sustituye la firma de ingenieros colegiados (CODIA) ni la validación oficial ante MOPC, MIMARENA o INDRHI.
          </span>
        </div>

        {errorMsg && (
          <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-3 text-xs text-amber-900 no-print">
            {errorMsg}
          </div>
        )}

        {activeSection === 'asistente' && (
          <div className="space-y-6">
            <div className="no-print">
              <QueryWorkspace
                query={query}
                onChange={setQuery}
                onSubmit={(useAi) => void runAnalysis(useAi)}
                isLoading={isLoading}
              />
            </div>

            {isLoading ? (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="h-5 bg-slate-200 rounded w-1/3 animate-pulse" />
                <div className="h-4 bg-slate-100 rounded w-2/3 animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="h-28 bg-slate-100 rounded animate-pulse" />
                  <div className="h-28 bg-slate-100 rounded animate-pulse" />
                  <div className="h-28 bg-slate-100 rounded animate-pulse" />
                </div>
              </div>
            ) : (
              <ComplianceReportView
                report={report}
                checkedPermissionIds={activeCheckedIds}
                onTogglePermission={handleTogglePermission}
                isFavorite={Boolean(currentRecord?.isFavorite)}
                onToggleFavorite={handleToggleFavoriteForCurrent}
              />
            )}
          </div>
        )}

        {activeSection === 'base_tecnica' && (
          <TechnicalDatabaseView onSelectProductForConsult={handleSelectProductFromDb} />
        )}

        {activeSection === 'historial' && (
          <HistoryTemplatesView
            history={history}
            onLoadQuery={handleLoadFromHistory}
            onToggleFavorite={(id) =>
              setHistory((prev) =>
                prev.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
              )
            }
            onDeleteRecord={(id) => {
              setHistory((prev) => prev.filter((item) => item.id !== id));
              if (currentRecordId === id) setCurrentRecordId(null);
            }}
          />
        )}

        {activeSection === 'especificacion' && <SystemSpecView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12 no-print">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>GeoNorma RD · Asistente de Cumplimiento Normativo y Técnico para Ingeniería Civil</span>
          <span>Base normativa verificada: MOPC · MIMARENA · INDRHI · INDOCAL · CODIA</span>
        </div>
      </footer>
    </div>
  );
}
