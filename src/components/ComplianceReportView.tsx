import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Printer,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { ComplianceReport } from '../types/compliance';
import { LevelBadge } from './LevelBadge';

interface ComplianceReportViewProps {
  report: ComplianceReport;
  checkedPermissionIds: string[];
  onTogglePermission: (permId: string) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function ComplianceReportView({
  report,
  checkedPermissionIds,
  onTogglePermission,
  isFavorite,
  onToggleFavorite,
}: ComplianceReportViewProps) {
  const [expandedSpecs, setExpandedSpecs] = useState<Record<string, boolean>>({});

  const completedCount = report.permissionsChecklist.filter((p) => checkedPermissionIds.includes(p.id)).length;
  const totalPerms = report.permissionsChecklist.length;

  const handlePrint = () => {
    window.print();
  };

  return (
    <article className="space-y-6">
      {/* Report Header & Actions */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
              <span>Expediente {report.reportId}</span>
              <span aria-hidden="true">·</span>
              <span>{new Date(report.generatedAt).toLocaleDateString('es-DO', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
              <span aria-hidden="true">·</span>
              <span>
                {report.engineSource === 'hybrid-ai'
                  ? `Análisis Híbrido (${report.aiModelLabel || 'IA'} + Base Local)`
                  : 'Motor Normativo Local Verificado'}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              Informe Estructurado de Cumplimiento Normativo y Técnico
            </h2>
            <p className="text-sm text-slate-700 font-medium">{report.detectedCriteriaSummary}</p>
          </div>

          <div className="flex items-center gap-2.5 no-print shrink-0">
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                isFavorite
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-500 text-amber-600' : ''}`} />
              {isFavorite ? 'Guardado en favoritos' : 'Guardar plantilla'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Exportar PDF / Imprimir Checklist
            </button>
          </div>
        </div>

        {report.aiNotice && (
          <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 flex items-start gap-2.5 no-print">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{report.aiNotice}</span>
          </div>
        )}
      </div>

      {/* 1. Resumen Ejecutivo */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-semibold text-slate-900">01. Resumen Ejecutivo y Prioridades Críticas</h3>
          <span className="text-xs text-slate-500">Antes de iniciar trabajos</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed mb-5">{report.executiveSummary.overview}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {report.executiveSummary.criticalPriorities.map((prio, idx) => (
            <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-md flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-500 tabular-nums">Prioridad 0{idx + 1}</span>
                  <LevelBadge level={prio.level} />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 leading-snug">{prio.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{prio.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Checklist de Permisos y Autorizaciones */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">02. Checklist de Permisos y Autorizaciones</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Orden secuencial recomendado de gestión ante instituciones de la República Dominicana.
            </p>
          </div>
          <div className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
            Completados: {completedCount} / {totalPerms}
          </div>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {report.permissionsChecklist.map((perm) => {
            const isChecked = checkedPermissionIds.includes(perm.id);
            return (
              <div key={perm.id} className={`p-4 transition-colors ${isChecked ? 'bg-slate-50/70' : 'bg-white'}`}>
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onTogglePermission(perm.id)}
                    aria-label={`Marcar permiso ${perm.name}`}
                    className="mt-0.5 text-slate-500 hover:text-[#004B87] cursor-pointer shrink-0 no-print"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-[#004B87]" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700 tabular-nums">Paso {perm.order}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{perm.institution}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Plazo est.: {perm.estimatedTime}</span>
                      </div>
                      <LevelBadge level={perm.level} />
                    </div>

                    <h4 className={`text-sm font-semibold ${isChecked ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                      {perm.name}
                    </h4>

                    <p className="text-xs text-slate-600">{perm.triggerReason}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700 block mb-1">Documentos o estudios usuales:</span>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                          {perm.requiredDocuments.map((doc, dIdx) => (
                            <li key={dIdx}>{doc}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700 block mb-1">Base o referencia oficial:</span>
                        <p className="text-slate-600">{perm.officialReference}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Normas Técnicas Aplicables */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">03. Normas Técnicas Aplicables (RD e Internacionales)</h3>
        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Código / Norma</th>
                <th className="py-2.5 px-3 font-semibold">Alcance</th>
                <th className="py-2.5 px-3 font-semibold">Requisito Técnico</th>
                <th className="py-2.5 px-3 font-semibold">Criterio de Aceptación / QA</th>
                <th className="py-2.5 px-3 font-semibold text-right">Clasificación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {report.technicalStandards.map((norm, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                    <div>{norm.code}</div>
                    <div className="text-slate-500 font-sans font-normal mt-0.5">{norm.institution}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{norm.scope}</td>
                  <td className="py-3 px-3 text-slate-700 max-w-xs">
                    <div className="font-semibold text-slate-900 mb-0.5">{norm.title}</div>
                    {norm.details}
                  </td>
                  <td className="py-3 px-3 text-slate-600 max-w-xs tabular-nums">{norm.acceptanceCriteria}</td>
                  <td className="py-3 px-3 text-right">
                    <LevelBadge level={norm.level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4 & 5: Geotécnicos y Ambientales en grid limpio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 4. Requisitos Geotécnicos */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-slate-900 mb-4">04. Requisitos Geotécnicos y del Terreno</h3>
          <div className="space-y-3">
            {report.geotechnicalRequirements.map((req, idx) => (
              <div key={idx} className="p-3.5 border border-slate-200 rounded-md bg-slate-50/50 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    {req.category} · {req.rdReference}
                  </span>
                  <LevelBadge level={req.level} />
                </div>
                <h4 className="text-sm font-semibold text-slate-900">{req.studyOrParam}</h4>
                <p className="text-xs text-slate-700 leading-relaxed">{req.specification}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Consideraciones Ambientales */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-slate-900 mb-4">05. Consideraciones Ambientales (MIMARENA)</h3>
          <div className="space-y-3">
            {report.environmentalConsiderations.map((env, idx) => (
              <div key={idx} className="p-3.5 border border-slate-200 rounded-md bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    {env.institution} · {env.legalBasis}
                  </span>
                  <LevelBadge level={env.level} />
                </div>
                <h4 className="text-sm font-semibold text-slate-900">{env.topic}</h4>
                <p className="text-xs text-slate-700 leading-relaxed">{env.description}</p>
                <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-600">
                  {env.mitigationMeasures.map((m, mIdx) => (
                    <li key={mIdx}>{m}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 6. Alertas de Vigencia y 7. Plan Paso a Paso */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-slate-900 mb-4">06. Alertas de Vigencia</h3>
          <div className="space-y-3">
            {report.validityAlerts.map((alert, idx) => (
              <div key={idx} className="p-3.5 border border-amber-200 bg-amber-50/60 rounded-md space-y-1">
                <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                  <span>{alert.normCode}</span>
                </div>
                <div className="text-xs text-amber-800">
                  {alert.status} · Rev. {alert.lastVerified} · {alert.source}
                </div>
                <p className="text-xs text-slate-700 pt-1">{alert.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 print-break-inside-avoid">
          <h3 className="text-base font-semibold text-slate-900 mb-4">07. Plan de Cumplimiento Paso a Paso</h3>
          <ol className="space-y-3">
            {report.stepByStepPlan.map((step) => (
              <li key={step.stepNumber} className="flex items-start gap-3 p-3 border border-slate-200 rounded-md">
                <span className="w-6 h-6 rounded bg-[#004B87] text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  {step.stepNumber}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {step.phase} · {step.responsible}
                    </span>
                    <LevelBadge level={step.level} />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 mt-0.5">{step.title}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">Entregable: {step.deliverable}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 8. Documentos, Referencias y Especificaciones Maccaferri */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          08. Especificaciones Técnicas Maccaferri y Referencias Documentales
        </h3>

        <div className="space-y-4 mb-6">
          {report.matchedProducts.map((product) => {
            const isOpen = expandedSpecs[product.id] ?? true;
            return (
              <div key={product.id} className="border border-slate-200 rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedSpecs((prev) => ({ ...prev, [product.id]: !isOpen }))}
                  className="w-full px-4 py-3 bg-slate-50 flex items-center justify-between text-left cursor-pointer"
                >
                  <div>
                    <div className="text-xs text-slate-500">
                      {product.category} · Versión {product.version} · Actualizado {product.lastUpdated}
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{product.name}</div>
                  </div>
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="p-4 space-y-4 bg-white">
                    <p className="text-xs text-slate-700">{product.summary}</p>
                    <div className="overflow-x-auto border border-slate-200 rounded">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                            <th className="py-2 px-3 font-semibold">Parámetro Técnico</th>
                            <th className="py-2 px-3 font-semibold">Especificación Maccaferri</th>
                            <th className="py-2 px-3 font-semibold">Norma de Ensayo / Referencia</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {product.specs.map((sp, sIdx) => (
                            <tr key={sIdx}>
                              <td className="py-2 px-3 font-medium text-slate-800">{sp.label}</td>
                              <td className="py-2 px-3 text-slate-700 tabular-nums">{sp.value}</td>
                              <td className="py-2 px-3 font-mono text-slate-600">{sp.standard || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">Criterio para República Dominicana: </span>
                      {product.rdEnvironmentNotes}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#004B87]" />
            Referencias Normativas y Manuales Consultados
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {report.references.map((ref, idx) => (
              <li key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{ref.title}</div>
                  <div className="text-slate-600">
                    {ref.type} · {ref.source}
                  </div>
                </div>
                <span className="font-mono text-slate-700 shrink-0">{ref.referenceCode}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Legal Disclaimer */}
      <footer className="bg-slate-900 text-slate-200 rounded-lg p-5 text-xs leading-relaxed flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p>{report.disclaimer}</p>
      </footer>
    </article>
  );
}
