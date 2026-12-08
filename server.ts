import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { buildLocalComplianceReport } from './src/data/complianceEngine.ts';
import { RD_PROVINCES } from './src/data/dominicanNorms.ts';
import { MACCAFERRI_PRODUCTS } from './src/data/maccaferriSpecs.ts';
import { ComplianceQuery, ProjectNature, ProjectPhase, SoilType, WorkType, ZoneFlag } from './src/types/compliance.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      productsCount: MACCAFERRI_PRODUCTS.length,
    });
  });

  app.post('/api/compliance/analyze', async (req, res) => {
    try {
      const body = req.body as { query?: ComplianceQuery; useAi?: boolean };
      if (!body || !body.query) {
        return res.status(400).json({ error: 'Se requiere el objeto de consulta normativa (query).' });
      }

      const baseQuery = body.query;
      const shouldUseAi = Boolean(body.useAi);

      if (!shouldUseAi) {
        const localReport = buildLocalComplianceReport(baseQuery);
        return res.json({ report: localReport });
      }

      const ai = getGeminiClient();
      if (!ai) {
        const localReport = buildLocalComplianceReport(baseQuery);
        localReport.aiNotice =
          'Clave GEMINI_API_KEY no configurada en Settings > Secrets. Se muestra el análisis completo generado exclusivamente por el motor determinístico sobre la base normativa local verificada.';
        return res.json({ report: localReport });
      }

      const validProductIds = MACCAFERRI_PRODUCTS.map((p) => `${p.id} (${p.shortName})`).join(', ');
      const validProvinces = RD_PROVINCES.map((p) => p.name).join(', ');

      const extractionPrompt = `
Eres un ingeniero civil senior experto en normativa de República Dominicana (MOPC, MIMARENA, INDRHI, INDOCAL, CODIA, Ley 64-00, Ley 305-68, R-001, R-024) y soluciones Maccaferri.
Analiza la siguiente consulta del usuario y contexto seleccionado:
- Texto libre: "${baseQuery.naturalQuery || 'Sin texto libre'}"
- Productos preseleccionados: ${JSON.stringify(baseQuery.productIds)}
- Tipos de obra preseleccionados: ${JSON.stringify(baseQuery.workTypes)}
- Provincia preseleccionada: "${baseQuery.province}"
- Zonas especiales preseleccionadas: ${JSON.stringify(baseQuery.zoneFlags)}
- Suelos preseleccionados: ${JSON.stringify(baseQuery.soilTypes)}
- Naturaleza: "${baseQuery.projectNature}"
- Fase: "${baseQuery.projectPhase}"

Catálogo válido de productIds: ${validProductIds}.
Catálogo válido de workTypes: muro_contencion, proteccion_talud, control_erosion, obra_hidraulica, carretera, proteccion_costera, mineria.
Catálogo válido de provinces: ${validProvinces}.
Catálogo válido de zoneFlags: costera, area_protegida, cuenca_rio, urbana, minera.
Catálogo válido de soilTypes: arcilloso, arenoso, rocoso, relleno, freatico_alto, pendiente_alta.

Instrucciones:
1. Extrae o confirma los criterios técnicos relevantes usando exclusivamente los IDs válidos listados arriba (conserva las selecciones del usuario y añade las inferidas del texto libre).
2. Redacta un resumen ejecutivo técnico (máximo 120 palabras) en español profesional, usando lenguaje prudente ("principales normativas identificadas", "requisitos habituales", "según la información disponible a la fecha"), sin inventar números de decretos inexistentes.
3. Redacta una recomendación técnica adicional específica para el terreno y sistema Maccaferri elegido (máximo 70 palabras).
`;

      try {
        const aiResponse = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: extractionPrompt,
          config: {
            systemInstruction:
              'Responde estrictamente en JSON válido conforme al esquema. Nunca inventes leyes ni resoluciones fuera de RD. Mantén tono técnico de ingeniería civil.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                workTypes: { type: Type.ARRAY, items: { type: Type.STRING } },
                province: { type: Type.STRING },
                zoneFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
                soilTypes: { type: Type.ARRAY, items: { type: Type.STRING } },
                projectNature: { type: Type.STRING },
                projectPhase: { type: Type.STRING },
                executiveOverview: { type: Type.STRING },
                fieldRecommendationTitle: { type: Type.STRING },
                fieldRecommendationDetail: { type: Type.STRING },
              },
            },
          },
        });

        const parsed = JSON.parse((aiResponse.text ?? '{}').trim()) as {
          productIds?: string[];
          workTypes?: string[];
          province?: string;
          zoneFlags?: string[];
          soilTypes?: string[];
          projectNature?: string;
          projectPhase?: string;
          executiveOverview?: string;
          fieldRecommendationTitle?: string;
          fieldRecommendationDetail?: string;
        };

        const validProdSet = new Set(MACCAFERRI_PRODUCTS.map((p) => p.id));
        const validWorkSet = new Set<WorkType>([
          'muro_contencion',
          'proteccion_talud',
          'control_erosion',
          'obra_hidraulica',
          'carretera',
          'proteccion_costera',
          'mineria',
        ]);
        const validZoneSet = new Set<ZoneFlag>(['costera', 'area_protegida', 'cuenca_rio', 'urbana', 'minera']);
        const validSoilSet = new Set<SoilType>(['arcilloso', 'arenoso', 'rocoso', 'relleno', 'freatico_alto', 'pendiente_alta']);
        const validProvinceSet = new Set(RD_PROVINCES.map((p) => p.name));

        const mergedQuery: ComplianceQuery = {
          ...baseQuery,
          productIds: Array.from(
            new Set([
              ...baseQuery.productIds,
              ...(parsed.productIds || []).filter((id) => validProdSet.has(id)),
            ])
          ),
          workTypes: Array.from(
            new Set([
              ...baseQuery.workTypes,
              ...((parsed.workTypes || []).filter((w) => validWorkSet.has(w as WorkType)) as WorkType[]),
            ])
          ),
          province: parsed.province && validProvinceSet.has(parsed.province) ? parsed.province : baseQuery.province,
          zoneFlags: Array.from(
            new Set([
              ...baseQuery.zoneFlags,
              ...((parsed.zoneFlags || []).filter((z) => validZoneSet.has(z as ZoneFlag)) as ZoneFlag[]),
            ])
          ),
          soilTypes: Array.from(
            new Set([
              ...baseQuery.soilTypes,
              ...((parsed.soilTypes || []).filter((s) => validSoilSet.has(s as SoilType)) as SoilType[]),
            ])
          ),
          projectNature:
            parsed.projectNature === 'publica' || parsed.projectNature === 'privada'
              ? (parsed.projectNature as ProjectNature)
              : baseQuery.projectNature,
          projectPhase:
            parsed.projectPhase === 'diseno' ||
            parsed.projectPhase === 'permisos' ||
            parsed.projectPhase === 'construccion' ||
            parsed.projectPhase === 'control_calidad'
              ? (parsed.projectPhase as ProjectPhase)
              : baseQuery.projectPhase,
        };

        const report = buildLocalComplianceReport(mergedQuery);
        report.engineSource = 'hybrid-ai';
        report.aiModelLabel = 'Gemini 4 Flash (grounded)';

        if (parsed.executiveOverview && parsed.executiveOverview.trim().length > 20) {
          report.executiveSummary.overview = parsed.executiveOverview.trim();
        }
        if (parsed.fieldRecommendationTitle && parsed.fieldRecommendationDetail) {
          report.executiveSummary.criticalPriorities.push({
            title: parsed.fieldRecommendationTitle.trim(),
            detail: parsed.fieldRecommendationDetail.trim(),
            level: 'Buena práctica',
          });
        }

        return res.json({ report });
      } catch (aiError) {
        const message = aiError instanceof Error ? aiError.message : 'Error al consultar el servicio de IA.';
        const localReport = buildLocalComplianceReport(baseQuery);
        localReport.aiNotice = `Servicio IA no disponible (${message}). Informe generado desde el motor determinístico local verificado.`;
        return res.json({ report: localReport });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error interno del servidor.';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GeoNorma RD server running on http://localhost:${PORT}`);
  });
}

startServer();
