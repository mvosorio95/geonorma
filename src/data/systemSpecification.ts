export const SYSTEM_SPECIFICATION = {
  userStories: [
    {
      id: 'US-01',
      role: 'Ingeniero Proyectista (CODIA)',
      story: 'Como ingeniero proyectista, quiero ingresar una descripción en lenguaje natural (ej. "gaviones en Santiago, terreno arcilloso, obra privada") o filtrar por producto y zona, para obtener en segundos el mapa de normas MOPC, estudios R-024 y parámetros sísmicos R-001 aplicables.',
      priority: 'Crítica (MVP)',
    },
    {
      id: 'US-02',
      role: 'Contratista / Residente de Obra',
      story: 'Como contratista de obra, quiero acceder a un checklist ordenado de permisos (CODIA, MIMARENA, INDRHI, Ayuntamiento, MOPC) y requisitos de recepción de materiales (ASTM A975, desgaste Los Ángeles, filtro MacTex®), para evitar paralizaciones o rechazos en inspección.',
      priority: 'Crítica (MVP)',
    },
    {
      id: 'US-03',
      role: 'Asesor Técnico / Especificador Maccaferri',
      story: 'Como técnico comercial de Maccaferri, quiero consultar el Modo Producto y la base local de especificaciones (GalMac®, PoliMac®, MacGrid®, Colchón Reno®) adaptadas a ambientes costeros o fluviales de RD, para entregar a clientes especificaciones técnicas listas para pliego (Ley 340-06).',
      priority: 'Alta (MVP)',
    },
    {
      id: 'US-04',
      role: 'Gerente de Proyecto / Promotor',
      story: 'Como gerente de proyecto, quiero utilizar un Modo Guiado paso a paso y exportar el informe a PDF o checklist imprimible, para coordinar los trámites legales y ambientales antes de iniciar movimientos de tierra.',
      priority: 'Alta (MVP)',
    },
    {
      id: 'US-05',
      role: 'Administrador de Conocimiento Normativo',
      story: 'Como curador técnico, quiero registrar la versión, institución emisora y fecha de última revisión de cada norma o resolución en la base de conocimiento, para emitir alertas de vigencia ante cambios en reglamentos MOPC o MIMARENA.',
      priority: 'Media (Fase 2)',
    },
  ],
  kbSchema: {
    description: 'Modelo relacional / documental versionado para desacoplar la lógica normativa de la interfaz y auditar cada actualización oficial.',
    entities: [
      {
        name: 'maccaferri_systems',
        fields: 'id, name, category, mesh_geometry, wire_coating (GalMac/PoliMac), standards[], specs_json, rd_environment_notes, version, updated_at',
      },
      {
        name: 'dominican_norms',
        fields: 'id, code, title, institution (MOPC/MIMARENA/INDRHI/INDOCAL/CODIA), category, mandatory_level, triggers_json (work_types, zones, project_nature), key_requirements[], version, last_reviewed_at, validity_alert',
      },
      {
        name: 'geotech_seismic_matrix',
        fields: 'province_id, municipality, seismic_zone (R-001 Zona I/II), dominant_soils[], required_studies[], min_factors_of_safety',
      },
      {
        name: 'permission_workflows',
        fields: 'id, institution, step_order, trigger_condition, required_docs[], sla_days, official_decree_ref',
      },
      {
        name: 'norm_audit_log',
        fields: 'audit_id, norm_id, previous_version, new_version, change_summary, verified_by, verified_at',
      },
    ],
  },
  userFlows: [
    {
      title: 'Flujo A: Consulta en Lenguaje Natural con Gaviones (Santiago, Obra Privada)',
      steps: [
        '1. Usuario escribe en Modo Proyecto: "gabiones para protección de talud en Santiago, terreno arcilloso, obra privada".',
        '2. El analizador extrae entidades: Producto = Gaviones Caja + MacTex® N; Obra = Protección de Talud; Provincia = Santiago (Zona Sísmica I); Suelo = Arcilloso; Naturaleza = Privada.',
        '3. El motor cruza con Reglamentos MOPC (R-024 geotécnico, R-001 sismo Zona I), Ley 64-00 (MIMARENA), Ley 176-07 (Ayuntamiento de Santiago) y ASTM A975.',
        '4. Entrega 8 secciones accionables: alerta inmediata de no usar arcilla plástica tras el muro sin filtro MacTex® N, orden de permisos (CODIA → MIMARENA → Ayuntamiento → MOPC) y especificaciones de piedra y alambre.',
      ],
    },
    {
      title: 'Flujo B: Modo Guiado / Producto con Terramesh® y MacGrid® (Carretera / Zona Costera)',
      steps: [
        '1. Usuario selecciona Modo Guiado: Paso 1 (La Altagracia + Zona Costera 60 m) → Paso 2 (Suelo arenoso/calizo) → Paso 3 (Carretera / Muro > 6 m) → Paso 4 (Sistema Terramesh® + MacGrid® WG).',
        '2. El motor activa reglas críticas de la Ley 305-68 (franja marítimo-terrestre de 60 m), recubrimiento polimérico PoliMac® obligatorio por salinidad y diseño MSE bajo FHWA-NHI-10-024 / AASHTO LRFD.',
        '3. Usuario marca los permisos completados en el checklist interactivo, guarda la consulta como plantilla y exporta a PDF para el expediente técnico del proyecto.',
      ],
    },
  ],
  architecture: [
    {
      layer: 'Capa de Presentación (React + TypeScript + Tailwind CSS)',
      detail: 'Interfaz modular con 3 modos de entrada (Proyecto, Producto, Guiado), base técnica local consultable, persistencia de historial/favoritos en localStorage y hojas de impresión vectorial (@media print) para exportación a PDF.',
    },
    {
      layer: 'Motor Determinístico de Reglas Normativas (Grounded Knowledge Engine)',
      detail: 'Evalúa de forma auditable y determinística las combinaciones de producto, obra, provincia sísmica, zona especial (costera/cuenca/SINAP) y tipo de suelo contra la base local verificada, evitando alucinaciones de códigos legales.',
    },
    {
      layer: 'Capa de Enriquecimiento Semántico Server-Side (Express + @google/genai)',
      detail: 'Endpoint /api/compliance/analyze que utiliza Gemini (gemini-4-hydrogen) con grounding estricto sobre el contexto local recuperado para interpretar consultas abiertas complejas y redactar recomendaciones contextualizadas, preservando trazabilidad y descargos.',
    },
    {
      layer: 'Capa de Gobernanza y Versionado Normativo',
      detail: 'Cada norma almacena código oficial, entidad emisora, versión y fecha de última revisión para alertar al ingeniero cuando un reglamento está en proceso de actualización (ej. R-001 o Ley de Aguas).',
    },
  ],
  risksAndMitigations: [
    {
      risk: 'Alucinación de decretos, artículos legales o tolerancias técnicas por parte del LLM',
      severity: 'Crítico',
      mitigation: 'Arquitectura RAG / Grounded Rules Engine: todos los códigos (R-001, R-024, Ley 64-00, ASTM A975) provienen exclusivamente de la base local curada y versionada; la IA solo sintetiza y contextualiza sobre hechos recuperados.',
    },
    {
      risk: 'Desactualización ante nuevas resoluciones de MIMARENA, MOPC o Ayuntamientos',
      severity: 'Alto',
      mitigation: 'Campos explícitos de "Fecha de última verificación", alertas de vigencia visibles en cada reporte y flujo de auditoría periódica con especialistas CODIA.',
    },
    {
      risk: 'Uso del sistema como sustituto de cálculo estructural o asesoría legal vinculante',
      severity: 'Alto',
      mitigation: 'Descargo de responsabilidad permanente en pantalla y en reportes impresos, evitando lenguaje absoluto ("todas las normas") en favor de "principales requisitos identificados a la fecha".',
    },
    {
      risk: 'Subestimación de requisitos locales municipales (arbitrios, retiros, colindancias)',
      severity: 'Medio',
      mitigation: 'Inclusión obligatoria de la verificación ante Planeamiento Urbano del Ayuntamiento (Ley 176-07) dentro del orden de tramitación.',
    },
  ],
  roadmap: [
    {
      phase: 'Fase 1 — MVP Funcional (Actual)',
      scope: 'Motor híbrido (reglas locales + Gemini NLU), 3 modos de consulta (Proyecto, Producto, Guiado), base local de 8 sistemas Maccaferri y 13 marcos normativos RD, checklist interactivo, historial/plantillas locales y exportación a PDF.',
    },
    {
      phase: 'Fase 2 — Base Cloud & Gestión Normativa',
      scope: 'Autenticación multiusuario para equipos de ingeniería, almacenamiento centralizado de expedientes, panel de curación normativa con changelog y alertas por correo cuando cambie una resolución MOPC/MIMARENA.',
    },
    {
      phase: 'Fase 3 — Integración GIS y Pre-dimensionamiento',
      scope: 'Consulta geoespacial automática por coordenadas UTM (cruce con capas SINAP, cuencas INDRHI, franja 60 m Ley 305-68 y mapa sísmico R-001) más enlaces directos a memorias preliminares MacStars W.',
    },
  ],
};
