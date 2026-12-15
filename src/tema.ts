// Paleta del portfolio (app/globals.css) pasada a hexadecimal para que Android la entienda.
export const color = {
  bg: '#fdf6e4',
  ink: '#161423',
  pink: '#ffb3cc',
  yellow: '#fff0a6',
  violet: '#c6b3fc',
  mint: '#73ecbc',
  orange: '#ffd3a8',
  sky: '#a9ddf6',
  royal: '#2955d3',
  sombra: '#d6d0c8',
  marco: '#b8bfc8',
  papel: '#fffef8',
};

export const letra = {
  rotulador: 'PermanentMarker_400Regular',
  texto: 'BricolageGrotesque_500Medium',
  fuerte: 'BricolageGrotesque_800ExtraBold',
};

// Color de la carpeta (delante) y de su pestaña (detrás). Se elige al crearla.
export const coloresCarpeta = [
  { delante: color.pink, detras: '#e592ae' },
  { delante: color.violet, detras: '#a794de' },
  { delante: color.orange, detras: '#dcb794' },
  { delante: color.sky, detras: '#8cc3de' },
  { delante: color.yellow, detras: '#e3d281' },
  { delante: color.mint, detras: '#63cca2' },
];

// Calendario de Stats: de ningún post-it completado ese día a muchos.
export const nivelesStats = ['#e6eaef', '#b2f5da', color.mint, '#52a086'];

export const colorEstado = {
  pendiente: color.sky,
  proceso: color.yellow,
  hecho: color.mint,
};

export const nombreEstado = {
  pendiente: 'Pendiente',
  proceso: 'En proceso',
  hecho: 'Hecho',
} as const;

// A partir de este ancho se dibuja la versión de ordenador.
export const ANCHO_ORDENADOR = 800;
