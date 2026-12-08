export type ComplianceLevel = 'Obligatorio' | 'Recomendado' | 'Buena práctica';

export type AssistantMode = 'proyecto' | 'producto' | 'guiado';

export type ProjectNature = 'publica' | 'privada';

export type ProjectPhase = 'diseno' | 'permisos' | 'construccion' | 'control_calidad';

export type ZoneFlag = 'costera' | 'area_protegida' | 'cuenca_rio' | 'urbana' | 'minera';

export type SoilType = 'arcilloso' | 'arenoso' | 'rocoso' | 'relleno' | 'freatico_alto' | 'pendiente_alta';

export type WorkType =
  | 'muro_contencion'
  | 'proteccion_talud'
  | 'control_erosion'
  | 'obra_hidraulica'
  | 'carretera'
  | 'proteccion_costera'
  | 'mineria';

export interface MaccaferriProduct {
  id: string;
  name: string;
  shortName: string;
  category: 'Contención y Estabilidad' | 'Hidráulica y Erosión' | 'Geosintéticos';
  summary: string;
  imageUrl: string;
  applications: string[];
  applicableWorkTypes: WorkType[];
  standards: string[];
  specs: {
    label: string;
    value: string;
    standard?: string;
  }[];
  rdEnvironmentNotes: string;
  manualRef: string;
  version: string;
  lastUpdated: string;
}

export interface DominicanNorm {
  id: string;
  code: string;
  title: string;
  institution: string;
  category: 'Legal y Ambiental' | 'Reglamento MOPC' | 'Norma Técnica RD' | 'Norma Internacional';
  appliesTo: WorkType[];
  zoneTriggers?: ZoneFlag[];
  natureTrigger?: ProjectNature;
  level: ComplianceLevel;
  summary: string;
  keyRequirements: string[];
  version: string;
  lastReviewed: string;
  validityAlert?: string;
  officialRef: string;
}

export interface PermissionItem {
  id: string;
  name: string;
  institution: string;
  mandatory: boolean;
  level: ComplianceLevel;
  order: number;
  requiredDocuments: string[];
  estimatedTime: string;
  officialReference: string;
  triggerReason: string;
}

export interface ComplianceQuery {
  id?: string;
  naturalQuery: string;
  mode: AssistantMode;
  productIds: string[];
  workTypes: WorkType[];
  province: string;
  municipality?: string;
  zoneFlags: ZoneFlag[];
  soilTypes: SoilType[];
  projectNature: ProjectNature;
  projectPhase: ProjectPhase;
}

export interface TechnicalNormItem {
  code: string;
  title: string;
  institution: string;
  scope: 'Diseño e Instalación' | 'Materiales y Tolerancias' | 'Control de Calidad y Ensayos';
  level: ComplianceLevel;
  details: string;
  acceptanceCriteria: string;
}

export interface GeotechRequirement {
  studyOrParam: string;
  category: 'Estudio Previo' | 'Parámetro Mínimo' | 'Criterio por Suelo/Pendiente';
  level: ComplianceLevel;
  specification: string;
  rdReference: string;
}

export interface EnvironmentalRule {
  topic: string;
  institution: string;
  level: ComplianceLevel;
  description: string;
  mitigationMeasures: string[];
  legalBasis: string;
}

export interface ValidityAlert {
  normCode: string;
  status: 'Vigente con revisión periódica' | 'Sujeta a actualización técnica' | 'Crítica por zona especial';
  lastVerified: string;
  source: string;
  note: string;
}

export interface ComplianceStep {
  stepNumber: number;
  phase: string;
  title: string;
  responsible: string;
  deliverable: string;
  level: ComplianceLevel;
}

export interface ComplianceReport {
  reportId: string;
  generatedAt: string;
  engineSource: 'local' | 'hybrid-ai';
  aiModelLabel?: string;
  aiNotice?: string;
  detectedCriteriaSummary: string;
  query: ComplianceQuery;
  executiveSummary: {
    overview: string;
    criticalPriorities: {
      title: string;
      detail: string;
      level: ComplianceLevel;
    }[];
  };
  permissionsChecklist: PermissionItem[];
  technicalStandards: TechnicalNormItem[];
  geotechnicalRequirements: GeotechRequirement[];
  environmentalConsiderations: EnvironmentalRule[];
  validityAlerts: ValidityAlert[];
  stepByStepPlan: ComplianceStep[];
  matchedProducts: MaccaferriProduct[];
  references: {
    title: string;
    source: string;
    type: 'Reglamento RD' | 'Norma Técnica' | 'Manual Maccaferri';
    referenceCode: string;
  }[];
  disclaimer: string;
}

export interface SavedConsultRecord {
  id: string;
  title: string;
  createdAt: string;
  isFavorite: boolean;
  query: ComplianceQuery;
  checkedPermissionIds: string[];
}
