// Paleta del portfolio (app/globals.css) pasada a hexadecimal para que Android la entienda.
export const color = {
  bg: '#fdf6e4',
  ink: '#161423',
  pink: '#ff88b3',
  yellow: '#ffdc3a',
  violet: '#a785fc',
  mint: '#73ecbc',
  orange: '#ffd3a8',
  sky: '#75d5ff',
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
  { delante: color.pink, detras: '#de77a0' },
  { delante: color.violet, detras: '#9276dc' },
  { delante: color.orange, detras: '#dcb794' },
  { delante: color.sky, detras: '#67b9de' },
  { delante: color.yellow, detras: '#dcbe32' },
  { delante: color.mint, detras: '#63cca2' },
];

export const colorEstado = {
  pendiente: color.sky,
  proceso: color.yellow,
  hecho: color.mint,
};

export const nombreEstado = {
  pendiente: 'Pendiente',
  proceso: 'En proceso',
  hecho: 'Hecho',
};

// A partir de este ancho se dibuja la versión de ordenador.
export const ANCHO_ORDENADOR = 800;
