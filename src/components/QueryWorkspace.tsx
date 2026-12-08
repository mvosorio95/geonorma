import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Layers, Search, Sparkles, SlidersHorizontal } from 'lucide-react';
import { RD_PROVINCES } from '../data/dominicanNorms';
import { MACCAFERRI_PRODUCTS } from '../data/maccaferriSpecs';
import {
  AssistantMode,
  ComplianceQuery,
  ProjectNature,
  ProjectPhase,
  SoilType,
  WorkType,
  ZoneFlag,
} from '../types/compliance';

interface QueryWorkspaceProps {
  query: ComplianceQuery;
  onChange: (next: ComplianceQuery) => void;
  onSubmit: (useAi: boolean) => void;
  isLoading: boolean;
}

const WORK_OPTIONS: { value: WorkType; label: string }[] = [
  { value: 'muro_contencion', label: 'Muro de contención' },
  { value: 'proteccion_talud', label: 'Protección de talud' },
  { value: 'control_erosion', label: 'Control de erosión' },
  { value: 'obra_hidraulica', label: 'Obra hidráulica / río' },
  { value: 'carretera', label: 'Carretera / infraestructura vial' },
  { value: 'proteccion_costera', label: 'Protección costera' },
  { value: 'mineria', label: 'Minería / escombreras' },
];

const ZONE_OPTIONS: { value: ZoneFlag; label: string }[] = [
  { value: 'urbana', label: 'Zona urbana / municipal' },
  { value: 'cuenca_rio', label: 'Cuenca hidrográfica / ribera' },
  { value: 'costera', label: 'Zona costera (Franja 60 m)' },
  { value: 'area_protegida', label: 'Área protegida (SINAP)' },
  { value: 'minera', label: 'Concesión minera' },
];

const SOIL_OPTIONS: { value: SoilType; label: string }[] = [
  { value: 'arcilloso', label: 'Arcilloso / plástico' },
  { value: 'arenoso', label: 'Arenoso / granular' },
  { value: 'rocoso', label: 'Rocoso / caliza cárstica' },
  { value: 'relleno', label: 'Relleno antrópico' },
  { value: 'freatico_alto', label: 'Nivel freático alto / saturado' },
  { value: 'pendiente_alta', label: 'Pendiente pronunciada (> 30°)' },
];

const PHASE_OPTIONS: { value: ProjectPhase; label: string }[] = [
  { value: 'diseno', label: 'Diseño y estudios previos' },
  { value: 'permisos', label: 'Tramitación de permisos' },
  { value: 'construccion', label: 'Construcción en obra' },
  { value: 'control_calidad', label: 'Control de calidad y recepción' },
];

const EXAMPLE_PROMPTS = [
  'gabiones para protección de talud en Santiago, terreno arcilloso, obra privada',
  'colchón Reno para canal hidráulico en Bajo Yuna, nivel freático alto, obra pública',
  'sistema Terramesh y MacGrid para carretera en La Altagracia zona costera',
];

export function QueryWorkspace({ query, onChange, onSubmit, isLoading }: QueryWorkspaceProps) {
  const [useAiEnrichment, setUseAiEnrichment] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);
  const [guidedStep, setGuidedStep] = useState<1 | 2 | 3 | 4>(1);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const toggleArrayValue = <T extends string>(arr: T[], value: T): T[] =>
    arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value];

  const setMode = (mode: AssistantMode) => {
    onChange({ ...query, mode });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(useAiEnrichment);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-6">
      {/* Mode Switcher Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Evaluador de Cumplimiento Normativo y Técnico RD
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Identifique requisitos legales, permisos institucionales, normas MOPC/ASTM y criterios geotécnicos para sistemas Maccaferri.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-md self-start md:self-auto" role="tablist" aria-label="Modos de consulta">
          <button
            type="button"
            role="tab"
            aria-selected={query.mode === 'proyecto'}
            onClick={() => setMode('proyecto')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              query.mode === 'proyecto'
                ? 'bg-white text-[#004B87] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Modo Proyecto
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={query.mode === 'producto'}
            onClick={() => setMode('producto')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              query.mode === 'producto'
                ? 'bg-white text-[#004B87] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Modo Producto
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={query.mode === 'guiado'}
            onClick={() => setMode('guiado')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              query.mode === 'guiado'
                ? 'bg-white text-[#004B87] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Modo Guiado
          </button>
        </div>
      </div>

      {/* Mode 1: Modo Proyecto (Natural Language + Multi-Criteria) */}
      {query.mode === 'proyecto' && (
        <form onSubmit={handleFormSubmit} className="pt-5 space-y-5">
          <div>
            <label htmlFor="natural-query-input" className="block text-sm font-medium text-slate-800 mb-2">
              Describa su proyecto en lenguaje natural o combine criterios abajo
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="natural-query-input"
                  type="text"
                  value={query.naturalQuery}
                  onChange={(e) => onChange({ ...query, naturalQuery: e.target.value })}
                  placeholder="Ej.: gabiones para protección de talud en Santiago, terreno arcilloso, obra privada"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#004B87]/25 focus:border-[#004B87]"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLoading ? 'Analizando normativa...' : 'Generar Análisis Normativo'}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="font-medium text-slate-600">Ejemplos rápidos:</span>
              {EXAMPLE_PROMPTS.map((example, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChange({ ...query, naturalQuery: example, productIds: [], workTypes: [], zoneFlags: [], soilTypes: [] })}
                  className="text-left text-[#004B87] hover:underline cursor-pointer"
                >
                  “{example}”
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showAdvancedFilters ? 'Ocultar filtros técnicos detallados' : 'Mostrar filtros técnicos detallados'}
            </button>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useAiEnrichment}
                onChange={(e) => setUseAiEnrichment(e.target.checked)}
                className="rounded border-slate-300 text-[#004B87] focus:ring-[#004B87]"
              />
              <Sparkles className="w-3.5 h-3.5 text-[#004B87]" />
              <span>Interpretación semántica híbrida (IA + Base Verificada)</span>
            </label>
          </div>

          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
              {/* Producto Maccaferri */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">Producto o Sistema Maccaferri</span>
                <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {MACCAFERRI_PRODUCTS.map((prod) => (
                    <label key={prod.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={query.productIds.includes(prod.id)}
                        onChange={() =>
                          onChange({ ...query, productIds: toggleArrayValue(query.productIds, prod.id) })
                        }
                        className="rounded border-slate-300 text-[#004B87] focus:ring-[#004B87]"
                      />
                      <span>{prod.shortName}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Tipo de Obra */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">Tipo de Obra / Aplicación</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {WORK_OPTIONS.map((opt) => (
                    <label key={opt.value} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={query.workTypes.includes(opt.value)}
                        onChange={() =>
                          onChange({ ...query, workTypes: toggleArrayValue(query.workTypes, opt.value) })
                        }
                        className="rounded border-slate-300 text-[#004B87] focus:ring-[#004B87]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Ubicación y Zonas Especiales */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="province-select" className="block text-xs font-semibold text-slate-700 mb-1">
                    Provincia / Zona Sísmica RD
                  </label>
                  <select
                    id="province-select"
                    value={query.province}
                    onChange={(e) => onChange({ ...query, province: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#004B87]"
                  >
                    {RD_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} — {p.seismicZone}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">Condición de Entorno</span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {ZONE_OPTIONS.map((z) => (
                      <label key={z.value} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={query.zoneFlags.includes(z.value)}
                          onChange={() =>
                            onChange({ ...query, zoneFlags: toggleArrayValue(query.zoneFlags, z.value) })
                          }
                          className="rounded border-slate-300 text-[#004B87] focus:ring-[#004B87]"
                        />
                        <span>{z.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tipo de Terreno / Suelo */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">Características del Terreno / Suelo</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {SOIL_OPTIONS.map((soil) => (
                    <label key={soil.value} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={query.soilTypes.includes(soil.value)}
                        onChange={() =>
                          onChange({ ...query, soilTypes: toggleArrayValue(query.soilTypes, soil.value) })
                        }
                        className="rounded border-slate-300 text-[#004B87] focus:ring-[#004B87]"
                      />
                      <span>{soil.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Naturaleza y Fase */}
              <div className="space-y-3 md:col-span-2 lg:col-span-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">Naturaleza de la Obra</span>
                    <div className="flex gap-2">
                      {(['privada', 'publica'] as ProjectNature[]).map((nat) => (
                        <button
                          key={nat}
                          type="button"
                          onClick={() => onChange({ ...query, projectNature: nat })}
                          className={`flex-1 px-3 py-2 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                            query.projectNature === nat
                              ? 'bg-[#004B87] text-white border-[#004B87]'
                              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {nat === 'privada' ? 'Obra Privada' : 'Obra Pública (Ley 340-06)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phase-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Fase Actual del Proyecto
                    </label>
                    <select
                      id="phase-select"
                      value={query.projectPhase}
                      onChange={(e) => onChange({ ...query, projectPhase: e.target.value as ProjectPhase })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#004B87]"
                    >
                      {PHASE_OPTIONS.map((ph) => (
                        <option key={ph.value} value={ph.value}>
                          {ph.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>
      )}

      {/* Mode 2: Modo Producto */}
      {query.mode === 'producto' && (
        <div className="pt-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Seleccione un sistema Maccaferri para consultar directamente todas sus normativas RD, tolerancias ASTM/EN y requisitos constructivos.
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="prod-province" className="text-xs font-medium text-slate-700 whitespace-nowrap">
                Provincia:
              </label>
              <select
                id="prod-province"
                value={query.province}
                onChange={(e) => onChange({ ...query, province: e.target.value })}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-900"
              >
                {RD_PROVINCES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MACCAFERRI_PRODUCTS.map((product) => {
              const isSelected = query.productIds.includes(product.id);
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    const nextQuery: ComplianceQuery = {
                      ...query,
                      naturalQuery: '',
                      productIds: [product.id],
                      workTypes: product.applicableWorkTypes.slice(0, 2),
                    };
                    onChange(nextQuery);
                    onSubmit(false);
                  }}
                  className={`text-left border rounded-lg overflow-hidden transition-colors cursor-pointer flex flex-col ${
                    isSelected
                      ? 'border-[#004B87] ring-2 ring-[#004B87]/20 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="h-32 w-full bg-slate-100 overflow-hidden relative">
                    {!failedImages[product.id] ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [product.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-3">
                        <Layers className="w-6 h-6 mb-1" />
                        <span className="text-xs font-medium text-center">{product.shortName}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">
                        {product.category} · {product.version}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">{product.shortName}</h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{product.summary}</p>
                    </div>
                    <div className="text-xs font-semibold text-[#004B87] pt-1">
                      Consultar normativa →
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 3: Modo Guiado */}
      {query.mode === 'guiado' && (
        <div className="pt-5 space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-600 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-medium text-slate-800">
              <Compass className="w-4 h-4 text-[#004B87]" />
              <span>Asistente Guiado · Paso {guidedStep} de 4</span>
            </div>
            <div className="flex items-center gap-1.5 tabular-nums">
              {[1, 2, 3, 4].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setGuidedStep(step as 1 | 2 | 3 | 4)}
                  className={`w-7 h-7 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    guidedStep === step
                      ? 'bg-[#004B87] text-white'
                      : guidedStep > step
                      ? 'bg-slate-200 text-slate-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          {guidedStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">1. Ubicación Geográfica y Condición de Zona en RD</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="guided-province" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Provincia del Emplazamiento
                  </label>
                  <select
                    id="guided-province"
                    value={query.province}
                    onChange={(e) => onChange({ ...query, province: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-md"
                  >
                    {RD_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({p.seismicZone})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ¿El proyecto colinda o se ubica en alguna zona regulada?
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {ZONE_OPTIONS.map((z) => (
                      <label key={z.value} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={query.zoneFlags.includes(z.value)}
                          onChange={() => onChange({ ...query, zoneFlags: toggleArrayValue(query.zoneFlags, z.value) })}
                          className="rounded border-slate-300 text-[#004B87]"
                        />
                        <span>{z.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {guidedStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">2. Caracterización Preliminar del Terreno y Suelo</h2>
              <p className="text-xs text-slate-600">Seleccione las condiciones observables del terreno para ajustar requisitos geotécnicos y drenaje:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {SOIL_OPTIONS.map((soil) => {
                  const active = query.soilTypes.includes(soil.value);
                  return (
                    <button
                      key={soil.value}
                      type="button"
                      onClick={() => onChange({ ...query, soilTypes: toggleArrayValue(query.soilTypes, soil.value) })}
                      className={`px-4 py-3 text-left text-sm rounded-md border transition-colors cursor-pointer ${
                        active ? 'border-[#004B87] bg-[#004B87]/5 text-[#004B87] font-semibold' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {soil.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {guidedStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">3. Tipo de Obra, Naturaleza y Fase</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">Aplicación Principal</span>
                  <div className="grid grid-cols-1 gap-2">
                    {WORK_OPTIONS.map((w) => (
                      <label key={w.value} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={query.workTypes.includes(w.value)}
                          onChange={() => onChange({ ...query, workTypes: toggleArrayValue(query.workTypes, w.value) })}
                          className="rounded border-slate-300 text-[#004B87]"
                        />
                        <span>{w.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">Naturaleza Contractual</span>
                    <div className="flex gap-2">
                      {(['privada', 'publica'] as ProjectNature[]).map((nat) => (
                        <button
                          key={nat}
                          type="button"
                          onClick={() => onChange({ ...query, projectNature: nat })}
                          className={`flex-1 px-3 py-2 text-xs font-medium rounded border cursor-pointer ${
                            query.projectNature === nat
                              ? 'bg-[#004B87] text-white border-[#004B87]'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          {nat === 'privada' ? 'Obra Privada' : 'Obra Pública'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="guided-phase" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Fase del Proyecto
                    </label>
                    <select
                      id="guided-phase"
                      value={query.projectPhase}
                      onChange={(e) => onChange({ ...query, projectPhase: e.target.value as ProjectPhase })}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md"
                    >
                      {PHASE_OPTIONS.map((ph) => (
                        <option key={ph.value} value={ph.value}>
                          {ph.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {guidedStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">4. Selección de Productos / Sistemas Maccaferri</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {MACCAFERRI_PRODUCTS.map((p) => {
                  const active = query.productIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onChange({ ...query, productIds: toggleArrayValue(query.productIds, p.id) })}
                      className={`p-3 text-left rounded-md border transition-colors cursor-pointer ${
                        active ? 'border-[#004B87] bg-[#004B87]/5' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs text-slate-500">{p.category}</div>
                      <div className="text-sm font-semibold text-slate-900 mt-0.5">{p.shortName}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={guidedStep === 1}
              onClick={() => setGuidedStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Anterior
            </button>

            {guidedStep < 4 ? (
              <button
                type="button"
                onClick={() => setGuidedStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] rounded-md cursor-pointer"
              >
                Siguiente
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onSubmit(useAiEnrichment)}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] disabled:opacity-60 rounded-md cursor-pointer"
              >
                {isLoading ? 'Generando mapa normativo...' : 'Generar Informe de Cumplimiento'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
