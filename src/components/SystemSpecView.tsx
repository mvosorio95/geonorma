import { Printer } from 'lucide-react';
import { SYSTEM_SPECIFICATION } from '../data/systemSpecification';

export function SystemSpecView() {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Especificación de Arquitectura y Producto — GeoNorma RD
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Especificación funcional, esquema de base de conocimiento versionada, flujos de usuario, riesgos y roadmap de evolución.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer no-print whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Especificación
          </button>
        </div>
      </section>

      {/* 1. User Stories */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">01. Especificación Funcional (Historias de Usuario Principales)</h2>
        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">ID</th>
                <th className="py-2.5 px-3 font-semibold">Actor</th>
                <th className="py-2.5 px-3 font-semibold">Historia de Usuario</th>
                <th className="py-2.5 px-3 font-semibold">Prioridad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {SYSTEM_SPECIFICATION.userStories.map((us) => (
                <tr key={us.id} className="align-top">
                  <td className="py-3 px-3 font-mono font-semibold text-slate-900 whitespace-nowrap">{us.id}</td>
                  <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">{us.role}</td>
                  <td className="py-3 px-3 text-slate-700 leading-relaxed">{us.story}</td>
                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{us.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Knowledge Base Schema */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-2">02. Estructura de la Base de Conocimiento Versionada</h2>
        <p className="text-xs text-slate-600 mb-4">{SYSTEM_SPECIFICATION.kbSchema.description}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SYSTEM_SPECIFICATION.kbSchema.entities.map((ent) => (
            <div key={ent.name} className="p-4 bg-slate-50 border border-slate-200 rounded-md">
              <div className="font-mono text-xs font-semibold text-[#004B87]">{ent.name}</div>
              <p className="font-mono text-xs text-slate-700 mt-1.5 leading-relaxed">{ent.fields}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Flujos de Usuario */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">03. Flujos de Usuario Principales (Gaviones y Terramesh® / MacGrid®)</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {SYSTEM_SPECIFICATION.userFlows.map((flow, idx) => (
            <div key={idx} className="p-4 border border-slate-200 rounded-md space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900">{flow.title}</h3>
              <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                {flow.steps.map((s, sIdx) => (
                  <li key={sIdx}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Arquitectura Técnica */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">04. Arquitectura Técnica de Alto Nivel</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SYSTEM_SPECIFICATION.architecture.map((arch, idx) => (
            <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-md">
              <h3 className="text-sm font-semibold text-slate-900">{arch.layer}</h3>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{arch.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Riesgos y Mitigaciones + 6. Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">05. Matriz de Riesgos y Mitigaciones</h2>
          <div className="space-y-3">
            {SYSTEM_SPECIFICATION.risksAndMitigations.map((r, idx) => (
              <div key={idx} className="p-3.5 border border-slate-200 rounded-md space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{r.risk}</span>
                  <span className="font-mono text-red-700 font-semibold shrink-0 ml-2">{r.severity}</span>
                </div>
                <p className="text-xs text-slate-600">{r.mitigation}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">06. Roadmap de Desarrollo por Fases</h2>
          <div className="space-y-3">
            {SYSTEM_SPECIFICATION.roadmap.map((rm, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1">
                <h3 className="text-sm font-semibold text-[#004B87]">{rm.phase}</h3>
                <p className="text-xs text-slate-700 leading-relaxed">{rm.scope}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
