# IisaBoard

App para gestionar tareas pendientes con post-its, en el móvil (Android) y en el ordenador, sincronizada en tiempo real. Sustituye al grupo de WhatsApp "Proyectos" donde Isabel se apunta las tareas, y amplía el portfolio con una app.

Decisiones tomadas el 13/12/2026. Todavía no hay código; el repositorio se creó el 14/12/2026.

## Boceto

![Boceto inicial](bocetos/boceto-inicial.webp)

1. **Inicio:** carpetas (sobres) de los proyectos en el centro y, debajo, hojas de papel para anotaciones. A la izquierda, login y barra de opciones.
2. **Proyecto:** tres columnas de post-its colgados con pinzas, una por estado.
3. **Stats:** gráfica de commits, calendario de commits por meses y años (como el de GitHub) y los post-its de las tareas completadas.

## Diseño

Maquetas aprobadas: [`diseno/maquetas.html`](diseno/maquetas.html) (se abren en el navegador).

- Estética del portfolio iisacasstro: sus colores, Bricolage Grotesque y pinzas rosas.
- Fondo de pizarra blanca con marco, sombras y restos de borrado.
- "IisaBoard" y los títulos de proyecto, en rotulador de pizarra azul (Permanent Marker).
- Botones como los de IisaRAW: píldoras de color, borde oscuro y sombra sólida; se hunden al pulsarlos. También los de cambiar el estado.
- Carpetas con pestaña, papeles asomando, pinza y, en el móvil, contador de pendientes.
- Post-its de papel con la esquina doblada: azul (pendiente), amarillo (en proceso) y verde (hecho). Sin títulos de estado.
- Los tres colores deben verse a la vez, y no debe agobiar cuando hay muchos pendientes.
- **Ordenador:** respeta el boceto inicial en las tres pantallas.
- Colores: la paleta del portfolio, con verde para "hecho" y los commits.
- En el móvil, margen entre los post-its y el marco.
- **Móvil, inicio:** carpetas de dos en dos, total de pendientes, hoja de notas y barra abajo.
- **Móvil, proyecto:** tres columnas, con como mucho tres post-its visibles por columna y el resto en un sobre.
- **Móvil, stats:** calendario mes a mes, con flechas, y debajo los post-its completados. La gráfica de commits queda solo en el ordenador.
- Opciones de la barra: propuesta Inicio, Bandeja, Proyectos, Stats y Ajustes, sin confirmar.

## Post-its

- Al crear uno: estado (marcado "Pendiente" de entrada), texto y fecha límite opcional.
- La fecha límite va entre paréntesis dentro del post-it. Las pinzas no indican nada.
- El estado se cambia arrastrando, o tocando el post-it y usando botones. Desde ahí también se edita.
- Las tareas terminadas se conservan para las stats.

## Tecnología

| Parte | Elección |
|---|---|
| App de Android | Expo (React Native) + TypeScript |
| Cuentas, datos y tiempo real | Firebase |
| Generar el `.apk` | GitHub Actions, repositorio público |
| Ordenador | Versión web del mismo código, con instalador de Windows con Tauri |
| Commits | API de GitHub |
| Calendario | Google Calendar, opcional |

- Requisito: todo gratis, ligero y sin pausas que haya que vigilar.
- Fuera de momento: Gemini.
- Descartado: Supabase (pausa por inactividad) y los builds en los servidores de Expo (cupo).
- Repositorio en GitHub `issabelmartinezcastro-06`. Las claves secretas no se suben.

## Para tener en cuenta al montarlo

- **Usuarios registrados:** consola de Firebase, Authentication > Users.
- **Usuarios con el calendario conectado:** Google Cloud, Google Auth Platform > Audience. Máximo 100 mientras la app no esté verificada.
- **Usuarios activos:** activar Google Analytics para Firebase y mencionarlo en la política de privacidad.
- El proyecto de Google Cloud debe quedar "en producción"; en pruebas, la conexión del calendario caduca cada 7 días.
- Si mucha gente usa el calendario, pedir la verificación de Google (web propia y política de privacidad).
- Reglas de seguridad de Firebase para que cada persona vea solo sus datos.

## Sin decidir

- Qué tres post-its se ven por columna (propuesta: primero la fecha límite más cercana).
- Cómo se vinculan al correo los datos y qué métodos de login habrá (propuesta: GitHub y correo).
- Commits de repositorios en GitLab, para una segunda fase.

## Orden de trabajo propuesto

1. Carpetas y post-its sincronizados.
2. Login y anotaciones.
3. Stats.
