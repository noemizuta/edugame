import { ruta } from '@/lib/api';
import { salirDelAula } from '@/lib/servicios/sesion';

/** Decisión 18: el estudiante sale de su aula; su progreso se conserva y puede unirse a otra con un código. */
export const POST = ruta({ roles: ['estudiante'], requiere: 'aula' }, async ({ usuario, ahora }) => salirDelAula(usuario, ahora));
