// Avisos de fecha límite. Los programa el propio móvil; en la web no hay (avisos.web.ts).
import { t } from './idioma';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { fechaCorta, Postit } from './datos';

const CLAVE = 'iisaboard.avisos';
const CANAL = 'fechas';
// Sin hora, se avisa por la mañana.
const HORA = '09:00';

// Que el aviso salga también con la app abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

type Aviso = { cuando: number; titulo: string; texto: string };

// Los que aún no han llegado; como mucho 50, los más cercanos.
function porAvisar(postits: Postit[]): Aviso[] {
  return postits
    .flatMap((p) => {
      if (!p.fecha || p.estado === 'hecho') return [];
      const hora = p.hora ?? HORA;
      const [anio, mes, dia] = p.fecha.split('-').map(Number);
      const [horas, minutos] = hora.split(':').map(Number);
      const cuando = new Date(anio, mes - 1, dia, horas, minutos).getTime();
      if (cuando <= Date.now()) return [];
      return [{ cuando, titulo: t('{fecha} a las {hora}', { fecha: fechaCorta(p.fecha), hora: hora.replace(/^0/, '') }), texto: p.texto }];
    })
    .sort((a, b) => a.cuando - b.cuando)
    .slice(0, 50);
}

// Se borran todos y se vuelven a poner. Devuelve si el móvil los tiene bloqueados.
async function programar(avisos: Aviso[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!avisos.length) return false;
  // Android solo pide permiso si ya existe un canal.
  await Notifications.setNotificationChannelAsync(CANAL, { name: t('Fechas límite'), importance: Notifications.AndroidImportance.HIGH });
  let permiso = await Notifications.getPermissionsAsync();
  if (!permiso.granted && permiso.canAskAgain) permiso = await Notifications.requestPermissionsAsync();
  if (!permiso.granted) return true;
  for (const { cuando, titulo, texto } of avisos) {
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: texto },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
    });
  }
  return false;
}

// En fila, para que dos cambios seguidos no dupliquen avisos.
let cola: Promise<unknown> = Promise.resolve();

// "listo" es false mientras no se sabe qué post-its hay: así no se borran avisos por error.
export function useAvisos(postits: Postit[], listo: boolean) {
  const [activos, setActivos] = useState<boolean>();
  const [bloqueados, setBloqueados] = useState(false);
  // Solo se reprograma cuando cambia algo que afecte a los avisos.
  const firma = JSON.stringify(porAvisar(postits));

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((guardado) => setActivos(guardado !== 'no'))
      .catch(() => setActivos(true));
  }, []);

  useEffect(() => {
    if (activos === undefined || !listo) return;
    cola = cola
      .then(() => programar(activos ? JSON.parse(firma) : []))
      .then((sinPermiso) => setBloqueados(sinPermiso as boolean))
      .catch((error) => console.error('No se pudieron programar los avisos', error));
  }, [activos, listo, firma]);

  return {
    activos: activos ?? true,
    bloqueados,
    cambiar: (si: boolean) => {
      setActivos(si);
      AsyncStorage.setItem(CLAVE, si ? 'si' : 'no').catch((error) => console.error('No se pudo guardar el ajuste', error));
    },
  };
}
