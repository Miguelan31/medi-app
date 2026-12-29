/** Módulos de la materia, en el orden recomendado. Su `id` está en direcciones: no lo cambies. */
export const MODULOS = [
  { id: 'anatomia-fisiologia', nombre: 'Anatomía y fisiología' },
  { id: 'embriologia-desarrollo-sexual', nombre: 'Embriología y desarrollo sexual' },
  { id: 'semiologia', nombre: 'Semiología ginecológica' },
  { id: 'trastornos-menstruales', nombre: 'Trastornos menstruales y etapas de la vida' },
  { id: 'patologia-benigna', nombre: 'Patología ginecológica benigna' },
  { id: 'infertilidad', nombre: 'Reproducción e infertilidad' },
  { id: 'anticoncepcion', nombre: 'Anticoncepción y salud reproductiva' },
  { id: 'infecciones', nombre: 'Infecciones' },
  { id: 'oncologia', nombre: 'Oncología ginecológica' },
  { id: 'fundamentos-embarazo', nombre: 'Fundamentos del embarazo' },
  { id: 'control-prenatal', nombre: 'Control prenatal y bienestar fetal' },
  { id: 'complicaciones-embarazo', nombre: 'Complicaciones del embarazo' },
  { id: 'parto', nombre: 'Trabajo de parto y parto' },
  { id: 'puerperio-lactancia', nombre: 'Puerperio y lactancia' },
  { id: 'urgencias', nombre: 'Urgencias' },
  { id: 'materno-fetal', nombre: 'Medicina materno-fetal' },
] as const;

export type ModuloId = (typeof MODULOS)[number]['id'];

export const buscarModulo = (id: string | undefined): (typeof MODULOS)[number] | undefined => MODULOS.find((m) => m.id === id);

/** "1. Anatomía y fisiología", como se escribe en el temario. */
export const nombreModulo = (id: ModuloId): string => `${MODULOS.findIndex((m) => m.id === id) + 1}. ${buscarModulo(id)?.nombre ?? id}`;
