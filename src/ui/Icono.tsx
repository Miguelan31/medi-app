const TRAZOS = {
  hoy: 'M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM10 4v16',
  temario: 'M5 4v16M10 4v16M14.5 4.8l4.5 14.7',
  practica: 'M3.5 6.5l1.5 1.5L8 5M3.5 16.5L5 18l3-3M12 7h8.5M12 17h8.5',
  bien: 'M5 12.5l4.5 4.5L19 7.5',
  mal: 'M7 7l10 10M17 7L7 17',
  repasar: 'M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6',
  progreso: 'M4 20h16M7 16v-4M12 16V8M17 16V4',
  atras: 'M15 5l-7 7 7 7',
  ajustes: 'M4 7h9.5M18.5 7H20M4 17h1.5M10.5 17H20M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M8 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5',
  buscar: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export const Icono = ({ nombre }: { nombre: NombreIcono }) => (
  <svg class="icono" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d={TRAZOS[nombre]} />
  </svg>
);
