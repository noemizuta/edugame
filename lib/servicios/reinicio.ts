/**
 * Reinicio del avance de un estudiante cuando deja su aula (decisiones 16 y 18):
 * al salir por su cuenta o al ser quitado por el promotor o el admin, empieza
 * de cero en la próxima aula. SOLO SERVIDOR.
 *
 * Se reinician `xp`, `resumen`, `diasActivos` y `diasConReto`, y se borran
 * `progreso/{uid}/actividades/*` (incluida la Misión 1) y sus evidencias
 * pendientes. Se conservan el código G, el consentimiento, el avatar, las
 * evidencias ya revisadas y todos los eventos (el historial del estudio).
 */
import 'server-only';
import type { Transaction } from 'firebase-admin/firestore';
import { db } from '../firebase-admin';
import { COL, type UsuarioDoc } from '../modelo';

export interface AvanceLeido {
  progreso: FirebaseFirestore.QuerySnapshot;
  pendientes: FirebaseFirestore.QuerySnapshot;
}

/** Lecturas del reinicio. Van antes de cualquier escritura de la transacción. */
export async function leerAvance(tx: Transaction, uid: string): Promise<AvanceLeido> {
  const f = db();
  const [progreso, pendientes] = await Promise.all([
    tx.get(f.collection(COL.progreso).doc(uid).collection(COL.actividades)),
    tx.get(f.collection(COL.evidencias).where('uid', '==', uid).where('estado', '==', 'pendiente')),
  ]);
  return { progreso, pendientes };
}

/** Saca al estudiante del aula y reinicia su avance (escrituras). */
export function salirYReiniciar(tx: Transaction, uid: string, leido: AvanceLeido) {
  const cambios: Partial<UsuarioDoc> = {
    aulaId: null,
    brazo: null,
    equipo: null,
    xp: 0,
    resumen: {},
    diasActivos: [],
    diasConReto: [],
  };
  tx.update(db().collection(COL.usuarios).doc(uid), cambios);
  for (const p of leido.progreso.docs) tx.delete(p.ref);
  for (const ev of leido.pendientes.docs) tx.delete(ev.ref);
}

/** Texto para el detalle del evento: qué se reinició. */
export const detalleReinicio = (xp: number, leido: AvanceLeido) =>
  `avance reiniciado: ${xp} XP, ${leido.progreso.size} actividades, ${leido.pendientes.size} evidencias pendientes`;
