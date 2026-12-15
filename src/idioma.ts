// Los textos de la app en español, inglés y alemán. El español hace de clave.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type Idioma = 'es' | 'en' | 'de';
export const idiomas: { id: Idioma; nombre: string }[] = [
  { id: 'es', nombre: 'Español' },
  { id: 'en', nombre: 'English' },
  { id: 'de', nombre: 'Deutsch' },
];

// [inglés, alemán]
const textos = {
  // Inicio, carpetas y menús
  '1 pendiente': ['1 to do', '1 offen'],
  '{n} pendientes': ['{n} to do', '{n} offen'],
  '{nombre}, {n} pendientes': ['{nombre}, {n} to do', '{nombre}, {n} offen'],
  'Crea tu primera carpeta con el botón +.': ['Create your first folder with the + button.', 'Lege mit + deinen ersten Ordner an.'],
  '(arrastra el post-it para cambiar su estado)': ['(drag a post-it to change its status)', '(Post-it ziehen, um den Status zu ändern)'],
  '+ Crear post-it': ['+ New post-it', '+ Neues Post-it'],
  Crear: ['Create', 'Neu'],
  'Crear nota': ['New note', 'Neue Notiz'],
  'Escribe una nota': ['Write a note', 'Schreib eine Notiz'],
  '{nombre}, {n} completadas': ['{nombre}, {n} completed', '{nombre}, {n} erledigt'],
  'Crear {tipo}': ['Create {tipo}', '{tipo} erstellen'],
  nota: ['note', 'Notiz'],
  'post-it': ['post-it', 'Post-it'],
  carpeta: ['folder', 'Ordner'],
  Volver: ['Back', 'Zurück'],
  'Volver al inicio': ['Back to home', 'Zurück zum Start'],
  'Stats de la carpeta': ['Folder stats', 'Ordner-Statistik'],
  Stats: ['Stats', 'Statistik'],
  Inicio: ['Home', 'Start'],
  Bandeja: ['Inbox', 'Ablage'],
  '{n} post-its': ['{n} post-its', '{n} Post-its'],
  Ajustes: ['Settings', 'Einstellungen'],
  Login: ['Log in', 'Anmelden'],
  'Hola, {nombre}': ['Hi, {nombre}', 'Hallo, {nombre}'],
  Hola: ['Hi', 'Hallo'],
  'Tu perfil': ['Your profile', 'Dein Profil'],
  'Abrir menú': ['Open menu', 'Menü öffnen'],
  'Cerrar menú': ['Close menu', 'Menü schließen'],
  'Pizarra: toca dos veces para crear un post-it': ['Board: tap twice to create a post-it', 'Tafel: zweimal tippen für ein Post-it'],
  'Pizarra: haz doble clic para crear un post-it': ['Board: double-click to create a post-it', 'Tafel: Doppelklick für ein Post-it'],

  // Ventanas de carpeta y post-it
  Cerrar: ['Close', 'Schließen'],
  Cancelar: ['Cancel', 'Abbrechen'],
  Borrar: ['Delete', 'Löschen'],
  Guardar: ['Save', 'Speichern'],
  Vale: ['OK', 'OK'],
  '¿Estás seguro?': ['Are you sure?', 'Bist du sicher?'],
  'Nueva carpeta': ['New folder', 'Neuer Ordner'],
  'Editar carpeta': ['Edit folder', 'Ordner bearbeiten'],
  'Nombre del proyecto': ['Project name', 'Projektname'],
  'Color {color}': ['Colour {color}', 'Farbe {color}'],
  rosa: ['pink', 'Rosa'],
  morado: ['purple', 'Lila'],
  naranja: ['orange', 'Orange'],
  azul: ['blue', 'Blau'],
  amarillo: ['yellow', 'Gelb'],
  verde: ['green', 'Grün'],
  'Crear carpeta': ['Create folder', 'Ordner anlegen'],
  'Borrar carpeta': ['Delete folder', 'Ordner löschen'],
  'Se borrará la carpeta «{nombre}» con sus post-its y sus notas.': [
    'The folder “{nombre}” will be deleted with its post-its and notes.',
    'Der Ordner „{nombre}“ wird mit seinen Post-its und Notizen gelöscht.',
  ],
  'Primero crea una carpeta.': ['Create a folder first.', 'Lege zuerst einen Ordner an.'],
  Pendiente: ['To do', 'Offen'],
  'En proceso': ['In progress', 'In Arbeit'],
  Hecho: ['Done', 'Fertig'],
  'Post-it': ['Post-it', 'Post-it'],
  'Nuevo post-it': ['New post-it', 'Neues Post-it'],
  Tarea: ['Task', 'Aufgabe'],
  '¿Qué hay que hacer?': ['What needs doing?', 'Was ist zu tun?'],
  'Fecha límite, opcional': ['Due date, optional', 'Frist, optional'],
  'Fecha, día/mes': ['Date, day/month', 'Tag/Monat'],
  'Hora, opcional': ['Time, optional', 'Uhrzeit, optional'],
  'Hora, 17:30': ['Time, 17:30', 'Uhrzeit, 17:30'],
  'Escribe la tarea.': ['Write the task.', 'Schreib die Aufgabe auf.'],
  'La fecha va como día/mes, por ejemplo 20/12.': ['Use day/month, for example 20/12.', 'Datum als Tag/Monat, z. B. 20/12.'],
  'La hora va así: 17:30.': ['Write the time like this: 17:30.', 'Uhrzeit so: 17:30.'],
  'Para la hora hace falta la fecha.': ['A time needs a date.', 'Zur Uhrzeit fehlt das Datum.'],
  'Se borrará este post-it.': ['This post-it will be deleted.', 'Dieses Post-it wird gelöscht.'],
  'Mover a carpeta': ['Move to folder', 'In Ordner verschieben'],
  'Añadir a Google Calendar': ['Add to Google Calendar', 'Zu Google Kalender hinzufügen'],
  Editar: ['Edit', 'Bearbeiten'],
  'Cambiar estado': ['Change status', 'Status ändern'],

  // Notas
  'Nota: {texto}': ['Note: {texto}', 'Notiz: {texto}'],
  'Tu nota': ['Your note', 'Deine Notiz'],
  'Nueva nota': ['New note', 'Neue Notiz'],
  'Texto de la nota': ['Note text', 'Notiztext'],
  'Escribe tu nota': ['Write your note', 'Schreib deine Notiz'],
  Alargada: ['Long', 'Lang'],
  Corta: ['Short', 'Kurz'],
  'Con celo': ['Taped', 'Tesa'],
  Cursiva: ['Cursive', 'Kursiv'],
  Redonda: ['Round', 'Rund'],
  Imprenta: ['Print', 'Druck'],
  'Boli negro': ['Black pen', 'Schwarzer Stift'],
  'Boli azul': ['Blue pen', 'Blauer Stift'],
  'Guardar nota': ['Save note', 'Notiz speichern'],
  'Pasar a post-it': ['Turn into post-it', 'Als Post-it'],
  'Borrar nota': ['Delete note', 'Notiz löschen'],
  Carpeta: ['Folder', 'Ordner'],

  // Cuenta
  Entrar: ['Log in', 'Anmelden'],
  'Crear cuenta': ['Sign up', 'Registrieren'],
  'Crear una cuenta': ['Create an account', 'Konto erstellen'],
  'Ya tengo cuenta': ['I have an account', 'Ich habe ein Konto'],
  'Tu nombre': ['Your name', 'Dein Name'],
  Nombre: ['Name', 'Name'],
  Correo: ['Email', 'E-Mail'],
  Contraseña: ['Password', 'Passwort'],
  'Mostrar contraseña': ['Show password', 'Passwort anzeigen'],
  'Ocultar contraseña': ['Hide password', 'Passwort verbergen'],
  'He olvidado la contraseña': ['Forgot password', 'Passwort vergessen'],
  'Escribe el correo y la contraseña.': ['Enter email and password.', 'E-Mail und Passwort eingeben.'],
  'Escribe tu nombre.': ['Enter your name.', 'Gib deinen Namen ein.'],
  '¡Cuenta creada!': ['Account created!', 'Konto erstellt!'],
  Empezar: ['Start', 'Los geht’s'],
  'Cambiar foto': ['Change photo', 'Foto ändern'],
  'Ajusta tu foto': ['Adjust your photo', 'Foto anpassen'],
  'Arrastra para mover la foto': ['Drag to move the photo', 'Ziehen, um das Foto zu bewegen'],
  Alejar: ['Zoom out', 'Verkleinern'],
  Acercar: ['Zoom in', 'Vergrößern'],
  Listo: ['Done', 'Fertig'],
  'No se ha podido abrir esa foto.': ['Couldn’t open that photo.', 'Foto konnte nicht geöffnet werden.'],
  'No se ha podido usar esa foto.': ['Couldn’t use that photo.', 'Foto konnte nicht verwendet werden.'],
  'Un momento…': ['One moment…', 'Einen Moment…'],
  Eliminar: ['Delete', 'Löschen'],
  'Eliminar cuenta': ['Delete account', 'Konto löschen'],
  'Se borrará tu cuenta con todas tus carpetas, post-its y notas. No se puede deshacer.': [
    'Your account and all your folders, post-its and notes will be deleted. This can’t be undone.',
    'Dein Konto wird mit allen Ordnern, Post-its und Notizen gelöscht. Das lässt sich nicht rückgängig machen.',
  ],
  'Escribe tu contraseña.': ['Enter your password.', 'Gib dein Passwort ein.'],
  Recuperar: ['Reset password', 'Zurücksetzen'],
  'Te mandamos un enlace para poner una nueva.': ['We’ll send you a link to set a new one.', 'Wir schicken dir einen Link für ein neues.'],
  'Enviar correo': ['Send email', 'E-Mail senden'],
  'Escribe tu correo.': ['Enter your email.', 'Gib deine E-Mail ein.'],
  Verificar: ['Verify', 'Bestätigen'],
  'Si hay una cuenta con ese correo, te llegará un mensaje. Copia su enlace sin abrirlo y pégalo aquí. Mira también en spam.': [
    'If there’s an account with that email, you’ll get a message. Copy its link without opening it and paste it here. Check spam too.',
    'Wenn es ein Konto mit dieser E-Mail gibt, bekommst du eine Nachricht. Kopiere den Link, ohne ihn zu öffnen, und füge ihn hier ein. Sieh auch im Spam-Ordner nach.',
  ],
  'Enlace del correo': ['Link from the email', 'Link aus der E-Mail'],
  'Pega aquí el enlace': ['Paste the link here', 'Link hier einfügen'],
  'Eso no parece el enlace del correo.': ['That doesn’t look like the email link.', 'Das sieht nicht nach dem Link aus der E-Mail aus.'],
  'Nueva contraseña': ['New password', 'Neues Passwort'],
  'Contraseña nueva': ['New password', 'Neues Passwort'],
  Repítela: ['Repeat it', 'Wiederholen'],
  'La contraseña necesita al menos 6 caracteres.': ['The password needs at least 6 characters.', 'Das Passwort braucht mindestens 6 Zeichen.'],
  'Las dos contraseñas no son iguales.': ['The two passwords don’t match.', 'Die Passwörter stimmen nicht überein.'],
  Cambiar: ['Change', 'Ändern'],
  '¡Contraseña cambiada!': ['Password changed!', 'Passwort geändert!'],
  'Cambiar contraseña': ['Change password', 'Passwort ändern'],
  'Contraseña actual': ['Current password', 'Aktuelles Passwort'],
  'Escribe tu contraseña actual.': ['Enter your current password.', 'Gib dein aktuelles Passwort ein.'],
  'Cerrar sesión': ['Log out', 'Abmelden'],

  // Errores de la cuenta
  'Ese enlace ya no vale. Pide otro correo.': ['That link has expired. Ask for another email.', 'Der Link ist abgelaufen. Fordere eine neue E-Mail an.'],
  'No se ha podido. Inténtalo otra vez.': ['It didn’t work. Try again.', 'Das hat nicht geklappt. Versuch es noch einmal.'],
  'La contraseña no es correcta.': ['Wrong password.', 'Falsches Passwort.'],
  'La contraseña actual no es correcta.': ['The current password is wrong.', 'Das aktuelle Passwort ist falsch.'],
  'No hay conexión.': ['No connection.', 'Keine Verbindung.'],
  'No se ha podido eliminar. Inténtalo otra vez.': ['Couldn’t delete. Try again.', 'Löschen fehlgeschlagen. Versuch es noch einmal.'],
  'No se ha podido cambiar. Inténtalo otra vez.': ['Couldn’t change it. Try again.', 'Ändern fehlgeschlagen. Versuch es noch einmal.'],
  'Ese correo no está bien escrito.': ['That email isn’t valid.', 'Diese E-Mail ist ungültig.'],
  'El correo o la contraseña no son correctos.': ['Wrong email or password.', 'E-Mail oder Passwort ist falsch.'],
  'Ya hay una cuenta con ese correo.': ['There’s already an account with that email.', 'Mit dieser E-Mail gibt es schon ein Konto.'],
  'Demasiados intentos. Espera un poco.': ['Too many attempts. Wait a bit.', 'Zu viele Versuche. Warte kurz.'],
  'No se ha podido entrar. Inténtalo otra vez.': ['Couldn’t log in. Try again.', 'Anmeldung fehlgeschlagen. Versuch es noch einmal.'],

  // Ajustes
  AJUSTES: ['SETTINGS', 'EINSTELLUNGEN'],
  CUENTA: ['ACCOUNT', 'KONTO'],
  NOTIFICACIONES: ['NOTIFICATIONS', 'MITTEILUNGEN'],
  IDIOMA: ['LANGUAGE', 'SPRACHE'],
  Cuenta: ['Account', 'Konto'],
  Notificaciones: ['Notifications', 'Mitteilungen'],
  Idioma: ['Language', 'Sprache'],
  'Tutorial de inicio': ['Getting started tutorial', 'Einführung'],
  'Borrar las completadas': ['Delete completed', 'Erledigte löschen'],
  'Descargar mis datos': ['Download my data', 'Meine Daten herunterladen'],
  'Acerca de IisaBoard': ['About IisaBoard', 'Über IisaBoard'],
  'Avisos de fechas límite': ['Due date reminders', 'Fristen-Erinnerungen'],
  'El móvil tiene bloqueados los avisos de IisaBoard.': [
    'Your phone is blocking IisaBoard notifications.',
    'Dein Handy blockiert die Mitteilungen von IisaBoard.',
  ],
  'Se borrarán los post-its completados ({n}) y dejarán de salir en Stats.': [
    'Completed post-its ({n}) will be deleted and will no longer show in Stats.',
    'Erledigte Post-its ({n}) werden gelöscht und erscheinen nicht mehr in der Statistik.',
  ],
  Completadas: ['Completed', 'Erledigt'],
  'No hay ningún post-it completado.': ['There are no completed post-its.', 'Es gibt keine erledigten Post-its.'],
  'Versión {n}': ['Version {n}', 'Version {n}'],
  NOTAS: ['NOTES', 'NOTIZEN'],
  'Fechas límite': ['Due dates', 'Fristen'],
  '{fecha} a las {hora}': ['{fecha} at {hora}', '{fecha} um {hora}'],

  // Logros
  Logros: ['Achievements', 'Erfolge'],
  LOGROS: ['ACHIEVEMENTS', 'ERFOLGE'],
  NIVEL: ['LEVEL', 'LEVEL'],
  'Nivel {n}': ['Level {n}', 'Level {n}'],
  '¡Nivel máximo!': ['Max level!', 'Maximales Level!'],
  'Faltan {n} puntos para el nivel {nivel}': ['{n} points to level {nivel}', 'Noch {n} Punkte bis Level {nivel}'],
  'Hoy: {n}/{max} tareas con puntos': ['Today: {n}/{max} tasks with points', 'Heute: {n}/{max} Aufgaben mit Punkten'],
  Retos: ['Challenges', 'Aufgaben'],
  Desbloqueado: ['Unlocked', 'Freigeschaltet'],
  Conseguidos: ['Completed', 'Geschafft'],
  '{n} de {total}': ['{n} of {total}', '{n} von {total}'],
  Bloqueado: ['Locked', 'Gesperrt'],
  'Bloqueado. Se desbloquea en el nivel {n}': ['Locked. Unlocks at level {n}', 'Gesperrt. Wird bei Level {n} freigeschaltet'],
  'Se desbloquea en el nivel {n}': ['Unlocks at level {n}', 'Wird bei Level {n} freigeschaltet'],
  'Se desbloquea en el nivel {n}.': ['Unlocks at level {n}.', 'Wird bei Level {n} freigeschaltet.'],
  'Nv {n}': ['Lv {n}', 'Lv {n}'],
  'Ya lo tienes. Lo eliges al crear una nota o al editar una carpeta.': ['You have it. Pick it when you create a note or edit a folder.', 'Du hast es. Wähle es beim Erstellen einer Notiz oder Bearbeiten eines Ordners.'],
  'Pronto podrás desbloquearlo viendo 3 anuncios o comprándolo.': ['Soon you will be able to unlock it by watching 3 ads or buying it.', 'Bald kannst du es durch 3 Werbevideos oder per Kauf freischalten.'],
  'Reto conseguido': ['Challenge done', 'Aufgabe geschafft'],
  '¡Nivel {n}!': ['Level {n}!', 'Level {n}!'],
  'Nuevo: {nombres}': ['New: {nombres}', 'Neu: {nombres}'],
  Título: ['Title', 'Titel'],
  Pegatina: ['Sticker', 'Sticker'],
  Ninguna: ['None', 'Keine'],
  // Resumen del menú
  'Tu resumen': ['Your summary', 'Deine Übersicht'],
  '{n} en proceso': ['{n} in progress', '{n} in Arbeit'],
  '1 en proceso': ['1 in progress', '1 in Arbeit'],
  '{n} hechas': ['{n} done', '{n} erledigt'],
  '1 hecha': ['1 done', '1 erledigt'],
  '{n}% completado': ['{n}% done', '{n} % erledigt'],
  'Aún no hay post-its.': ['No post-its yet.', 'Noch keine Post-its.'],
  // GitHub
  GITHUB: ['GITHUB', 'GITHUB'],
  'Cuenta de GitHub': ['GitHub account', 'GitHub-Konto'],
  '{n} commits en el último año': ['{n} commits in the last year', '{n} Commits im letzten Jahr'],
  'Dar permiso a mis repositorios': ['Allow access to my repositories', 'Zugriff auf meine Repositories erlauben'],
  'Repositorio de cada carpeta': ['Repository of each folder', 'Repository jedes Ordners'],
  'Sin repositorio': ['No repository', 'Kein Repository'],
  'Conectar con GitHub': ['Connect to GitHub', 'Mit GitHub verbinden'],
  'Elegir repositorio de GitHub': ['Choose GitHub repository', 'GitHub-Repository wählen'],
  'Repositorio de GitHub': ['GitHub repository', 'GitHub-Repository'],
  'Primero conecta GitHub en Ajustes › GitHub.': ['First connect GitHub in Settings › GitHub.', 'Verbinde zuerst GitHub unter Einstellungen › GitHub.'],
  'No se han podido leer tus repositorios. Dale permiso en Ajustes › GitHub.': ['Your repositories could not be read. Allow access in Settings › GitHub.', 'Deine Repositories konnten nicht gelesen werden. Erlaube den Zugriff unter Einstellungen › GitHub.'],
  'Cargando…': ['Loading…', 'Wird geladen…'],
  'Buscar repositorio': ['Search repository', 'Repository suchen'],
  'No hay ningún repositorio con ese nombre.': ['No repository with that name.', 'Kein Repository mit diesem Namen.'],
  privado: ['private', 'privat'],
  'Quitar repositorio': ['Remove repository', 'Repository entfernen'],
  Conectar: ['Connect', 'Verbinden'],
  Desconectar: ['Disconnect', 'Trennen'],
  'Conecta GitHub desde el ordenador.': ['Connect GitHub from your computer.', 'Verbinde GitHub am Computer.'],
  'GitHub todavía no está activado.': ['GitHub isn’t enabled yet.', 'GitHub ist noch nicht aktiviert.'],
  'Esa cuenta de GitHub ya está unida a otro usuario.': ['That GitHub account is linked to another user.', 'Dieses GitHub-Konto gehört schon zu einem anderen Benutzer.'],
  'No se ha podido conectar. Inténtalo otra vez.': ['Couldn’t connect. Try again.', 'Verbinden fehlgeschlagen. Versuch es noch einmal.'],
  'No se han podido leer tus commits.': ['Couldn’t read your commits.', 'Deine Commits konnten nicht gelesen werden.'],

  // Stats
  'Día {dia}, {n} commits': ['Day {dia}, {n} commits', 'Tag {dia}, {n} Commits'],
  '{mes}, {n} commits': ['{mes}, {n} commits', '{mes}, {n} Commits'],
  STATS: ['STATS', 'STATISTIK'],
  Commits: ['Commits', 'Commits'],
  'Mes anterior': ['Previous month', 'Voriger Monat'],
  'Mes siguiente': ['Next month', 'Nächster Monat'],
  'Tareas completadas': ['Completed tasks', 'Erledigte Aufgaben'],
  'Día {dia}, {n} completadas': ['Day {dia}, {n} completed', 'Tag {dia}, {n} erledigt'],
  '{mes}, {n} completadas': ['{mes}, {n} completed', '{mes}, {n} erledigt'],
  Enero: ['January', 'Januar'],
  Febrero: ['February', 'Februar'],
  Marzo: ['March', 'März'],
  Abril: ['April', 'April'],
  Mayo: ['May', 'Mai'],
  Junio: ['June', 'Juni'],
  Julio: ['July', 'Juli'],
  Agosto: ['August', 'August'],
  Septiembre: ['September', 'September'],
  Octubre: ['October', 'Oktober'],
  Noviembre: ['November', 'November'],
  Diciembre: ['December', 'Dezember'],
  Lun: ['Mon', 'Mo'],
  Mié: ['Wed', 'Mi'],
  Vie: ['Fri', 'Fr'],

  // Bienvenida y tutorial
  '¡Te damos la bienvenida!': ['Welcome!', 'Willkommen!'],
  '¡Te damos la bienvenida, {nombre}!': ['Welcome, {nombre}!', 'Willkommen, {nombre}!'],
  Iniciar: ['Start', 'Los geht’s'],
  'Empieza por aquí: crea tu primera carpeta o una nota.': [
    'Start here: create your first folder or a note.',
    'Fang hier an: Lege deinen ersten Ordner oder eine Notiz an.',
  ],
  'Aquí esperan los post-its que aún no tienen carpeta.': [
    'Post-its without a folder wait here.',
    'Hier warten die Post-its, die noch keinen Ordner haben.',
  ],
  'Entra en una carpeta y mueve tus post-its: azul pendiente, amarillo en marcha, verde hecho.': [
    'Open a folder and move your post-its: blue to do, yellow in progress, green done.',
    'Öffne einen Ordner und verschiebe deine Post-its: Blau offen, Gelb in Arbeit, Grün fertig.',
  ],
  '¿Algo rápido? Escríbelo aquí, como en papel.': ['Something quick? Jot it down here, like on paper.', 'Schnell etwas notieren? Hier, wie auf Papier.'],
  'Tus tareas completadas y tus commits, de un vistazo.': ['Your completed tasks and your commits at a glance.', 'Deine erledigten Aufgaben und Commits auf einen Blick.'],
  'Aquí está tu cuenta.': ['Here is your account.', 'Hier ist dein Konto.'],
  'Aquí está tu cuenta y lo que llevas hecho.': ['Here are your account and your progress.', 'Hier sind dein Konto und dein Fortschritt.'],
  Siguiente: ['Next', 'Weiter'],
  Saltar: ['Skip', 'Überspringen'],
} satisfies Record<string, [string, string]>;

export type Clave = keyof typeof textos;

let actual: Idioma = 'es';
export const idiomaActual = () => actual;

// {así} marca los huecos que se rellenan con datos.
export function t(clave: Clave, datos?: Record<string, string | number>): string {
  const texto = actual === 'es' ? clave : textos[clave][actual === 'en' ? 0 : 1];
  return datos ? texto.replace(/\{(\w+)\}/g, (_, nombre) => String(datos[nombre] ?? '')) : texto;
}

const GUARDADO = 'iisaboard.idioma';

// Se usa una sola vez, arriba del todo: al cambiar, la app entera se vuelve a dibujar.
export function useIdioma() {
  const [idioma, setIdioma] = useState<Idioma>('es');

  useEffect(() => {
    AsyncStorage.getItem(GUARDADO)
      .then((leido) => (leido === 'en' || leido === 'de') && setIdioma(leido))
      .catch((error) => console.error('No se pudo leer el idioma', error));
  }, []);

  actual = idioma;
  return {
    idioma,
    cambiar: (nuevo: Idioma) => {
      setIdioma(nuevo);
      AsyncStorage.setItem(GUARDADO, nuevo).catch((error) => console.error('No se pudo guardar el idioma', error));
    },
  };
}
