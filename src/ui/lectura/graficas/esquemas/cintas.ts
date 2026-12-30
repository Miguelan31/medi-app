import type { Cinta } from '../../../../data/esquemas.ts';
import azul from '../cintas/azul.webp?url&no-inline';
import oro from '../cintas/oro.webp?url&no-inline';
import rosa from '../cintas/rosa.webp?url&no-inline';
import verde from '../cintas/verde.webp?url&no-inline';

/** Las mismas cintas pintadas de `esquemas.css`, para lo que se dibuja en SVG. */
export const CINTAS: Record<Cinta, string> = { azul, oro, rosa, verde };
