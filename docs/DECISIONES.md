# Decisiones y plan de construcción

Registro de decisiones tomadas con el equipo antes y durante la construcción del MVP. Complementa `docs/ESPECIFICACION.md` (fuente de verdad).

## Decisiones (2026-11-14)

1. **Textos con tono de juego visibles para el control.**
   - Se agrega un campo opcional `descripcionControl` en los módulos.
   - Si falta, el control **no ve** la descripción del módulo.
   - Los retos, las explicaciones y los casos se muestran tal cual, salvo que en la retroalimentación se quita el «¡…!» inicial, como dice la especificación.
   - La lista de frases con tono de juego que ve el control va en `docs/REVISION_CONTENIDO.md` (se genera en la fase 3) para que la revise el equipo de investigación.
2. **Ubicación.** El proyecto se construye **fuera de OneDrive**, para evitar bloqueos EPERM con `node_modules` y `.next`.
3. **Herramientas.** Microsoft OpenJDK 21 y Git se instalaron con winget. `firebase-tools` va como dependencia de desarrollo del proyecto.
4. **Reorganización del kit.**
   - `contenido/` se copia **sin cambios** a `content/`.
   - Los archivos de `firebase/` pasan a la raíz.
   - Los logos y la portada pasan a `public/img/`.
   - `referencia/`, `investigacion/`, el `.zip` y los `.md`/`.png` duplicados de la raíz se mueven a `kit/` (en `.gitignore`). No se borra nada.
5. **Insignia Explorador.** Se aplica la regla de `config-juego.json` («mision1 completada», con cualquier puntaje), aunque la intro de la Misión 1 dice «Con 8 pistas o más, completas la misión».

## Decisión 6 · Roles (2026-11-14)
Reemplaza lo que dice la especificación sobre la «investigadora», `INVESTIGADORA_EMAILS` y las invitaciones de personal (secciones 1, 5.3, 7.3, 11, 12 y 14, y el criterio 13 de la sección 18).

> **Modificada por la decisión 8:** ya no existe el rol `investigador` ni `/seguimiento`, y un promotor solo tiene aulas de un mismo grupo.

**Cuatro roles** (`usuarios.rol`): `admin`, `investigador`, `promotor` y `estudiante`.

| Rol | Qué hace |
|---|---|
| `estudiante` | **Rol por defecto** de toda cuenta nueva. Es el participante de la especificación: consentimiento, unirse al aula, actividades (experimental o control) |
| `promotor` | Igual que en la especificación (PP1–PP5), solo en sus aulas: semáforo, equipos, evidencias, encuentros, grupo del aula y CSV |
| `investigador` | **Solo observa.** Ve el progreso de todas las aulas (resumen, semáforo, tabla de participantes por código, evidencias) y descarga los CSV. No edita nada, no ve correos y **no resuelve actividades** |
| `admin` | Todo lo de la «investigadora» de la especificación (aulas, enlaces O1–O3 y servicio médico, buscar por correo, mover, retirar, vista previa, exportar, ver y operar cualquier aula como su promotor) **y además asigna roles** |

**Primer admin.** La **primera cuenta que ingresa** al sitio queda como `admin`. Se reserva con una transacción sobre `config/sistema` (`{ primerAdmin: uid, en }`), así que solo puede haber un «primero». Después, solo un admin asigna roles. *Riesgo:* quien entre primero tras el despliegue será admin; hay que ingresar apenas se despliegue y antes de compartir el enlace.

**Asignación de roles (solo usuarios registrados).**
- La persona ingresa primero con Google y queda como `estudiante`. Luego el admin la busca (por correo o código) y le cambia el rol a `investigador`, `promotor` (con sus aulas) o `admin`.
- Se usa el mismo mecanismo para los promotores, así que **no hay invitaciones por correo** (`invitacionesStaff` desaparece).
- Si la persona ya se había unido a un aula como estudiante, al pasar a personal **sale del aula** (se descuentan `inscritos` y el contador del equipo, y se limpian `aulaId`, `brazo`, `equipo` y su código deja de figurar en el ranking). Su progreso no se borra, pero queda fuera de las exportaciones, que solo incluyen estudiantes. El panel pide confirmación antes del cambio.
- Nadie cambia su propio rol. No se puede quitar el rol al último admin.
- Cada cambio queda registrado con el evento `rol_cambiado` (detalle: rol anterior → rol nuevo).
- Mientras espera su rol, la pantalla «Unirse al aula» le indica: «Si eres parte del equipo del estudio, pide al administrador que te asigne tu rol».

**Rutas.** `/admin` (admin), `/seguimiento` (investigador, solo lectura) y `/panel` (promotor). La fase 5 pasa a ser «Panel del administrador y del investigador».

## Decisión 7 · El estudio dura 1 semana (2026-11-15)
Decidido con el equipo, para el **estudio real**. Reemplaza el calendario de 18 semanas de la especificación (secciones 1, 6, 9, 11, 13 y 14, y los criterios 5, 8, 12 y 14).

- **Días, no semanas.** `aula.fechaInicio` es el **día 1** (puede ser cualquier día, no tiene que ser lunes). El día se cuenta con la fecha de Lima. Antes del inicio es 0 o negativo; después del día 7 sigue contando y nada vuelve a cerrarse.
- **Todo abierto desde el día 1.** Cada estudiante avanza a su ritmo. Las excepciones van en `content/calendario.json` → `aperturas`: hoy **O2, la encuesta de satisfacción y O3 se abren el día 7** (y O4 el día 37, según la decisión 9). *Pendiente del equipo:* confirmar si O2 se usa (el diseño descrito tiene un test antes y otro después).
- **`content/calendario.json`** concentra el cambio sin tocar los archivos del kit. Define la duración (7 días), las aperturas, el texto de fase («Día N de 7»), el semáforo, los textos de la tarjeta («Tu siguiente misión» / «Siguiente tema»), el título y la descripción del módulo de retos («Retos» / «Temas») y las insignias de racha.
- **Indicadores por día:**
  - **Racha:** días seguidos con al menos un reto completado. Las insignias pasan a **Racha 3, Racha 5 y Racha 7 días**. *Pendiente del equipo:* confirmar esos umbrales.
  - **Semáforo:** 🟢 entró hoy o ayer, 🟡 hace 2–3 días, 🔴 más de 3 días o nunca.
  - **Dosis (H3):** `dias_activos` = días 1–7 con al menos un evento `respuesta`, `completar` o `evidencia_enviada`. Reemplaza a `semanas_activas_5_16`.
- **Datos:**
  - Los eventos guardan `dia` en lugar de `semana`, y el CSV tiene la columna `dia`.
  - `usuarios.diasActivos` y `usuarios.diasConReto` se actualizan con `arrayUnion` en la misma transacción.
- **Retos:**
  - Se titulan «Reto K · {tema}» (K = 1…12).
  - Los ID siguen siendo `reto-s5…reto-s16`, y el bono de racha (+10) sigue siendo por tener completo el reto anterior.
- **Textos del kit que siguen hablando de semanas** (no se cambiaron, para que los revise el equipo): el título de O2 sigue siendo «Cuestionario de la semana 4».

## Decisión 8 · Tres roles y promotores de un solo grupo (2026-11-16)
Decidido por la administradora del estudio. Modifica la decisión 6.

- **Se quita el rol `investigador`.** Quedan tres roles: `estudiante`, `promotor` y `admin`. Desaparecen `/seguimiento` y el modo de solo lectura del panel. El admin sigue viendo y operando todas las aulas desde `/admin` → Aulas, y exporta los CSV.
- **Cuentas que ya tenían el rol `investigador`:** se leen como `estudiante` (`rolDe()` en `lib/juego.ts`) hasta que el admin les asigne otro rol. No se cambia nada en Firestore.
- **Un promotor solo tiene aulas de un mismo grupo**, experimental o control, nunca los dos, para evitar que lleve elementos del juego al control. El servidor rechaza la mezcla (`409 promotor_ambos_grupos`). En «Usuarios y roles», al marcar un aula se bloquean las del otro grupo. Puede tener varias aulas del mismo grupo.
- No se puede cambiar el grupo de un aula ya creada, así que la regla no se rompe después. Un promotor asignado antes de esta decisión con aulas de los dos grupos conserva sus aulas, pero el panel no deja guardar un cambio hasta que quede con un solo grupo.

## Decisión 9 · Medición diferida O4 de prácticas (2026-11-30)
Decidido por la administradora del estudio. Complementa la decisión 7.

- **Por qué.** En 7 días casi no cambian las prácticas de automedicación: O3 (día 7) mide sobre todo conocimientos, actitudes, percepción e intención. O4 mide la conducta después de la intervención. La semana de intervención no cambia.
- **Qué mide.** Solo la dimensión de prácticas del cuestionario CAP. Es un formulario externo, como O1–O3, con el código `G-XXXXX` y para los dos brazos.
- **Cuándo.** Se abre el **día 37**, 30 días después de O3 (elegido por la administradora frente a los 90 días). Por eso, en el formulario O4 las preguntas de prácticas deben referirse a **«el último mes»**, que es el periodo posterior a la intervención; el periodo de recuerdo de O1 («últimos 3 meses») es distinto y hay que tenerlo en cuenta al comparar. Para pasar a 90 días, basta con cambiar `dia` a 97 en `content/calendario.json` y ajustar las fases.
- **Cómo está hecho.** `content/calendario.json` → `seguimiento` agrega `eval-o4` al final del módulo Evaluaciones, sin tocar `modulos.json` del kit. El enlace se configura en `/admin` → Configuración (`estudio.enlaces.o4`). El texto de fase pasa a «Semana del estudio terminada» (días 8–36) y a «Seguimiento (O4)» desde el día 37.
- **Datos.** «Ya lo respondí» queda como evento `completar` de `eval-o4` en `eventos.csv`. No cuenta para `dias_activos` (H3), que solo mide los días 1–7.
- **Pendiente del equipo:** la app no envía avisos; los promotores deben recordar O4 por el grupo del aula. Hay que prever la pérdida de participantes en ese seguimiento.

## Decisión 10 · Un solo encuentro en vivo (2026-12-01)
Decidido por la administradora del estudio: en 7 días no caben 3 encuentros.

- **Queda uno:** `enc-2`, «Consejo de Guardianes: Una Salud», con el título «Encuentro en vivo · Consejo de Guardianes: Una Salud». El módulo pasa a llamarse «Encuentro en vivo». Vale para los dos brazos: el control también lo tiene, como charla.
- **Se ocultan** `enc-1` («Revelación de las placas», que dependía del laboratorio de siembra) y `enc-3` («Festival de campañas»). No aparecen en la app, en el panel ni en la vista previa, y pedirlos por URL da 404.
- **Cómo está hecho.** `content/calendario.json` → `actividades` oculta actividades del kit o cambia su título, sin tocar `modulos.json`. La validación rechaza ocultar algo que no existe, dejar un módulo sin actividades o una insignia cuya regla use una actividad oculta.
- **Insignia «Nuevo Fleming»:** su regla pasa a `enc-2 completada` («Asiste al encuentro en vivo»).
- **Si el equipo decide no tener ningún encuentro:** ocultar también `enc-2` exige quitar el módulo, lo que hoy la validación no permite; habría que agregarlo.

## Decisión 11 · «Detector de mitos» reemplaza a la Campaña del equipo (2026-12-01)
Decidido por la administradora del estudio: en 7 días no cabe producir, verificar y revisar una campaña por equipo, y su cierre (el Festival de campañas) se quitó en la decisión 10.

- **Se oculta** `mision-campana` y **se agrega** `mision-detector`, «Detector de mitos» (50 XP, solo experimental, abierta desde el día 1). Cada estudiante registra un mensaje real sobre antibióticos, dice si es un mito o es correcto y lo explica con lo aprendido o con una fuente de la OMS o el MINSA. Campos: dónde lo encontró, qué decía (sin nombres), veredicto y explicación con fuente.
- **Insignia:** «Voz de la campaña» pasa a ser «Detector de mitos» (🔍, «Misión «Detector de mitos» validada»).
- **Cómo está hecho.** `content/calendario.json` → `misiones` agrega misiones de campo que no están en el kit, con el mismo esquema que las de `modulos.json` más el `modulo` donde van. No se toca `modulos.json`.
- **Sin contenido científico nuevo:** la misión no trae datos; el promotor revisa que la explicación sea correcta y tenga fuente. *Pendiente del equipo:* revisar el texto de las instrucciones y las opciones de los campos (son nuevos, no vienen del kit). Plazo sugerido para enviarla: día 6.

## Decisión 12 · Nombre junto al código en Mi aula (2026-12-01)
Decidido por la administradora del estudio, para que los promotores puedan contactar a sus estudiantes. Modifica la regla de anonimato (CLAUDE.md, regla 6).

- **Dónde:** solo en la tabla de la pestaña **Mi aula** del panel (`GET /api/panel/aulas/{id}/participantes`, campo `nombre`), que ven el promotor de esa aula y el admin. Columna «Nombre (Google)», con una nota para no compartirlo ni anotarlo junto a las respuestas.
- **Dónde no:** evidencias, ranking, equipos, eventos, CSV y cualquier otra pantalla. En Firestore el nombre sigue solo en `identidades` (`nombreGoogle`); se lee al armar la tabla y no se copia a otros documentos.
- **Qué nombre:** el de la cuenta de Google con que ingresa el estudiante. Puede no ser su nombre y apellidos reales.
- **Consentimiento 2.1:** `content/calendario.json` → `consentimiento` reemplaza al de `config-juego.json` (que sigue igual que el kit) y agrega el punto (3): el promotor y la administradora ven el nombre de Google junto al código, solo en la lista del aula y para contactar. *Pendiente del equipo:* aprobar el texto y comunicar el cambio al Comité de Ética; el consentimiento firmado debe decir lo mismo. Quien ya aceptó la versión 2.0 no vuelve a ver la pantalla: la app no pide aceptar de nuevo cuando cambia la versión.

## Decisión 13 · «Mi progreso» primero en Inicio (2026-12-01)
Decidido por la administradora del estudio: lo primero que hace el estudiante es responder O1, antes de jugar.

- En Inicio (los dos brazos), el grupo **Mi progreso** (Evaluaciones) aparece arriba, antes de Aprender, Jugar y actuar (o Actividades) y Conectar.
- La tarjeta «Tu siguiente misión» / «Siguiente tema» busca primero en Mi progreso: con O1 abierto y pendiente (y su enlace configurado) lleva a O1; después sigue el orden de `modulos.json`. El día 7 llevará a O2, satisfacción y O3 antes que a los retos pendientes, y el día 37 a O4.
- Una evaluación sin enlace configurado no cuenta como pendiente, así que la tarjeta no lleva a ella.

## Decisión 14 · El admin puede eliminar aulas (2026-12-01)
Pedido por la administradora del estudio. Antes solo se podían desactivar.

- **Quién:** solo el admin (`DELETE /api/admin/aulas/{id}`), desde `/admin` → Aulas → «Eliminar aula».
- **Cuidados:**
  - solo aparece y funciona en un aula **ya desactivada** (`409 aula_activa`);
  - hay que **escribir el nombre del aula** para confirmar (`400 confirmacion_incorrecta`);
  - solo si **ningún estudiante** pertenece a ella, ni siquiera retirado (`409 aula_con_participantes`). Para eliminarla, primero se mueven sus estudiantes a otra aula en «Participantes», así su progreso y sus eventos se conservan.
- **Qué borra:** el aula, sus encuentros y su código de unión, y la quita de `aulasPromotor` de los promotores que la tenían. **No** borra eventos pasados.
- **Registro:** evento `aula_eliminada` con el nombre, el grupo y quién la eliminó.

## Decisión 15 · Se oculta «Voces de la RAM» (2026-12-01)
Decidido por la administradora del estudio: por ahora no se usará el podcast.

- `content/calendario.json` → `modulos.voces.ocultar: true`. El módulo desaparece con sus 3 episodios (`pod-1` a `pod-3`) en los **dos brazos**, para que el control y el experimental sigan recibiendo el mismo contenido. Pedirlos por URL da 404.
- `calendario.json` → `modulos` admite ahora `ocultar` para un módulo entero; no se toca `modulos.json` del kit. Para volver a mostrarlo, basta con quitar esa línea (y cargar los enlaces de los episodios).
- Se deja de poder ganar los +5 XP por episodio; ninguna insignia dependía del podcast.

## Decisión 16 · El promotor o el admin pueden quitar a un estudiante del aula (2026-12-01)
Pedido por la administradora del estudio (por ejemplo, alguien que se unió al aula equivocada o que no es de esa sección).

- **Quién:** el promotor de esa aula o el admin (`POST /api/panel/participantes/{uid}/quitar`). Un promotor de otra aula recibe 403.
- **Interfaz:** en **Mi aula**, cada fila tiene un ícono de «persona con un menos» (botón de 44 px con `aria-label` «Quitar del aula a G-XXXXX»). Al tocarlo se abre, debajo de esa misma fila, una confirmación con el código y el nombre y qué pasará; hay que tocar «Sí, quitar del aula». Después aparece «G-XXXXX ya no está en el aula».
- **Qué pasa:** el estudiante sale del aula y de su equipo (se descuentan `inscritos` y el contador del equipo), deja de aparecer en la tabla, el ranking y los CSV del aula, y la próxima vez que entra ve «Unirse al aula». **Su avance se reinicia** (actualizado el 2026-12-04, igual que en la decisión 18: XP, resumen, días, progreso de cada actividad y evidencias pendientes; `lib/servicios/reinicio.ts`); sus eventos se conservan. La confirmación del panel lo advierte. Queda el evento `quitado_aula` (aula, quién lo quitó y qué se reinició).
- **Diferencia con «Marcar como retirado»** (solo admin): el retirado ya no puede usar la app; al quitado del aula solo se le saca del aula y puede volver a unirse con un código.
- **Si se une a otra aula** (incluso del otro grupo), empieza de cero. En `eventos.csv` sus eventos anteriores siguen con el aula vieja: conviene contar solo lo que hizo después de `quitado_aula`.

## Decisión 17 · Código G del personal y promotor de cada aula (2026-12-01)
Pedido por la administradora del estudio.

- **El personal ve su propio código G.** `/api/sesion` devuelve `perfil.codigo` también para promotores y admins, y el panel lo muestra bajo el título («Tu código: G-XXXXX»).
- **El admin ve quién es el promotor de cada aula.** `GET /api/admin/aulas` agrega `promotores: [{ uid, codigo, nombre }]` (nombre de la cuenta de Google, de `identidades`). En `/admin` → Aulas, cada aula muestra «Promotor: Nombre (G-XXXXX)», o «Sin promotor asignado».
- La regla de anonimato (CLAUDE.md, regla 6) protege a los estudiantes; los nombres del personal solo los ve el admin.

## Decisión 18 · El estudiante puede salir de su aula (2026-12-04)
Pedido por la administradora del estudio: si alguien se unió al aula equivocada, puede corregirlo sin ayuda.

- **Dónde:** en **Perfil**, tarjeta «Tu aula», botón «🚪 Salir de esta aula» (borde rojo). Al tocarlo aparece, en la misma tarjeta, la confirmación «¿Seguro que quieres salir de {aula}?» con lo que pasará (dejas el aula y tu equipo; **tu avance se borra y empiezas de cero**, sin poder deshacerlo; para volver necesitas un código) y los botones «Cancelar» y «Sí, salir del aula». No aparece en la vista previa del admin.
- **Qué pasa:** `POST /api/aulas/salir` (solo estudiantes con aula). Sale del aula y de su equipo (se descuentan `inscritos` y el equipo) y la app lo lleva a «Unirse al aula», donde puede usar otro código.
- **Empieza de cero** (pedido de la administradora, 2026-12-04): se reinician `xp`, `resumen`, `diasActivos` y `diasConReto`, y se borran sus documentos `progreso/{uid}/actividades/*` (incluida la Misión 1) y sus evidencias **pendientes**. Así, en la nueva aula no lleva XP, insignias, racha ni actividades hechas en la anterior. Se conservan su código G, su consentimiento, su avatar, las evidencias ya revisadas y **todos los eventos** (el historial del estudio).
- **Registro:** evento `salir_aula` con el aula y lo que se reinició (por ejemplo, «avance reiniciado: 85 XP, 6 actividades, 1 evidencias pendientes»). En `eventos.csv`, los eventos anteriores a ese siguen con el aula vieja: para el análisis, conviene tratar a ese estudiante por separado o contar solo lo que hizo después de `salir_aula`.
- **Quitar del aula (decisión 16) también reinicia el avance**, con la misma función (`lib/servicios/reinicio.ts`).

## Observaciones de contenido para el equipo de investigación (sin cambiar)
- La retroalimentación de `m1-c08` contiene `<em>`. Se muestra con el mismo filtro de HTML que las lecturas.
- `m1-c10` menciona la «Misión Guardianes en Red», pero en `modulos.json` la misión se llama «Campaña del equipo» (`mision-campana`).
- La intro de la Misión 1 dice «Con 8 pistas o más, completas la misión», mientras que la insignia Explorador se gana al completarla con cualquier puntaje (ver la decisión 5).

## Notas de implementación (fase 1, 2026-11-14)
- **Microcasos de los retos.** `caso-sN` se genera como actividad propia del módulo *Retos* (con `retoId`) para guardar su progreso y contar pendientes. En la pantalla se muestra debajo de `reto-sN`, y no como una entrada aparte.
- **Módulo solo con enlaces** (Chat y comunidad). Los enlaces no tienen «completado», así que no cuentan como pendientes. En Inicio el módulo muestra «Abrir» en lugar de «N pendientes» o «Al día ✓».
- **Reglas de insignias.** `lib/juego.ts` interpreta el texto de `regla` de `config-juego.json` (formas «X completada», «X.puntaje / X.max >= n», «al menos n actividades prefijo* con responsable = true», «racha >= n», «xp >= n»). Una prueba falla si alguna regla no se reconoce.
- **Semáforo.** Cuenta días de calendario de Lima. El texto en rojo es «N d sin entrar» o «Nunca ingresó».
- **Opciones guardadas.** `progreso.respuestas[].opcion` guarda el índice **original** de la opción en el contenido. El orden barajado se calcula con `permutacion(n, uid|actividad)`.
- **Seed.** Las aulas de prueba usan los códigos fijos `EXPE26` y `CTRL26`, y empiezan el lunes de hace 6 semanas, así que están en la semana 6. La evidencia pendiente es de la «Auditoría del botiquín», que abre en la semana 7: es un dato de prueba para el panel.
- **Emuladores.** Usan el ID de proyecto `edugame-ram` (`.firebaserc`). El seed se niega a correr si los hosts no son locales.

## Notas de implementación (fase 2, 2026-11-14)
- **Sin `/ingresar`.** P01 (`/`) hace todo: detecta el navegador integrado, ingresa con ventana emergente (o por redirección si se bloquea), llama a `/api/sesion` y lleva al siguiente paso. Los errores de cuenta (dominio, retiro) se muestran allí y cierran la sesión de Google para poder cambiar de cuenta.
- **Navegadores integrados.** Además del aviso y de **Copiar enlace**, en Android se ofrece **Abrir en Chrome** (enlace `intent://`). En iPhone, la instrucción es «··· → Abrir en Safari».
- **QR del afiche sin sesión.** El código de `/unirse?codigo=…` se guarda en el navegador mientras la persona ingresa con Google, y se vuelve a precargar después.
- **Ingreso por redirección.** Los navegadores actuales bloquean el almacenamiento de terceros. En desarrollo, el emulador de Auth se conecta con el mismo host de la página (`localhost`). En producción hay un *rewrite* de `/__/auth/*` hacia `edugame-ram.firebaseapp.com`; para que funcione, en la fase 7 hay que poner `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` = dominio del sitio y agregar `https://<dominio>/__/auth/handler` a los URI de redirección autorizados de OAuth.
- **Código G-XXXXX para todos.** Toda cuenta recibe su código al crearse (también el personal, que entra como estudiante). Solo se muestra a los estudiantes.
- **DOMINIOS_PERMITIDOS** solo se aplica a estudiantes y no al primer admin. Si se usa, el personal también debe ingresar con una cuenta de ese dominio (porque entra primero como estudiante).
- **Códigos de error** de unirse: `codigo_incorrecto` (404), `demasiados_intentos` (429), `aula_completa`, `aula_inactiva` y `ya_en_aula` (409). Solo los códigos incorrectos cuentan para el límite de 10 por hora.
- **`/admin` provisional** (fase 2): de momento solo tiene «Asignar un rol» y «Personal del estudio». El resto (PA1–PA7) llega en la fase 5. `/panel` y `/seguimiento` son provisionales.

## Arquitectura
- **Un solo proyecto Next.js 16 (App Router) en la raíz.** Firestore solo desde el servidor (`firebase-admin`). El navegador solo importa `firebase/auth`.
- **Envoltura `ruta()` para todos los Route Handlers:**
  - verifica el token;
  - valida la entrada con zod;
  - comprueba el rol, el retiro, el consentimiento y el aula (409 con el siguiente paso);
  - traduce los errores a `{ ok:false, error }`.
- **`lib/juego.ts`, lógica pura con pruebas:**
  - semana con la fecha de Lima, fase, apertura y fecha es-PE;
  - nivel, racha, insignias, ranking y semáforo;
  - barajado estable (PRNG con semilla = hash de uid + id);
  - XP del quiz, tope de 60 por acción y estado del módulo;
  - misión o tema de la semana, normalización de códigos y quitar el «¡…!» inicial.
- **`lib/contenido.ts` (server-only):**
  - esquemas zod;
  - genera `reto-sN` y `caso-sN` desde `retos.json`;
  - sanea por brazo: quita `correcta`, `responsable` y `feedback` mientras la opción no se ha respondido;
  - limpia el HTML con una lista blanca (`p, strong, em, ul, ol, li, b, i`).
- **Servicios sobre una interfaz de repositorio.** La vista previa usa un repositorio en memoria con un perfil ficticio, así que no escribe nada. Una prueba lo verifica.
- **Pruebas:**
  - Vitest de unidad (`juego.ts` y contenidos);
  - Vitest de la API contra el emulador, con tokens reales del emulador de Auth;
  - Playwright contra `next dev` + emuladores. El ingreso con Google se simula con una credencial falsa que acepta el emulador de Auth, y solo se habilita con `USE_FIREBASE_EMULATOR=true`.

## Estructura
```
app/  (publico)/ ingresar/ consentimiento/ unirse/ bienvenida-aula/ inicio/
      modulo/[moduloId]/ actividad/[actividadId]/ perfil/ ranking/
      panel/ panel/afiche/[aulaId]/ admin/ vista-previa/ api/**/route.ts
components/
lib/          firebase-client.ts firebase-admin.ts auth-server.ts api.ts
              contenido.ts juego.ts csv.ts servicios/
content/      (copias exactas de contenido/)
public/img/
scripts/seed.ts
tests/unit/ tests/api/ e2e/
firestore.rules firestore.indexes.json firebase.json .env.example vercel.json
```

## Dependencias
- **Las que usa la app:** next 16.4, react 19, firebase 13 (solo auth), firebase-admin 14, zod, server-only, sanitize-html y qrcode.
- **Desarrollo y pruebas:** typescript, tailwindcss 4, vitest, @playwright/test, tsx y firebase-tools.

## Fases (sección 17)
1. Base
2. Ingreso
3. Participante
4. Panel del promotor
5. Panel del administrador y del investigador (decisión 6)
6. Seguridad y pruebas
7. Despliegue

Al terminar cada fase se informa qué quedó listo y cómo probarlo.

## Notas de implementación (fase 3, 2026-11-14)
- **Resumen de progreso en `usuarios.resumen`.** Además de `progreso/{uid}/actividades/{id}`, cada usuario guarda un mapa compacto `{ estado, puntaje?, max?, responsable?, enviada? }` por actividad, que se escribe en la misma transacción. Así Inicio, Perfil y el módulo salen de 2–3 lecturas, y no de una por actividad: ayuda a quedar dentro de la cuota del plan Spark con unos 400 usuarios.
- **Almacén.** Los servicios del participante leen con un `Lector` y devuelven las escrituras, que un `Almacen` aplica en una transacción (`lib/servicios/almacen.ts`). En la fase 5, la vista previa usará un almacén en memoria que no escribe.
- **Opciones barajadas.** El navegador recibe las opciones ya ordenadas y responde con la **posición mostrada**. Nunca ve los índices originales. El servidor guarda el índice original, que es el que va a los eventos y al CSV.
- **Caso (experimental).** Si la elección no es la responsable, además de su retroalimentación se muestra la de la opción responsable bajo «Lo recomendable».
- **Reto.** Cada pregunta muestra «¡Correcto!» o «No exactamente.» más la explicación. El bono de racha (+10) se calcula al responder la tercera pregunta, si `reto-s(N−1)` está completo.
- **Misión 1.**
  - Los casos se responden en orden: el servidor rechaza saltar casos (`orden_invalido`).
  - La práctica se habilita solo después de completar la misión.
  - Si ya está completada, la intro muestra «Tu primer resultado…» con dos botones: **Repetir la misión** y **Ver mi resultado**.
- **Control.**
  - El caso comentado y la «Lectura de la semana» del reto se completan con **Marcar como leído**. En el reto, eso completa `reto-sN` y `caso-sN`.
  - La tarjeta de la semana dice «Ver ▶» (el experimental dice «Ir ▶»).
  - `/api/yo` no envía ningún dato de juego (`juego: null`).
- **Pendientes.**
  - No cuentan como pendientes: los enlaces, los podcasts sin enlace, las evaluaciones sin formulario configurado ni los microcasos.
  - El microcaso cuenta dentro de su reto: un reto está hecho cuando también lo está su microcaso.
  - Una misión de campo enviada (⏳) deja de estar pendiente.
- **Podcast y evaluación sin enlace.** No se pueden completar (`409 no_disponible`).
- **Misiones de campo.** Los campos `select` y `numero` son obligatorios; `texto` y `textarea` son opcionales, con un máximo de 800 caracteres. Solo se reenvía si el promotor la devolvió.
- **Encuentros.** Se permiten 10 códigos incorrectos por hora y encuentro (solo cuentan los fallos). Si el promotor aún no definió el código, se responde `409 sin_codigo`.
- **Seed.**
  - Las cuentas quedan vinculadas a «Google» en el emulador, así que aparecen en su ventana de ingreso.
  - El encuentro en vivo tiene el código `FLEMING6` (era el encuentro 1; desde la decisión 10 es `enc-2`).
  - O1 y O2 tienen enlaces de ejemplo, y el aula experimental tiene un enlace de grupo de ejemplo.
- **Revisión del contenido para el control.** `npm run revision-contenido` genera `docs/REVISION_CONTENIDO.md`. Por ahora hay 12 textos con posible tono de juego («Nivel N ·», «Guardián», «equipo», «misión»). No se cambió ninguno.

## Notas de implementación (fase 4, 2026-11-15)
- **Roles desde el admin.**
  - **Actualizado el 2026-11-15 para ahorrar lecturas:** la pestaña ya no lista a todos al abrirse. El admin **busca por correo o por código** G-XXXXX (buscar a un estudiante deja un evento `consulta_identidad`).
  - **«Mostrar población»**, a demanda, lista todas las aulas con sus miembros y roles (`GET /api/admin/poblacion`). Lee un documento por usuario, más las identidades del personal. Los estudiantes aparecen solo con su código, sin correo, por eso no deja `consulta_identidad`.
  - Cada fila tiene un selector de rol con confirmación; si el rol es promotor, también se eligen sus aulas. Un cambio actualiza solo esa fila, sin volver a leer a todos.
  - El admin entra también a `/panel` (todas las aulas). (`/seguimiento` se quitó en la decisión 8.)
- **Investigador** (quitado en la decisión 8): usaba `/seguimiento`, el mismo panel en modo de solo lectura.
- **Semanas activas en `usuarios.semanasActivas`.** Cada evento `respuesta`, `completar` o `evidencia_enviada` de las semanas 5–16 agrega su semana con `arrayUnion` en la misma transacción. El panel y `participantes.csv` usan ese dato y no leen todos los eventos.
- **Evidencias.**
  - Aprobar otorga el XP de la misión una sola vez, y nunca al control. Devolver exige un comentario.
  - `validadoPor` guarda el **código G-XXXXX del promotor**, no su correo.
- **Equipos:** el servidor rechaza pasar de 5 integrantes (`409 equipo_lleno`) y registra `equipo_cambiado`.
- **Encuentros.** El código se normaliza a mayúsculas sin espacios, debe tener al menos 4 caracteres y se guarda solo su hash. Se muestra una sola vez, al guardarlo.
- **Enlaces** (grupo y encuentros): solo `http` o `https`.
- **CSV.**
  - La columna `aula` lleva el **nombre** del aula.
  - El promotor siempre indica su aula. Admin e investigador pueden exportar todas: por defecto sin las aulas de prueba, y con `incluirPrueba=1` las incluyen.
  - Para el control, `nivel` y `mision1_puntaje` van vacíos. `racha_actual` se calcula para ambos brazos, porque también mide la dosis.
  - Las celdas que empiezan con `= + - @` se neutralizan para Excel.
- **Afiche:** la URL del QR usa `NEXT_PUBLIC_URL_SITIO`; en producción debe ser el dominio real.
- **Costo de exportar todo:** a escala completa, el CSV de eventos de todas las aulas puede leer más de 100 000 documentos. Conviene exportar por aula o revisar la cuota del plan antes (lo vemos en la fase 5).

## Notas de implementación (fases 5 y 6, 2026-11-15)
- **Panel del admin con pestañas:** Aulas (PA1), Usuarios y roles, Participantes (PA4), Configuración (PA5), Vista previa (PA6) y Exportar (PA7). La pestaña queda en la URL (`/admin#aulas`). Al entrar a un aula, el admin ve el panel del promotor con «← Volver a Administración».
- **Aulas:**
  - Crear (nombre, facultad, grupo, fecha de inicio = día 1, capacidad, aula de prueba), activar o desactivar, regenerar el código (el anterior deja de funcionar) y cambiar la fecha de inicio.
  - La capacidad no puede quedar por debajo de los inscritos.
- **Participantes:**
  - **Mover** conserva el progreso, ajusta inscritos y equipos (en el experimental recibe el equipo con menos integrantes) y registra `aula_movida`. La interfaz advierte si cambia de grupo.
  - **Retirar** bloquea el ingreso y lo saca del ranking; se puede reactivar. Queda el evento `retirado`.
- **Configuración:** los enlaces aceptan el marcador `{codigo}` y se guardan tal cual; solo se admiten `http` o `https`.
- **Vista previa:**
  - `/vista-previa/...` usa las mismas pantallas del participante con un perfil ficticio (`G-VISTA`) y un aula ficticia en el día elegido.
  - La API espejo `/api/vista-previa/...` usa un almacén en memoria que **no escribe nada** (hay una prueba que lo verifica). El código de asistencia en la vista previa es `VISTA`.
  - En la vista previa la Misión 1 no exige el orden de los casos (no hay avance guardado) y no muestra el resultado final.
- **E2E (Playwright):** usan el Chrome instalado (`channel: 'chrome'`), sin descargar navegadores. Corren contra `next build && next start -p 3200` y los emuladores (`npm run test:e2e`). Cubren los criterios 1, 2, 9 y 15 (diseño a 360 px y sin errores de consola). El resto de criterios está cubierto por las pruebas de API.

## Notas del despliegue (2026-11-15)
- **Sitio de prueba en Netlify** (`edugameunac.netlify.app`). Las funciones corren en `us-east-2`; `vercel.json` (`gru1`) solo aplica en Vercel.
- **`firebase-admin` fijado en 13.x. No subir a 14 sin probar en el hosting.**
  - `firebase-admin` 14 usa `jwks-rsa` 4, que hace `require()` de `jose` 6 (solo módulo ES).
  - En las funciones de Netlify eso falla con `ERR_REQUIRE_ESM` al cargar `firebase-admin/auth`, y todas las rutas de la API responden 500.
  - Para probar una versión nueva sin desplegar: `node --no-experimental-require-module -e "require('firebase-admin/auth')"`.
- **`FIREBASE_PRIVATE_KEY`:** `clavePrivada()` en `lib/firebase-admin.ts` acepta la clave con o sin comillas, con `\n` escritos o reales, o en una sola línea.
- **Usuarios y roles:** búsqueda por correo o código y «Mostrar población» a demanda, para no leer a todos los usuarios cada vez que se abre la pestaña.
