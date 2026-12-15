// Cómo se ve cada cosa que se desbloquea con los logros.
import { color } from './tema';

export const tonosTinta: Record<string, string> = {
  negro: color.ink,
  azul: color.royal,
  rojo: '#d6322f',
  verde: '#2f8f5b',
  violeta: '#7a56d6',
  rosa: '#e0558a',
  naranja: '#e8802a',
  turquesa: '#1fa3a3',
  dorado: '#b8860b',
};

export const fuentes: Record<string, { familia: string; tamano: number }> = {
  caveat: { familia: 'Caveat_600SemiBold', tamano: 20 },
  kalam: { familia: 'Kalam_400Regular', tamano: 15 },
  gochi: { familia: 'GochiHand_400Regular', tamano: 18 },
  patrick: { familia: 'PatrickHand_400Regular', tamano: 17 },
  indie: { familia: 'IndieFlower_400Regular', tamano: 16 },
  sombras: { familia: 'ShadowsIntoLight_400Regular', tamano: 18 },
  amatic: { familia: 'AmaticSC_400Regular', tamano: 22 },
  arquitecta: { familia: 'ArchitectsDaughter_400Regular', tamano: 15 },
  reenie: { familia: 'ReenieBeanie_400Regular', tamano: 22 },
};

// El \uFE0E pide el dibujo plano, no el emoji de colores.
export const glifos: Record<string, string> = {
  estrella: '★',
  corazon: '♥\uFE0E',
  flor: '✿',
  luna: '☾',
  nota: '♪',
  lapiz: '✎',
  tijeras: '✂\uFE0E',
  destello: '✦',
  sol: '☀\uFE0E',
  corona: '♛',
};

export const fondoPapel: Record<string, string> = { pergamino: '#f3e3b8', rosa: '#ffe1ec', menta: '#dcf7ea' };
