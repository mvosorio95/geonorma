import { ComplianceQuery } from '../types/compliance';

export interface ProjectTemplate {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  query: ComplianceQuery;
}

export const RD_PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'tpl-santiago-talud-gavion',
    title: 'Estabilización de talud arcilloso con Gaviones — Santiago',
    subtitle: 'Caso de referencia: Obra privada en zona sísmica I con suelo plástico',
    badge: 'Obra Privada · Talud',
    query: {
      naturalQuery: 'gabiones para protección de talud en Santiago, terreno arcilloso, obra privada',
      mode: 'proyecto',
      productIds: ['gaviones-caja', 'mactex-geotextil'],
      workTypes: ['proteccion_talud', 'muro_contencion'],
      province: 'Santiago',
      zoneFlags: ['urbana'],
      soilTypes: ['arcilloso', 'pendiente_alta'],
      projectNature: 'privada',
      projectPhase: 'diseno',
    },
  },
  {
    id: 'tpl-yuna-reno-hidraulica',
    title: 'Encauzamiento fluvial con Colchón Reno® — Cuenca Bajo Yuna',
    subtitle: 'Obra hidráulica pública sujeta a INDRHI, Ley 64-00 y Ley 340-06',
    badge: 'Obra Pública · Hidráulica',
    query: {
      naturalQuery: 'colchón Reno y geotextil para protección de margen de río en Bajo Yuna, obra pública',
      mode: 'proyecto',
      productIds: ['colchon-reno', 'mactex-geotextil'],
      workTypes: ['obra_hidraulica', 'control_erosion'],
      province: 'Duarte (San Francisco / Bajo Yuna)',
      zoneFlags: ['cuenca_rio'],
      soilTypes: ['arcilloso', 'freatico_alto'],
      projectNature: 'publica',
      projectPhase: 'permisos',
    },
  },
  {
    id: 'tpl-altagracia-terramesh-costa',
    title: 'Muro Terramesh® y MacGrid® en corredor turístico costero — La Altagracia',
    subtitle: 'Ambiente salino con PoliMac®, Ley 305-68 (60 m) y análisis MSE FHWA',
    badge: 'Zona Costera · MSE',
    query: {
      naturalQuery: 'sistema Terramesh y MacGrid para muro de contención en carretera de Punta Cana zona costera',
      mode: 'proyecto',
      productIds: ['terramesh-system', 'macgrid-wg-eg', 'mactex-geotextil'],
      workTypes: ['muro_contencion', 'carretera', 'proteccion_costera'],
      province: 'La Altagracia (Punta Cana / Bávaro)',
      zoneFlags: ['costera'],
      soilTypes: ['arenoso', 'rocoso'],
      projectNature: 'privada',
      projectPhase: 'diseno',
    },
  },
  {
    id: 'tpl-cotui-macmat-mineria',
    title: 'Control de erosión con MacMat® R y Green Terramesh® — Cotuí',
    subtitle: 'Taludes de alta pendiente en zona minera, control ácido y MIMARENA',
    badge: 'Minería · Bioingeniería',
    query: {
      naturalQuery: 'MacMat R y Green Terramesh para control de erosión en talud minero en Cotuí, pendiente alta',
      mode: 'proyecto',
      productIds: ['macmat-erosion', 'green-terramesh'],
      workTypes: ['control_erosion', 'proteccion_talud', 'mineria'],
      province: 'Sánchez Ramírez (Cotuí)',
      zoneFlags: ['minera'],
      soilTypes: ['arcilloso', 'pendiente_alta'],
      projectNature: 'privada',
      projectPhase: 'control_calidad',
    },
  },
];
