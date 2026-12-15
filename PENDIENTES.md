# IisaBoard: pendientes (14/12/2026)

Para empezar la sesión nueva: «Lee PENDIENTES.md y sigue».

## Estado
- App de post-its y notas. Expo + TypeScript + Firebase. Primero web/PC, luego APK, luego escritorio (Tauri).
- Se prueba en `http://localhost:8081` (servidor `web` de `.claude/launch.json`).
- `main` en GitHub tiene la paleta pastel y el icono nuevo. La APK instalada en el móvil es de esa versión.
- **Sin commit ni subir:** favicon nítido (`public/favicon.ico`), arreglos de móvil (`App.tsx`, `app.json`, `src/*`, `src/texto.tsx` nuevo) y menú lateral del móvil (`src/menu.tsx`): pestaña de carpeta cerrada, cajón abierto. Sin barra de abajo.
- Stats (`src/stats.tsx` nuevo): general desde el menú del móvil y por carpeta con el botón redondo arriba a la derecha (opción A). Móvil: calendario del mes; PC: gráfica «Commits» (completadas, no git). Los post-its guardan cuándo se completan.
- `npx tsc --noEmit` pasa.

## Pendientes
**Hecho (probado en web, falta en el móvil):** menú lateral; editar y borrar carpeta dejándola pulsada (doble clic en PC); crear post-its en el móvil (doble toque y «+ Crear post-it»); aviso «¿Estás seguro?» al borrar post-it o carpeta; sin sobre; mover notas manteniendo pulsado; dibujos en el menú +; sin barra de abajo.

**Hecho también:** bandeja en Inicio (post-its sin carpeta, con «Mover a carpeta»; fuera del menú); tarjeta de bienvenida con fuegos animados y letra Caveat.

**Y además:** menú + en dos tarjetas; dentro de una carpeta las notas van en los huecos libres; en la bandeja, doble clic o mantener pulsado abre «Editar» y «Cambiar estado».
**Bandeja:** «Mover a carpeta» sale siempre en las opciones del post-it y conserva su estado. «Cambiar estado» da la vuelta: de verde vuelve a azul.
**Título de carpeta:** al principio de la página, sube con el scroll (elegido). Contadores de carpetas también en PC; los ceros no se muestran.

**Orden pedido (14/12): terminar el resto de tareas ANTES de generar la APK.**

1. **Menú (seguir diseñando):**
   - Cuenta: nombre, foto y cerrar sesión (hechos); eliminar la cuenta (hecho, botón naranja, pide contraseña). Probado por mí: funciona.
   - «He olvidado la contraseña»: hecho: correo, se pega el enlace recibido y contraseña nueva en la app. Probado por mí: funciona.
   - Ojo para ver la contraseña al escribirla: hecho.
   - Sin sesión sale una tarjeta con «Crear cuenta» y «Login» que no se puede saltar; la bienvenida, solo al entrar: hecho (opción A) y probado por mí. Para la app hace falta cuenta.
   - Ajustes: hecho con apartados (opción A): Cuenta (foto, nombre, cambiar contraseña, cerrar sesión, eliminar cuenta), Notificaciones (solo móvil) y Tutorial de inicio; debajo, borrar completadas, descargar mis datos y acerca de. Probado en web forzando la sesión; falta cambiar la contraseña con la cuenta real.
   - Idioma: hecho (español, inglés y alemán en Ajustes; textos en `src/idioma.ts`). Falta que alguien que sepa alemán repase las frases si quieres.
   - GitHub: hecho y probado en web con su cuenta (`issabelmartinezcastro-06`, app OAuth en GitHub y proveedor activado en Firebase; ella es propietaria del proyecto también con `issabelmartinezcastro`). Activado «Private contributions» en su perfil (dic: 78 en la app, 88 en el perfil; casi todo el resto es del 6 dic, causa sin confirmar). Falta verlo en el móvil con la APK.
   - Ajustes, por confirmar: si borrar completadas, descargar datos y acerca de se quedan (no los nombró).
   - Avisos de fechas límite (elegido A: hora junto a la fecha del post-it; sin hora, a las 9:00): hecho (`src/avisos.ts`, `expo-notifications`, interruptor en Ajustes, solo móvil). **Sin probar: necesita la APK nueva.** El icono pequeño del aviso es el de por defecto; elegirlo si se ve mal.
   - Stats: hecho y probado en web. En PC se abren desde la barra.
   - Antes comentado: Google Calendar (opcional) y avisos de fecha límite.
2. **Botón de Stats dentro de las carpetas:** hecho (opción A).
   - Detalles (15/12), hechos: la carpeta con todo completado muestra cuántas hay; la hoja en blanco del inicio dice «Escribe una nota».
3. **Barra del PC:** hecha (opción C): Inicio, Bandeja, Stats y, abajo, Ajustes. La cuenta va dentro de Ajustes («Tu perfil», y también tocando la foto). En el menú del móvil, «Ajustes» (rosa) sustituye a «Cuenta».
4. **Tutorial de uso** al crear la cuenta. Enseñar opciones.
   - Elegido (14/12): globos sobre la app (B) con los textos cercanos: hecho; sale al crear la cuenta (probado en web forzándolo, falta con una cuenta nueva). Volver a verlo desde Ajustes: hecho.
   - **Pendiente:** el globo del tutorial sobre las Stats (ya hay botón en PC; falta elegir el texto).
5. **Pasar una nota a post-it** sin volver a escribirla: hecho (botón «Pasar a post-it» al abrir la nota). En Inicio se elige «Bandeja» o «Carpeta» (con sus nombres); dentro de una carpeta se queda en ella. Siempre como pendiente.
6. **Favicon:** hecho, se ve bien.
7. **Al final:** subir y generar APK nueva (pedir permiso antes): commit, push a `main` y `gh workflow run apk.yml --ref main`.
8. **Probar en el móvil** con la APK nueva: tamaño de letra, arrastrar notas, doble toque, teclado, pestaña del menú frente al gesto «atrás».
9. Más adelante: versión de escritorio con Tauri.

La lista original está en la app, en la carpeta «IisaBoard».

## Reglas
- Hablar en español y corto.
- No subir, publicar ni generar APK sin permiso, cada vez.
- Lo visual lo elijo yo: enseñar opciones.
- Colores solo de mi paleta (`src/tema.ts`).
- Git: usuario `issabelmartinezcastro-06`.
