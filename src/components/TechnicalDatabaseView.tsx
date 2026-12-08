import { useState } from 'react';
import { Layers, Search } from 'lucide-react';
import { DOMINICAN_NORMS } from '../data/dominicanNorms';
import { MACCAFERRI_PRODUCTS } from '../data/maccaferriSpecs';
import { LevelBadge } from './LevelBadge';

interface TechnicalDatabaseViewProps {
  onSelectProductForConsult: (productId: string) => void;
}

export function TechnicalDatabaseView({ onSelectProductForConsult }: TechnicalDatabaseViewProps) {
  const [activeTab, setActiveTab] = useState<'productos' | 'normas'>('productos');
  const [searchTerm, setSearchTerm] = useState('');
  const [normCategory, setNormCategory] = useState<string>('Todas');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredProducts = MACCAFERRI_PRODUCTS.filter((p) => {
    const q = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.standards.some((s) => s.toLowerCase().includes(q))
    );
  });

  const filteredNorms = DOMINICAN_NORMS.filter((n) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      n.code.toLowerCase().includes(q) ||
      n.title.toLowerCase().includes(q) ||
      n.institution.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q);
    const matchesCategory = normCategory === 'Todas' || n.category === normCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Base de Datos Local de Especificaciones Técnicas y Normativa RD
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Catálogo curado de sistemas Maccaferri (mallas, recubrimientos, tolerancias) y registro versionado de reglamentos vigentes en República Dominicana.
            </p>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-md self-start">
            <button
              type="button"
              onClick={() => setActiveTab('productos')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'productos'
                  ? 'bg-white text-[#004B87] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Catálogo Maccaferri ({MACCAFERRI_PRODUCTS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('normas')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'normas'
                  ? 'bg-white text-[#004B87] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Registro Normativo RD ({DOMINICAN_NORMS.length})
            </button>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeTab === 'productos'
                  ? 'Buscar por sistema, ASTM, GalMac, PoliMac...'
                  : 'Buscar por código (R-001, Ley 64-00), institución...'
              }
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#004B87]"
            />
          </div>

          {activeTab === 'normas' && (
            <div className="flex flex-wrap gap-1.5">
              {['Todas', 'Legal y Ambiental', 'Reglamento MOPC', 'Norma Técnica RD', 'Norma Internacional'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNormCategory(cat)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                    normCategory === cat
                      ? 'bg-[#004B87] text-white border-[#004B87]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeTab === 'productos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProducts.map((product) => (
            <article key={product.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-slate-200">
                <div className="sm:col-span-1 h-44 sm:h-auto bg-slate-100">
                  {!failedImages[product.id] ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [product.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-slate-500">
                      <Layers className="w-7 h-7 mb-1.5" />
                      <span className="text-xs font-medium text-center">{product.shortName}</span>
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2 p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {product.category} · {product.version} · Rev. {product.lastUpdated}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 mt-1">{product.name}</h2>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{product.summary}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500 truncate">{product.standards.join(' · ')}</span>
                    <button
                      type="button"
                      onClick={() => onSelectProductForConsult(product.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#004B87] hover:bg-[#003b6b] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Evaluar normativa
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1">
                <div className="overflow-x-auto border border-slate-200 rounded">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                        <th className="py-2 px-3 font-semibold">Especificación</th>
                        <th className="py-2 px-3 font-semibold">Valor / Tolerancia</th>
                        <th className="py-2 px-3 font-semibold">Norma</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {product.specs.map((spec, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 px-3 font-medium text-slate-800">{spec.label}</td>
                          <td className="py-1.5 px-3 text-slate-700 tabular-nums">{spec.value}</td>
                          <td className="py-1.5 px-3 font-mono text-slate-500">{spec.standard || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded p-3">
                  <span className="font-semibold text-slate-900">Aplicación en República Dominicana: </span>
                  {product.rdEnvironmentNotes}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'normas' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-4 font-semibold">Código y Versión</th>
                  <th className="py-3 px-4 font-semibold">Institución</th>
                  <th className="py-3 px-4 font-semibold">Resumen y Requisitos Clave</th>
                  <th className="py-3 px-4 font-semibold">Última Revisión</th>
                  <th className="py-3 px-4 font-semibold text-right">Nivel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredNorms.map((norm) => (
                  <tr key={norm.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-mono font-semibold text-slate-900">{norm.code}</div>
                      <div className="text-slate-600 mt-0.5">{norm.title}</div>
                      <div className="text-slate-500 mt-1">{norm.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-[200px]">{norm.institution}</td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-md space-y-1.5">
                      <p>{norm.summary}</p>
                      <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                        {norm.keyRequirements.map((req, rIdx) => (
                          <li key={rIdx}>{req}</li>
                        ))}
                      </ul>
                      {norm.validityAlert && (
                        <div className="mt-1.5 p-2 bg-amber-50 border border-amber-200 rounded text-amber-900">
                          Alerta de vigencia: {norm.validityAlert}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      <div>{norm.lastReviewed}</div>
                      <div className="text-slate-400 font-sans mt-0.5">{norm.version}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <LevelBadge level={norm.level} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
