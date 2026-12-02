import { ruta } from '@/lib/api';
import { quitarDelAula } from '@/lib/servicios/panel';

/** Decisión 16: quita al estudiante de su aula (promotor de esa aula o admin). Su progreso se conserva. */
export const POST = ruta<undefined, undefined, { uid: string }>(
  { roles: ['promotor', 'admin'] },
  async ({ usuario, params, ahora }) => quitarDelAula(usuario, params.uid, ahora),
);
