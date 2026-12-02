import { ruta } from '@/lib/api';
import { aulasDelPanel } from '@/lib/servicios/panel';

/** Aulas del promotor (o todas, para el admin). */
export const GET = ruta({ roles: ['promotor', 'admin'] }, async ({ usuario, ahora }) => ({
  aulas: await aulasDelPanel(usuario, ahora),
}));
