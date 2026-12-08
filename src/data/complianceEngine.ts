import {
  ComplianceQuery,
  ComplianceReport,
  ComplianceStep,
  EnvironmentalRule,
  GeotechRequirement,
  PermissionItem,
  SoilType,
  TechnicalNormItem,
  ValidityAlert,
  WorkType,
  ZoneFlag,
} from '../types/compliance';
import { DOMINICAN_NORMS, RD_PROVINCES } from './dominicanNorms';
import { MACCAFERRI_PRODUCTS } from './maccaferriSpecs';

const DISCLAIMER_TEXT =
  'DESCARGO DE RESPONSABILIDAD: GeoNorma RD es una herramienta técnica de apoyo y orientación informativa. No constituye dictamen legal, asesoría jurídica vinculante ni sustituye el criterio, cálculo o firma de ingenieros colegiados (CODIA). La responsabilidad final del cumplimiento normativo recae en el profesional y entidad promotora a cargo del proyecto. Verifique siempre la vigencia de las resoluciones directamente ante MOPC, MIMARENA, INDRHI y el Ayuntamiento correspondiente.';

export function parseNaturalLanguageQuery(text: string, baseQuery: ComplianceQuery): ComplianceQuery {
  const lower = text.toLowerCase();
  const next: ComplianceQuery = {
    ...baseQuery,
    productIds: [...baseQuery.productIds],
    workTypes: [...baseQuery.workTypes],
    zoneFlags: [...baseQuery.zoneFlags],
    soilTypes: [...baseQuery.soilTypes],
  };

  // Products detection
  const productMatchers: { id: string; keywords: string[] }[] = [
    { id: 'gaviones-caja', keywords: ['gavion', 'gavión', 'gaviones', 'caja', 'muro de piedra'] },
    { id: 'colchon-reno', keywords: ['reno', 'colchon', 'colchón', 'colchoneta'] },
    { id: 'terramesh-system', keywords: ['terramesh', 'mse', 'suelo reforzado'] },
    { id: 'green-terramesh', keywords: ['green terramesh', 'vegetado', 'verde', 'bioingenier'] },
    { id: 'macgrid-wg-eg', keywords: ['macgrid', 'geomalla', 'geogrid'] },
    { id: 'mactex-geotextil', keywords: ['mactex', 'geotextil', 'filtro'] },
    { id: 'macmat-erosion', keywords: ['macmat', 'geomanto', 'biomanto', 'hidrosiembra'] },
    { id: 'mactube-costero', keywords: ['mactube', 'geotubo', 'espigon', 'espigón', 'rompeolas'] },
  ];

  for (const pm of productMatchers) {
    if (pm.keywords.some((kw) => lower.includes(kw)) && !next.productIds.includes(pm.id)) {
      next.productIds.push(pm.id);
    }
  }

  // Work types detection
  const workMatchers: { type: WorkType; keywords: string[] }[] = [
    { type: 'muro_contencion', keywords: ['muro', 'contencion', 'contención', 'retencion', 'retención', 'estribo'] },
    { type: 'proteccion_talud', keywords: ['talud', 'ladera', 'deslizamiento', 'derrumbe', 'corte'] },
    { type: 'control_erosion', keywords: ['erosion', 'erosión', 'escorrentia', 'escorrentía', 'revegetacion'] },
    { type: 'obra_hidraulica', keywords: ['rio', 'río', 'cauce', 'canal', 'hidraulic', 'hidráulic', 'encauzamiento', 'socavacion', 'socavación', 'cañada', 'arroyo', 'yuna', 'yaque', 'ozama'] },
    { type: 'carretera', keywords: ['carretera', 'autopista', 'vial', 'via', 'vía', 'puente', 'camino', 'pavimento'] },
    { type: 'proteccion_costera', keywords: ['costa', 'costera', 'costero', 'playa', 'mar', 'maritimo', 'marítimo', 'litoral', 'hotel'] },
    { type: 'mineria', keywords: ['mina', 'mineria', 'minería', 'relave', 'escombrera', 'cotui', 'cotuí', 'cantera'] },
  ];

  for (const wm of workMatchers) {
    if (wm.keywords.some((kw) => lower.includes(kw)) && !next.workTypes.includes(wm.type)) {
      next.workTypes.push(wm.type);
    }
  }

  // Province detection
  const provinceKeywords: { match: string[]; province: string }[] = [
    { match: ['santiago', 'cibao'], province: 'Santiago' },
    { match: ['santo domingo', 'distrito nacional', 'dn', 'ozama'], province: 'Santo Domingo / Distrito Nacional' },
    { match: ['altagracia', 'punta cana', 'bavaro', 'bávaro', 'higuey', 'higüey'], province: 'La Altagracia (Punta Cana / Bávaro)' },
    { match: ['puerto plata', 'sosua', 'sosúa', 'cabarete'], province: 'Puerto Plata' },
    { match: ['samana', 'samaná', 'las terrenas'], province: 'Samaná' },
    { match: ['san cristobal', 'san cristóbal', 'haina'], province: 'San Cristóbal' },
    { match: ['la vega', 'jarabacoa', 'constanza'], province: 'La Vega / Jarabacoa / Constanza' },
    { match: ['duarte', 'san francisco', 'bajo yuna', 'yuna'], province: 'Duarte (San Francisco / Bajo Yuna)' },
    { match: ['barahona', 'pedernales', 'bahoruco'], province: 'Barahona / Pedernales' },
    { match: ['cotui', 'cotuí', 'sanchez ramirez', 'sánchez ramírez'], province: 'Sánchez Ramírez (Cotuí)' },
    { match: ['romana', 'san pedro', 'juan dolio'], province: 'San Pedro de Macorís / La Romana' },
    { match: ['monte cristi', 'montecristi', 'valverde', 'mao'], province: 'Monte Cristi / Valverde' },
  ];

  for (const pk of provinceKeywords) {
    if (pk.match.some((kw) => lower.includes(kw))) {
      next.province = pk.province;
      break;
    }
  }

  // Zone flags detection
  const flagMatchers: { flag: ZoneFlag; keywords: string[] }[] = [
    { flag: 'costera', keywords: ['costera', 'costero', 'costa', 'playa', 'mar', 'litoral', '60 m', 'pleamar'] },
    { flag: 'area_protegida', keywords: ['area protegida', 'área protegida', 'parque nacional', 'reserva', 'sinap', 'manglar'] },
    { flag: 'cuenca_rio', keywords: ['rio', 'río', 'arroyo', 'cañada', 'cuenca', 'cauce', 'ribera', 'yuna', 'yaque'] },
    { flag: 'urbana', keywords: ['urbana', 'urbano', 'ciudad', 'residencial', 'urbanizacion', 'urbanización', 'ayuntamiento'] },
    { flag: 'minera', keywords: ['mina', 'minera', 'minería', 'concesion', 'relave'] },
  ];

  for (const fm of flagMatchers) {
    if (fm.keywords.some((kw) => lower.includes(kw)) && !next.zoneFlags.includes(fm.flag)) {
      next.zoneFlags.push(fm.flag);
    }
  }

  // Soil types detection
  const soilMatchers: { soil: SoilType; keywords: string[] }[] = [
    { soil: 'arcilloso', keywords: ['arcill', 'expansiv', 'plastico', 'plástico', 'limo'] },
    { soil: 'arenoso', keywords: ['arenos', 'arena', 'granular', 'suelto'] },
    { soil: 'rocoso', keywords: ['rocos', 'roca', 'caliz', 'caliza', 'carst'] },
    { soil: 'relleno', keywords: ['relleno', 'antropico', 'antrópico', 'escombro'] },
    { soil: 'freatico_alto', keywords: ['freatico', 'freático', 'saturado', 'agua subterranea', 'humedo', 'húmedo'] },
    { soil: 'pendiente_alta', keywords: ['pendiente', 'empinado', 'escarpado', 'inclinado', 'fuerte pendiente'] },
  ];

  for (const sm of soilMatchers) {
    if (sm.keywords.some((kw) => lower.includes(kw)) && !next.soilTypes.includes(sm.soil)) {
      next.soilTypes.push(sm.soil);
    }
  }

  // Nature detection
  if (lower.includes('publica') || lower.includes('pública') || lower.includes('licitacion') || lower.includes('licitación') || lower.includes('mopc') || lower.includes('estatal')) {
    next.projectNature = 'publica';
  } else if (lower.includes('privada') || lower.includes('privado') || lower.includes('residencial') || lower.includes('hotel')) {
    next.projectNature = 'privada';
  }

  // Sensible defaults if nothing explicit was matched
  if (next.productIds.length === 0) {
    if (next.workTypes.includes('obra_hidraulica')) {
      next.productIds.push('colchon-reno', 'mactex-geotextil');
    } else if (next.workTypes.includes('proteccion_costera')) {
      next.productIds.push('mactube-costero', 'gaviones-caja');
    } else {
      next.productIds.push('gaviones-caja', 'mactex-geotextil');
    }
  }

  if (next.workTypes.length === 0) {
    next.workTypes.push('muro_contencion');
  }

  return next;
}

export function buildLocalComplianceReport(rawQuery: ComplianceQuery): ComplianceReport {
  const query: ComplianceQuery = rawQuery.naturalQuery.trim()
    ? parseNaturalLanguageQuery(rawQuery.naturalQuery, rawQuery)
    : {
        ...rawQuery,
        productIds: rawQuery.productIds.length > 0 ? rawQuery.productIds : ['gaviones-caja'],
        workTypes: rawQuery.workTypes.length > 0 ? rawQuery.workTypes : (['muro_contencion'] as WorkType[]),
      };

  const matchedProducts = MACCAFERRI_PRODUCTS.filter((p) => query.productIds.includes(p.id));
  const provinceMeta = RD_PROVINCES.find((p) => p.name === query.province) || RD_PROVINCES[0];

  const isCoastal = query.zoneFlags.includes('costera') || query.workTypes.includes('proteccion_costera');
  const isRiver = query.zoneFlags.includes('cuenca_rio') || query.workTypes.includes('obra_hidraulica');
  const isProtected = query.zoneFlags.includes('area_protegida');
  const isUrban = query.zoneFlags.includes('urbana');
  const isMining = query.zoneFlags.includes('minera') || query.workTypes.includes('mineria');
  const isPublic = query.projectNature === 'publica';
  const isClay = query.soilTypes.includes('arcilloso');
  const isHighWater = query.soilTypes.includes('freatico_alto') || isRiver;
  const isSteep = query.soilTypes.includes('pendiente_alta') || query.workTypes.includes('proteccion_talud');

  // 1. Permissions Checklist
  const permissions: PermissionItem[] = [];
  let orderCounter = 1;

  permissions.push({
    id: 'perm-codia',
    name: 'Visado Profesional de Planos y Memorias de Cálculo (Estructural, Geotécnica/Hidráulica)',
    institution: 'Colegio Dominicano de Ingenieros, Arquitectos y Agrimensores (CODIA)',
    mandatory: true,
    level: 'Obligatorio',
    order: orderCounter++,
    requiredDocuments: [
      'Planos constructivos firmados con número de exequátur vigente',
      'Memoria de cálculo geotécnico y estabilidad de muro/talud',
      'Informe de estudio de suelos conforme a R-024',
    ],
    estimatedTime: '5 – 10 días laborables',
    officialReference: 'Ley 6200 sobre el Ejercicio de la Ingeniería y Arquitectura',
    triggerReason: 'Requisito legal transversal para toda obra de ingeniería civil en RD.',
  });

  permissions.push({
    id: 'perm-mimarena-eia',
    name: isProtected || isCoastal || isRiver || isMining ? 'Evaluación / Licencia Ambiental (DIA o EsIA según Categoría)' : 'Categorización y Autorización Ambiental (Constancia Ambiental / DIA)',
    institution: 'Ministerio de Medio Ambiente y Recursos Naturales (MIMARENA)',
    mandatory: true,
    level: 'Obligatorio',
    order: orderCounter++,
    requiredDocuments: [
      'Formulario de Solicitud de Registro / Categorización Ambiental',
      'Coordenadas poligonales UTM del emplazamiento y descripción de movimiento de tierras',
      'Plan de Manejo y Adecuación Ambiental (control de sedimentos y escorrentía)',
    ],
    estimatedTime: '15 – 45 días laborables (según categoría A/B/C/D)',
    officialReference: 'Ley 64-00 y Compendio de Reglamentos de Autorizaciones Ambientales',
    triggerReason: isProtected
      ? 'Proximidad o intersección con área protegida SINAP exige evaluación ambiental rigurosa.'
      : 'Requerido previo al inicio de excavaciones, cortes de talud o intervención en cuerpos de agua.',
  });

  if (isCoastal) {
    permissions.push({
      id: 'perm-costas-305',
      name: 'No Objeción y Permiso de Intervención en Franja Marítimo-Terrestre (60 m)',
      institution: 'MIMARENA (Viceministerio de Recursos Costeros y Marinos) / MITUR',
      mandatory: true,
      level: 'Obligatorio',
      order: orderCounter++,
      requiredDocuments: [
        'Levantamiento topobatimétrico referenciado a la línea de pleamar ordinaria',
        'Estudio de dinámica litoral, oleaje extremo y transporte de sedimentos',
        'Justificación técnica del sistema (ej. MacTube® / gavión con recubrimiento PoliMac®)',
      ],
      estimatedTime: '30 – 90 días laborables',
      officialReference: 'Ley 305-68 (Franja de 60 m) y Ley 64-00 Art. 147',
      triggerReason: 'Obra ubicada en zona costera o catalogada como defensa litoral.',
    });
  }

  if (isRiver) {
    permissions.push({
      id: 'perm-indrhi',
      name: 'No Objeción Técnica para Intervención en Cauces, Riberas o Drenajes Mayores',
      institution: 'Instituto Nacional de Recursos Hidráulicos (INDRHI)',
      mandatory: true,
      level: 'Obligatorio',
      order: orderCounter++,
      requiredDocuments: [
        'Estudio hidrológico e hidráulico (modelación de crecidas Tr = 50–100 años)',
        'Secciones transversales del cauce mostrando franja de protección de 30 m (Ley 64-00)',
        'Planos de detalle de uña de socavación y Colchón Reno® / Gaviones',
      ],
      estimatedTime: '20 – 45 días laborables',
      officialReference: 'Ley 5852 sobre Dominio de Aguas Terrestres y Reglamentos INDRHI',
      triggerReason: 'Intervención en cuenca hidrográfica, margen de río o canal hidráulico.',
    });
  }

  if (isUrban || query.projectNature === 'privada') {
    permissions.push({
      id: 'perm-ayuntamiento',
      name: 'Certificación de Uso de Suelo y No Objeción de Planeamiento Urbano',
      institution: `Ayuntamiento Municipal (${query.province.split('/')[0].trim()}) — Planeamiento Urbano`,
      mandatory: true,
      level: 'Obligatorio',
      order: orderCounter++,
      requiredDocuments: [
        'Certificado de Título de Propiedad y mensura catastral deslindada',
        'Planos arquitectónicos y de emplazamiento respetando retiros y linderos',
        'No objeción ambiental previa (cuando corresponda por escala)',
      ],
      estimatedTime: '10 – 25 días laborables',
      officialReference: 'Ley 176-07 del Distrito Nacional y los Municipios',
      triggerReason: 'Verifica linderos, retiros viales y compatibilidad urbanística del muro o estabilización.',
    });
  }

  permissions.push({
    id: 'perm-mopc-licencia',
    name: isPublic
      ? 'Aprobación Técnica y Tramitación de Proyecto ante MOPC / Supervisión'
      : 'Licencia de Construcción y Tramitación de Planos (Muros > 1.5 m o Infraestructura)',
    institution: 'Ministerio de Obras Públicas y Comunicaciones (MOPC) — Dirección de Tramitación de Planos',
    mandatory: true,
    level: 'Obligatorio',
    order: orderCounter++,
    requiredDocuments: [
      'Planos visados por CODIA y No Objeción Municipal',
      'Estudio geotécnico conforme a Reglamento R-024',
      'Memoria de cálculo estructural y sísmica conforme a Reglamento R-001',
      'Autorización Ambiental de MIMARENA',
    ],
    estimatedTime: '20 – 45 días laborables',
    officialReference: 'Reglamentos MOPC R-021, R-024, R-001 y R-004',
    triggerReason: 'Requisito legal para ejecución formal de estructuras de contención e infraestructura vial.',
  });

  if (isMining) {
    permissions.push({
      id: 'perm-mem',
      name: 'Aprobación de Estabilidad Geotécnica de Escombreras / Obras Mineras',
      institution: 'Ministerio de Energía y Minas (MEM) / Dirección General de Minería',
      mandatory: true,
      level: 'Obligatorio',
      order: orderCounter++,
      requiredDocuments: [
        'Plan de cierre o manejo de taludes y presas de colas',
        'Estudio geoquímico de drenaje ácido (para selección de PoliMac®)',
      ],
      estimatedTime: '30 – 60 días laborables',
      officialReference: 'Ley Minera 146-71 y Reglamentos MEM',
      triggerReason: 'Proyecto vinculado a actividad extractiva o estabilización minera.',
    });
  }

  if (isPublic) {
    permissions.push({
      id: 'perm-dgcp',
      name: 'Validación de Especificaciones Técnicas Genéricas y Control de Recepción',
      institution: 'Dirección General de Contrataciones Públicas (DGCP) / Entidad Contratante',
      mandatory: true,
      level: 'Obligatorio',
      order: orderCounter++,
      requiredDocuments: [
        'Pliego técnico basado en normas abiertas (ASTM A975, EN 10223-3, AASHTO M288)',
        'Certificados de laboratorio de origen e inspección en obra (MOPC R-004)',
      ],
      estimatedTime: 'Según cronograma de licitación',
      officialReference: 'Ley 340-06 y Decreto 416-23',
      triggerReason: 'Obra pública sujeta a contratación administrativa y auditoría técnica.',
    });
  } else {
    permissions.push({
      id: 'perm-dgodt',
      name: 'Verificación de Alineamiento de Ordenamiento Territorial y Zona de Riesgo',
      institution: 'DGODT (MEPyD) / Defensa Civil Municipal',
      mandatory: false,
      level: 'Recomendado',
      order: orderCounter++,
      requiredDocuments: ['Mapa de susceptibilidad a deslizamientos o inundaciones del emplazamiento'],
      estimatedTime: '5 – 10 días laborables',
      officialReference: 'Ley 368-22 de Ordenamiento Territorial y Uso de Suelo',
      triggerReason: 'Recomendado en laderas urbanas de alta pendiente o zonas inundables.',
    });
  }

  // 2. Technical Standards
  const technicalStandards: TechnicalNormItem[] = [
    {
      code: 'MOPC R-001 (Decreto 201-11)',
      title: 'Análisis y Diseño Sísmico de Muros y Taludes',
      institution: 'MOPC',
      scope: 'Diseño e Instalación',
      level: 'Obligatorio',
      details: `Proyecto emplazado en ${provinceMeta.name} (${provinceMeta.seismicZone}). Evaluar empuje dinámico sísmico (Mononobe-Okabe) y estabilidad global pseudoestática.`,
      acceptanceCriteria: 'Factor de seguridad pseudoestático FS ≥ 1.10–1.15 en sismo de diseño; estabilidad estática FS ≥ 1.50 al deslizamiento y ≥ 2.00 al volteo.',
    },
    {
      code: 'ASTM A975 / EN 10223-3',
      title: 'Especificación de Malla Hexagonal Doble Torsión y Recubrimientos',
      institution: 'ASTM / CEN (Adoptado por MOPC)',
      scope: 'Materiales y Tolerancias',
      level: 'Obligatorio',
      details: isCoastal || isMining || isHighWater
        ? 'Exigir alambre con recubrimiento metálico GalMac® (Zn-5%Al-MM) más recubrimiento polimérico extruido PoliMac® o PVC (mín. 0.50 mm) frente a corrosión marina, agua ácida o suelos agresivos.'
        : 'Alambre con recubrimiento metálico GalMac® (Zn-5%Al-MM) mín. 245 g/m². En contacto permanente con agua o suelos plásticos húmedos se recomienda adicionar PVC/PoliMac®.',
      acceptanceCriteria: 'Tolerancia diámetro alambre ±0.06 mm; tracción malla ≥ 42 kN/m (2.7 mm); cero destejido al corte de un alambre.',
    },
    {
      code: 'MOPC Especificaciones Generales de Carreteras / ASTM C131',
      title: 'Calidad de Piedra de Relleno y Proceso Constructivo de Gaviones',
      institution: 'MOPC / INDOCAL',
      scope: 'Control de Calidad y Ensayos',
      level: 'Obligatorio',
      details: 'Relleno con piedra sana, angular o subangular, limpia de arcilla, colocada manualmente en la cara vista y con tirantes internos cada 0.33 m de altura.',
      acceptanceCriteria: 'Desgaste Los Ángeles < 40%; absorción < 2.5%; tamaño 1.25–2.0× abertura de malla (100–200 mm en gavión, 80–150 mm en Reno); índice de vacíos ≤ 30–35%.',
    },
  ];

  if (query.productIds.some((id) => ['terramesh-system', 'green-terramesh', 'macgrid-wg-eg'].includes(id))) {
    technicalStandards.push({
      code: 'FHWA-NHI-10-024 / AASHTO LRFD / ASTM D6637',
      title: 'Diseño y Control de Muros MSE (Terramesh® y Geomallas MacGrid®)',
      institution: 'FHWA / AASHTO',
      scope: 'Diseño e Instalación',
      level: 'Obligatorio',
      details: 'Definir longitud mínima de refuerzo (L ≥ 0.7 H típicamente) y verificar arrancamiento, rotura a largo plazo considerando factores de reducción RF_CR, RF_ID y RF_D.',
      acceptanceCriteria: 'Relleno estructural con IP ≤ 6%, finos pasa tamiz #200 < 15%, compactación ≥ 95% Proctor Modificado (AASHTO T180).',
    });
  }

  if (query.productIds.includes('mactex-geotextil') || isClay || isRiver) {
    technicalStandards.push({
      code: 'AASHTO M288 / ASTM D4491 / ASTM D4751',
      title: 'Criterios de Filtración y Separación con Geotextil MacTex® N',
      institution: 'AASHTO / ASTM',
      scope: 'Materiales y Tolerancias',
      level: 'Obligatorio',
      details: 'Colocar geotextil no tejido punzonado como filtro detrás de todo muro de gaviones y debajo de colchones Reno® para retener finos sin generar presión hidrostática.',
      acceptanceCriteria: 'O90 ≤ D85 del suelo retenido; permitividad Ψ ≥ 0.5 s⁻¹ (suelos finos <50% pasa #200) y ≥ 0.2 s⁻¹; traslape mínimo 30–45 cm.',
    });
  }

  if (isRiver) {
    technicalStandards.push({
      code: 'FHWA HEC-11 / HEC-15 & Criterios INDRHI',
      title: 'Estabilidad Hidráulica y Protección contra Socavación',
      institution: 'INDRHI / FHWA',
      scope: 'Diseño e Instalación',
      level: 'Obligatorio',
      details: 'Dimensionar espesor de Colchón Reno® según esfuerzo cortante del flujo y velocidad máxima; incluir delantal flexible antisocavación al pie del talud.',
      acceptanceCriteria: 'Anclaje de uña por debajo de la profundidad máxima de socavación calculada para Tr = 50–100 años.',
    });
  }

  // 3. Geotechnical Requirements
  const geotech: GeotechRequirement[] = [
    {
      studyOrParam: 'Campaña de Exploración Geotécnica (SPT / Calicatas)',
      category: 'Estudio Previo',
      level: 'Obligatorio',
      specification:
        'Ejecutar mínimo 2 a 3 sondeos SPT (ASTM D1586) según longitud del muro/talud hasta profundidad ≥ 1.5×H por debajo del desplante o hasta estrato firme (N_SPT > 30).',
      rdReference: 'Reglamento MOPC R-024',
    },
    {
      studyOrParam: 'Parámetros de Resistencia al Corte y Peso Específico',
      category: 'Parámetro Mínimo',
      level: 'Obligatorio',
      specification:
        'Determinar cohesión efectiva (c′), ángulo de fricción interna (φ′), peso unitario húmedo/saturado (γ) y capacidad portante admisible (q_adm) de fundación.',
      rdReference: 'MOPC R-024 / ASTM D3080 / D4767',
    },
  ];

  if (isClay) {
    geotech.push({
      studyOrParam: 'Manejo de Suelos Arcillosos Expansivos / Plásticos',
      category: 'Criterio por Suelo/Pendiente',
      level: 'Obligatorio',
      specification:
        'Realizar Límites de Atterberg (LL, IP) e hinchamiento libre. Prohibido usar arcilla de alta plasticidad (CH/MH) como relleno estructural directo en Terramesh® o trasdós inmediato; sustituir por cuña granular drenante + filtro MacTex® N.',
      rdReference: 'MOPC R-024 / FHWA-NHI-10-024',
    });
  }

  if (isHighWater) {
    geotech.push({
      studyOrParam: 'Control de Nivel Freático y Subpresiones',
      category: 'Criterio por Suelo/Pendiente',
      level: 'Obligatorio',
      specification:
        'Instalar piezómetros o registrar nivel freático estabilizado. Diseñar subdrenaje de pie, chimenea drenante con MacDrain®/grava limpia y verificar estabilidad ante descenso rápido (rapid drawdown) en obras hidráulicas.',
      rdReference: 'MOPC R-024 / INDRHI',
    });
  }

  if (isSteep) {
    geotech.push({
      studyOrParam: 'Análisis de Estabilidad Global de Ladera (Equilibrio Límite)',
      category: 'Estudio Previo',
      level: 'Obligatorio',
      specification:
        'Modelar superficies de falla circulares y por cuñas (Bishop/Morgenstern-Price) incluyendo sobrecargas viales/edificios superiores y condición sísmica R-001.',
      rdReference: 'MOPC R-001 / R-024',
    });
  }

  if (query.soilTypes.includes('rocoso')) {
    geotech.push({
      studyOrParam: 'Evaluación de Macizo Rocoso y Cavidades Kársticas',
      category: 'Criterio por Suelo/Pendiente',
      level: 'Recomendado',
      specification:
        'En calizas kársticas dominicanas (ej. Santo Domingo Este, San Cristóbal, Este), evaluar RQD, buzamiento de discontinuidades y verificar necesidad de geomalla biaxial MacGrid® EG en la base para puenteo de oquedades.',
      rdReference: 'MOPC R-024',
    });
  }

  // 4. Environmental Considerations
  const environmental: EnvironmentalRule[] = [
    {
      topic: 'Gestión de Sedimentos, Escorrentía y Residuos de Excavación',
      institution: 'MIMARENA',
      level: 'Obligatorio',
      description:
        'Todo movimiento de tierras y corte de talud debe incorporar medidas de control de erosión temporal durante lluvias tropicales para evitar arrastre de sedimentos hacia drenajes o cauces.',
      mitigationMeasures: [
        'Trampas de sedimentos y barreras de geotextil temporales aguas abajo del frente de obra.',
        'Disposición de material sobrante únicamente en botaderos autorizados por MIMARENA y el Ayuntamiento.',
        'Revegetación inmediata de taludes expuestos (ej. MacMat® + hidrosiembra con especies adaptadas).',
      ],
      legalBasis: 'Ley 64-00 y Plan de Manejo y Adecuación Ambiental (PMAA)',
    },
  ];

  if (isRiver) {
    environmental.push({
      topic: 'Protección de Franja Ribereña (30 m) y Calidad del Agua',
      institution: 'MIMARENA / INDRHI',
      level: 'Obligatorio',
      description:
        'La Ley 64-00 establece una zona de protección de 30 metros a ambos lados de ríos y arroyos. Las obras de encauzamiento con Colchón Reno® o gaviones requieren justificación como obra de protección hidráulica sin obstruir el flujo ecológico.',
      mitigationMeasures: [
        'Ejecutar trabajos en cauce preferiblemente en época de estiaje con ataguías temporales limpias.',
        'Evitar vertido de hormigón fresco, combustibles o aceites de maquinaria al lecho fluvial.',
        'Preferir acabados vegetados en taludes superiores (Green Terramesh® / MacMat®) para restaurar hábitat ribereño.',
      ],
      legalBasis: 'Ley 64-00 Art. 129 y Ley 5852',
    });
  }

  if (isCoastal) {
    environmental.push({
      topic: 'Restricciones en Franja Marítimo-Terrestre (60 m) y Ecosistemas Costeros',
      institution: 'MIMARENA — Viceministerio de Recursos Costeros',
      level: 'Obligatorio',
      description:
        'Prohibida toda intervención que altere arrecifes, praderas marinas, manglares o zonas de anidamiento de tortugas sin licencia ambiental expresa y estudios de impacto litoral.',
      mitigationMeasures: [
        'Cortinas antiturbidez durante instalación de geotubos MacTube® o colchones marinos.',
        'Uso obligatorio de recubrimiento PoliMac® libre de liberación de metales pesados en medio marino.',
      ],
      legalBasis: 'Ley 305-68 y Ley 64-00 Art. 147',
    });
  }

  if (isProtected) {
    environmental.push({
      topic: 'Restricción Estricta en Sistema Nacional de Áreas Protegidas (SINAP)',
      institution: 'MIMARENA — Dirección de Áreas Protegidas',
      level: 'Obligatorio',
      description:
        'Cualquier obra dentro o en zona de amortiguamiento de un área protegida exige compatibilidad de plan de manejo y preferentemente soluciones de bioingeniería de bajo impacto visual.',
      mitigationMeasures: [
        'Priorizar Green Terramesh® y MacMat® con vegetación nativa en lugar de pantallas rígidas de hormigón.',
        'Prohibida la extracción de piedra de relleno dentro de cauces o áreas protegidas sin concesión.',
      ],
      legalBasis: 'Ley Sectorial de Áreas Protegidas 202-04',
    });
  }

  // 5. Validity Alerts
  const relevantNorms = DOMINICAN_NORMS.filter((norm) => {
    const workMatch = norm.appliesTo.some((wt) => query.workTypes.includes(wt));
    const zoneMatch = !norm.zoneTriggers || norm.zoneTriggers.some((zf) => query.zoneFlags.includes(zf));
    const natureMatch = !norm.natureTrigger || norm.natureTrigger === query.projectNature;
    return workMatch && zoneMatch && natureMatch;
  });

  const validityAlerts: ValidityAlert[] = relevantNorms
    .filter((n) => n.validityAlert)
    .map((n) => ({
      normCode: n.code,
      status: n.zoneTriggers ? 'Crítica por zona especial' : 'Sujeta a actualización técnica',
      lastVerified: n.lastReviewed,
      source: n.institution,
      note: n.validityAlert!,
    }));

  if (validityAlerts.length === 0) {
    validityAlerts.push({
      normCode: 'Compendio Reglamentario MOPC / MIMARENA',
      status: 'Vigente con revisión periódica',
      lastVerified: '2026-07-12',
      source: 'MOPC / MIMARENA / INDOCAL',
      note: 'Verificar tasas administrativas municipales vigentes y requisitos digitales en ventanilla única MOPC antes del sometimiento formal.',
    });
  }

  // 6. Step-by-step Compliance Plan
  const stepByStepPlan: ComplianceStep[] = [
    {
      stepNumber: 1,
      phase: 'Factibilidad y Terreno',
      title: 'Levantamiento topográfico y Estudio Geotécnico (MOPC R-024)',
      responsible: 'Ingeniero Geotécnico / Topógrafo (CODIA)',
      deliverable: 'Informe geotécnico con SPT, parámetros efectivos, nivel freático y perfil estratigráfico.',
      level: 'Obligatorio',
    },
    {
      stepNumber: 2,
      phase: 'Ingeniería de Detalle',
      title: 'Diseño geotécnico, sísmico (R-001) e hidráulico (si aplica) con solución Maccaferri',
      responsible: 'Proyectista Estructural / Hidráulico (CODIA) con soporte técnico Maccaferri',
      deliverable: 'Memoria de cálculo (ej. MacStars W / GawacWin), planos constructivos y especificaciones ASTM/EN.',
      level: 'Obligatorio',
    },
    {
      stepNumber: 3,
      phase: 'Visado Profesional',
      title: 'Visado de planos y memorias ante el CODIA',
      responsible: 'Proyectista Principal',
      deliverable: 'Juego de planos y memorias sellados y visados por CODIA.',
      level: 'Obligatorio',
    },
    {
      stepNumber: 4,
      phase: 'Permisología Ambiental y Sectorial',
      title: isCoastal || isRiver
        ? 'Tramitación ante MIMARENA, INDRHI / Costas y Ayuntamiento Municipal'
        : 'Categorización Ambiental MIMARENA y Uso de Suelo Municipal',
      responsible: 'Consultor Ambiental Acreditado / Gestor Legal del Proyecto',
      deliverable: 'Constancia/Licencia Ambiental, No Objeción Municipal y permisos sectoriales (INDRHI/Costas).',
      level: 'Obligatorio',
    },
    {
      stepNumber: 5,
      phase: 'Licencia MOPC',
      title: isPublic ? 'Aprobación en pliego y supervisión pública MOPC' : 'Sometimiento ante Dirección de Tramitación de Planos MOPC',
      responsible: 'Promotor / Contratista Principal',
      deliverable: 'Licencia de Construcción / Aprobación Técnica oficial para inicio de obras.',
      level: 'Obligatorio',
    },
    {
      stepNumber: 6,
      phase: 'Control de Calidad y Construcción',
      title: 'Verificación de certificados GalMac®/PoliMac®, piedra de relleno, geotextil filtro y bitácora R-004',
      responsible: 'Ingeniero Residente y Supervisión de Obra',
      deliverable: 'Certificados de lote, ensayos de piedra (Los Ángeles) y compactación (AASHTO T180) registrados en bitácora.',
      level: 'Obligatorio',
    },
  ];

  // Build readable criteria summary
  const productNames = matchedProducts.map((p) => p.shortName).join(', ');
  const workLabels: Record<WorkType, string> = {
    muro_contencion: 'Muro de contención',
    proteccion_talud: 'Protección de talud',
    control_erosion: 'Control de erosión',
    obra_hidraulica: 'Obra hidráulica / cauce',
    carretera: 'Infraestructura vial',
    proteccion_costera: 'Defensa costera',
    mineria: 'Obra minera',
  };
  const workText = query.workTypes.map((w) => workLabels[w]).join(', ');
  const soilText = query.soilTypes.length > 0 ? query.soilTypes.join(', ').replace(/_/g, ' ') : 'no especificado (requiere estudio R-024)';
  const natureLabel = query.projectNature === 'publica' ? 'Obra Pública (Ley 340-06)' : 'Obra Privada';

  const detectedCriteriaSummary = `${productNames} · ${workText} · ${query.province} (${provinceMeta.seismicZone}) · Suelo: ${soilText} · ${natureLabel}`;

  const criticalPriorities: ComplianceReport['executiveSummary']['criticalPriorities'] = [
    {
      title: 'Estudio geotécnico previo conforme a MOPC R-024 y análisis sísmico R-001',
      detail: `Antes de excavar o adquirir materiales en ${query.province}, confirmar parámetros del subsuelo (${provinceMeta.seismicZone}) y diseñar drenaje posterior para evitar empujes hidrostáticos.`,
      level: 'Obligatorio',
    },
    {
      title: isCoastal
        ? 'Permiso obligatorio en Franja Marítimo-Terrestre (Ley 305-68) y MIMARENA'
        : isRiver
        ? 'No Objeción Hidráulica INDRHI y respeto de franja de 30 m (Ley 64-00)'
        : 'Autorización Ambiental (Ley 64-00) y No Objeción Municipal antes de mover tierras',
      detail: isCoastal
        ? 'Toda obra dentro de los 60 m de pleamar requiere permiso costero expreso y especificación de alambre con recubrimiento PoliMac®.'
        : isRiver
        ? 'Modelar crecidas (Tr ≥ 50–100 años) y proteger el pie contra socavación antes de intervenir riberas o cañadas.'
        : 'Someter categorización en MIMARENA y tramitar planos visados por CODIA ante Ayuntamiento y MOPC.',
      level: 'Obligatorio',
    },
    {
      title: 'Control de calidad de materiales y filtro geotextil en obra',
      detail: isClay
        ? 'En terreno arcilloso es crítico colocar geotextil no tejido MacTex® N como filtro detrás de la estructura y evitar usar arcilla plástica como relleno compactado.'
        : 'Exigir certificados de fabricante (ASTM A975 / EN 10223-3) y verificar densidad/abrasión de piedra de relleno según especificaciones MOPC.',
      level: 'Recomendado',
    },
  ];

  const references: ComplianceReport['references'] = [
    ...relevantNorms.slice(0, 6).map((n) => ({
      title: n.title,
      source: n.institution,
      type: (n.category === 'Norma Internacional' ? 'Norma Técnica' : 'Reglamento RD') as 'Reglamento RD' | 'Norma Técnica',
      referenceCode: n.code,
    })),
    ...matchedProducts.map((p) => ({
      title: p.manualRef,
      source: 'Maccaferri — Documentación Técnica Oficial',
      type: 'Manual Maccaferri' as const,
      referenceCode: p.version,
    })),
  ];

  return {
    reportId: `GNR-${Date.now().toString(36).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    engineSource: 'local',
    detectedCriteriaSummary,
    query,
    executiveSummary: {
      overview: `Según la información disponible a la fecha, para ejecutar ${workText.toLowerCase()} empleando ${productNames} en ${query.province} (${natureLabel}), los principales requisitos normativos identificados abarcan la verificación geotécnica y sísmica bajo los reglamentos MOPC (R-024 y R-001), el visado profesional CODIA (Ley 6200), la evaluación ambiental de MIMARENA (Ley 64-00)${isRiver ? ', la No Objeción hidráulica ante el INDRHI (Ley 5852)' : ''}${isCoastal ? ', la concesión en franja costera de 60 m (Ley 305-68)' : ''} y el cumplimiento de especificaciones técnicas ASTM/EN/MOPC de materiales.`,
      criticalPriorities,
    },
    permissionsChecklist: permissions,
    technicalStandards,
    geotechnicalRequirements: geotech,
    environmentalConsiderations: environmental,
    validityAlerts,
    stepByStepPlan,
    matchedProducts,
    references,
    disclaimer: DISCLAIMER_TEXT,
  };
}
