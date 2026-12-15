// Logros: puntos, niveles, retos y lo que se desbloquea. Solo cuentas, sin pantallas ni nube.
import type { Carpeta, Postit, Apunte } from './datos';

export const NIVEL_MAX = 100;
export const XP_TAREA = 10; // por cada tarea completada
export const TOPE_DIARIO = 15; // tareas al día que dan puntos, para que no se pueda abusar

// Los puntos totales que hacen falta para llegar a cada nivel. Cada uno pide un poco más que el anterior.
export const xpDeNivel = (nivel: number) => (nivel <= 1 ? 0 : Math.round(40 * Math.pow(nivel - 1, 1.5)));
export function nivelDe(xp: number) {
  let nivel = 1;
  while (nivel < NIVEL_MAX && xp >= xpDeNivel(nivel + 1)) nivel++;
  return nivel;
}

export type Progreso = {
  xp: number;
  nivel: number;
  hechas: number; // tareas completadas en total, aunque se borren después
  premiados: string[]; // post-its ya contados, para no repetir puntos
  racha: number;
  mejorRacha: number;
  ultimoDia: string; // AAAA-MM-DD
  hoy: { dia: string; tareas: number }; // las tareas de hoy que han dado puntos
  aTiempo: number; // tareas completadas antes de su fecha límite
  maxCarpetas: number;
  maxPostits: number;
  maxApuntes: number;
  marcas: { proceso?: boolean; github?: boolean; repo?: boolean };
  retos: Record<string, number>; // reto conseguido -> cuándo
};

export const progresoInicial = (): Progreso => ({
  xp: 0,
  nivel: 1,
  hechas: 0,
  premiados: [],
  racha: 0,
  mejorRacha: 0,
  ultimoDia: '',
  hoy: { dia: '', tareas: 0 },
  aTiempo: 0,
  maxCarpetas: 0,
  maxPostits: 0,
  maxApuntes: 0,
  marcas: {},
  retos: {},
});

type Nombre = [string, string, string]; // español, inglés, alemán
export const nombreEn = (nombre: Nombre, idioma: 'es' | 'en' | 'de', datos?: Record<string, number>) => {
  const texto = nombre[idioma === 'es' ? 0 : idioma === 'en' ? 1 : 2];
  return datos ? texto.replace(/\{(\w+)\}/g, (_, k) => String(datos[k] ?? '')) : texto;
};

export type Reto = { id: string; nombre: Nombre; meta: number; xp: number; valor: (p: Progreso) => number };

const serie = (id: string, nombre: Nombre, metas: number[], xps: number[], valor: (p: Progreso) => number): Reto[] =>
  metas.map((meta, i) => ({ id: `${id}${meta}`, nombre, meta, xp: xps[i], valor }));

export const retos: Reto[] = [
  ...serie('hechas', ['Completa {n} tareas', 'Complete {n} tasks', 'Erledige {n} Aufgaben'], [1, 5, 10, 25, 50, 100, 250, 500, 1000], [30, 60, 100, 200, 300, 500, 800, 1200, 2000], (p) => p.hechas),
  ...serie('racha', ['{n} días seguidos con tareas', '{n} days in a row with tasks', '{n} Tage in Folge mit Aufgaben'], [3, 7, 14, 30, 60], [50, 100, 200, 400, 800], (p) => p.mejorRacha),
  ...serie('carpetas', ['Ten {n} carpetas', 'Have {n} folders', 'Lege {n} Ordner an'], [1, 3, 5, 10], [30, 60, 100, 200], (p) => p.maxCarpetas),
  ...serie('postits', ['Crea {n} post-its', 'Create {n} post-its', 'Erstelle {n} Post-its'], [5, 25, 100], [40, 150, 400], (p) => p.maxPostits),
  ...serie('notas', ['Escribe {n} notas', 'Write {n} notes', 'Schreibe {n} Notizen'], [1, 5, 20], [30, 80, 250], (p) => p.maxApuntes),
  ...serie('atiempo', ['Completa {n} tareas antes de su fecha', 'Finish {n} tasks before their date', 'Erledige {n} Aufgaben vor dem Termin'], [1, 10, 50], [50, 200, 600], (p) => p.aTiempo),
  ...serie('nivel', ['Llega al nivel {n}', 'Reach level {n}', 'Erreiche Level {n}'], [5, 10, 25, 50, 75, 100], [50, 100, 250, 500, 800, 1500], (p) => p.nivel),
  { id: 'proceso', nombre: ['Pon un post-it en proceso', 'Move a post-it to in progress', 'Setze ein Post-it auf in Arbeit'], meta: 1, xp: 30, valor: (p) => (p.marcas.proceso ? 1 : 0) },
  { id: 'github', nombre: ['Conecta GitHub', 'Connect GitHub', 'Verbinde GitHub'], meta: 1, xp: 80, valor: (p) => (p.marcas.github ? 1 : 0) },
  { id: 'repo', nombre: ['Conecta una carpeta con un repositorio', 'Link a folder to a repository', 'Verbinde einen Ordner mit einem Repository'], meta: 1, xp: 80, valor: (p) => (p.marcas.repo ? 1 : 0) },
];

export type Categoria = 'titulo' | 'papel' | 'tinta' | 'letra' | 'pegatina';
export const categorias: { id: Categoria; nombre: Nombre }[] = [
  { id: 'titulo', nombre: ['Títulos de carpeta', 'Folder titles', 'Ordnertitel'] },
  { id: 'papel', nombre: ['Hojas de notas', 'Note paper', 'Notizpapier'] },
  { id: 'tinta', nombre: ['Colores de boli', 'Pen colours', 'Stiftfarben'] },
  { id: 'letra', nombre: ['Tipos de letra', 'Fonts', 'Schriften'] },
  { id: 'pegatina', nombre: ['Pegatinas', 'Stickers', 'Sticker'] },
];

// Lo que hay al empezar (nivel 1) y lo que se consigue al subir. `nivel` es el que hace falta.
export type Objeto = { id: string; categoria: Categoria; nombre: Nombre; nivel: number };
const o = (categoria: Categoria, id: string, nivel: number, nombre: Nombre): Objeto => ({ categoria, id, nivel, nombre });

export const objetos: Objeto[] = [
  o('titulo', 'rotulador', 1, ['Rotulador', 'Marker', 'Marker']),
  o('titulo', 'subrayado', 4, ['Doble subrayado', 'Double underline', 'Doppelt unterstrichen']),
  o('titulo', 'cinta', 11, ['Con cinta', 'With tape', 'Mit Klebeband']),
  o('titulo', 'burbuja', 20, ['Burbuja', 'Bubble', 'Blase']),
  o('titulo', 'sombra', 33, ['Con sombra', 'Shadow', 'Mit Schatten']),
  o('titulo', 'dorado', 55, ['Dorado', 'Golden', 'Golden']),
  o('titulo', 'estrellado', 80, ['Estrellado', 'Starry', 'Sternig']),
  o('papel', 'alargada', 1, ['Alargada', 'Long', 'Lang']),
  o('papel', 'corta', 1, ['Corta', 'Short', 'Kurz']),
  o('papel', 'celo', 1, ['Con celo', 'Taped', 'Mit Klebeband']),
  o('papel', 'cuadros', 5, ['Cuadriculada', 'Squared', 'Kariert']),
  o('papel', 'puntos', 15, ['De puntos', 'Dotted', 'Gepunktet']),
  o('papel', 'lisa', 24, ['Lisa', 'Plain', 'Blanko']),
  o('papel', 'pergamino', 38, ['Pergamino', 'Parchment', 'Pergament']),
  o('papel', 'rosa', 52, ['Rosa', 'Pink', 'Rosa']),
  o('papel', 'menta', 70, ['Menta', 'Mint', 'Minze']),
  o('tinta', 'negro', 1, ['Boli negro', 'Black pen', 'Schwarzer Stift']),
  o('tinta', 'azul', 1, ['Boli azul', 'Blue pen', 'Blauer Stift']),
  o('tinta', 'rojo', 3, ['Boli rojo', 'Red pen', 'Roter Stift']),
  o('tinta', 'verde', 7, ['Boli verde', 'Green pen', 'Grüner Stift']),
  o('tinta', 'violeta', 12, ['Boli violeta', 'Violet pen', 'Violetter Stift']),
  o('tinta', 'rosa', 18, ['Boli rosa', 'Pink pen', 'Rosa Stift']),
  o('tinta', 'naranja', 28, ['Boli naranja', 'Orange pen', 'Oranger Stift']),
  o('tinta', 'turquesa', 42, ['Boli turquesa', 'Turquoise pen', 'Türkiser Stift']),
  o('tinta', 'dorado', 65, ['Boli dorado', 'Golden pen', 'Goldener Stift']),
  o('letra', 'caveat', 1, ['Cursiva', 'Cursive', 'Kursiv']),
  o('letra', 'kalam', 1, ['Redonda', 'Round', 'Rund']),
  o('letra', 'gochi', 1, ['Imprenta', 'Print', 'Druck']),
  o('letra', 'patrick', 6, ['Clara', 'Clear', 'Klar']),
  o('letra', 'indie', 13, ['Alegre', 'Cheerful', 'Fröhlich']),
  o('letra', 'sombras', 22, ['Fina', 'Thin', 'Fein']),
  o('letra', 'amatic', 35, ['Estrecha', 'Narrow', 'Schmal']),
  o('letra', 'arquitecta', 48, ['De arquitecta', 'Architect', 'Architektin']),
  o('letra', 'reenie', 62, ['Prisa', 'Hasty', 'Hastig']),
  o('pegatina', 'estrella', 2, ['Estrella', 'Star', 'Stern']),
  o('pegatina', 'corazon', 8, ['Corazón', 'Heart', 'Herz']),
  o('pegatina', 'flor', 14, ['Flor', 'Flower', 'Blume']),
  o('pegatina', 'luna', 21, ['Luna', 'Moon', 'Mond']),
  o('pegatina', 'nota', 27, ['Nota musical', 'Music note', 'Note']),
  o('pegatina', 'lapiz', 34, ['Lápiz', 'Pencil', 'Bleistift']),
  o('pegatina', 'tijeras', 44, ['Tijeras', 'Scissors', 'Schere']),
  o('pegatina', 'destello', 58, ['Destello', 'Sparkle', 'Funkeln']),
  o('pegatina', 'sol', 75, ['Sol', 'Sun', 'Sonne']),
  o('pegatina', 'corona', 100, ['Corona', 'Crown', 'Krone']),
];

export const desbloqueado = (objeto: Objeto, nivel: number) => nivel >= objeto.nivel;

export type Aviso =
  | { tipo: 'xp'; n: number }
  | { tipo: 'reto'; id: string; xp: number }
  | { tipo: 'nivel'; nivel: number; nuevos: Objeto[] };

const diaDe = (fecha: Date) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
const ayerDe = (dia: string) => {
  const [a, m, d] = dia.split('-').map(Number);
  return diaDe(new Date(a, m - 1, d - 1));
};

// Pone al día el progreso con lo que hay en el tablero. `silencioso`: la primera vez, para contar lo antiguo sin avisos.
export function actualizar(
  antes: Progreso,
  tablero: { carpetas: Carpeta[]; postits: Postit[]; apuntes: Apunte[] },
  conGithub: boolean,
  ahora: number,
  silencioso: boolean,
): { progreso: Progreso; avisos: Aviso[] } {
  const p: Progreso = { ...antes, marcas: { ...antes.marcas }, retos: { ...antes.retos }, premiados: [...antes.premiados], hoy: { ...antes.hoy } };
  const hoy = diaDe(new Date(ahora));
  if (p.hoy.dia !== hoy) p.hoy = { dia: hoy, tareas: 0 };
  let ganados = 0;

  const nuevas = tablero.postits
    .filter((x) => x.estado === 'hecho' && !p.premiados.includes(x.id))
    .sort((a, b) => (a.completado ?? 0) - (b.completado ?? 0));
  for (const x of nuevas) {
    p.premiados.push(x.id);
    p.hechas++;
    const cuando = new Date(x.completado ?? ahora);
    if (x.fecha && diaDe(cuando) <= x.fecha) p.aTiempo++;
    if (silencioso || p.hoy.tareas < TOPE_DIARIO) {
      if (!silencioso) p.hoy.tareas++;
      p.xp += XP_TAREA;
      ganados += XP_TAREA;
    }
    // La racha cuenta el día en que se completa.
    const dia = diaDe(cuando);
    if (dia > p.ultimoDia) {
      p.racha = p.ultimoDia === ayerDe(dia) ? p.racha + 1 : 1;
      p.ultimoDia = dia;
      p.mejorRacha = Math.max(p.mejorRacha, p.racha);
    }
  }
  if (p.premiados.length > 3000) p.premiados = p.premiados.slice(-3000);
  // Si hoy no hay tareas y ayer tampoco, la racha en curso se ha roto.
  if (p.ultimoDia && p.ultimoDia !== hoy && p.ultimoDia !== ayerDe(hoy)) p.racha = 0;

  p.maxCarpetas = Math.max(p.maxCarpetas, tablero.carpetas.length);
  p.maxPostits = Math.max(p.maxPostits, tablero.postits.length);
  p.maxApuntes = Math.max(p.maxApuntes, tablero.apuntes.length);
  if (tablero.postits.some((x) => x.estado === 'proceso' || x.estado === 'hecho')) p.marcas.proceso = true;
  if (conGithub) p.marcas.github = true;
  if (tablero.carpetas.some((c) => c.repo)) p.marcas.repo = true;

  const avisos: Aviso[] = [];
  if (ganados && !silencioso) avisos.push({ tipo: 'xp', n: ganados });
  // Ganar un reto da puntos, que pueden subir el nivel, que puede cumplir otro reto.
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    p.nivel = Math.max(p.nivel, nivelDe(p.xp));
    let hubo = false;
    for (const r of retos) {
      if (p.retos[r.id] === undefined && r.valor(p) >= r.meta) {
        p.retos[r.id] = ahora;
        p.xp += r.xp;
        hubo = true;
        if (!silencioso) avisos.push({ tipo: 'reto', id: r.id, xp: r.xp });
      }
    }
    if (!hubo) break;
  }
  const nivelNuevo = nivelDe(p.xp);
  if (nivelNuevo > antes.nivel && !silencioso) {
    avisos.push({ tipo: 'nivel', nivel: nivelNuevo, nuevos: objetos.filter((x) => x.nivel > antes.nivel && x.nivel <= nivelNuevo) });
  }
  p.nivel = Math.max(p.nivel, nivelNuevo);
  return { progreso: p, avisos };
}
