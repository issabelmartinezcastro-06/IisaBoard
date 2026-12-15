import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, deleteDoc, deleteField, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { nube } from './firebase';

export type Estado = 'pendiente' | 'proceso' | 'hecho';
export const estados: Estado[] = ['pendiente', 'proceso', 'hecho'];

export type Carpeta = { id: string; nombre: string; color?: number; repo?: string; titulo?: string; pegatina?: string }; // repo: «usuario/nombre» en GitHub; vacío, ninguno
export type Postit = {
  id: string;
  carpetaId: string;
  texto: string;
  estado: Estado;
  fecha?: string; // AAAA-MM-DD
  hora?: string; // HH:MM, a la que avisar ese día
  creado: number;
  completado?: number; // cuándo pasó a "hecho"; los antiguos no lo tienen
};

export type Papel = 'alargada' | 'corta' | 'celo' | 'cuadros' | 'puntos' | 'lisa' | 'pergamino' | 'rosa' | 'menta';
export type Letra = 'caveat' | 'kalam' | 'gochi' | 'patrick' | 'indie' | 'sombras' | 'amatic' | 'arquitecta' | 'reenie';
export type Tinta = 'negro' | 'azul' | 'rojo' | 'verde' | 'violeta' | 'rosa' | 'naranja' | 'turquesa' | 'dorado';
// Nota a boli que se deja donde se quiera. x va de 0 a 1 sobre el hueco libre; y, en puntos desde arriba de la zona de notas.
export type Apunte = {
  id: string;
  sitio: string; // 'inicio' o el id de una carpeta
  texto: string;
  papel: Papel;
  letra: Letra;
  tinta: Tinta;
  x: number;
  y: number;
};

type Tablero = { carpetas: Carpeta[]; postits: Postit[]; apuntes: Apunte[] };

const CLAVE = 'iisaboard.tablero';
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Apunta cuándo se completa un post-it y lo olvida si deja de estar hecho.
const conCompletado = (antes: Estado | undefined, cambios: Partial<Postit>): Partial<Postit> => {
  if (!cambios.estado || cambios.estado === antes) return cambios;
  return { ...cambios, completado: cambios.estado === 'hecho' ? Date.now() : undefined };
};

const VACIO: Tablero = { carpetas: [], postits: [], apuntes: [] };
const avisar = (error: unknown) => console.error('No se pudo sincronizar', error);

const documento = (uid: string, coleccion: keyof Tablero, id: string) => doc(nube, 'usuarios', uid, coleccion, id);

// Firestore no admite campos sin valor, así que se quitan antes de guardar.
const limpiar = <T extends object>(datos: T) =>
  Object.fromEntries(Object.entries(datos).filter(([, valor]) => valor !== undefined));

// Sin sesión, el tablero se guarda en el propio dispositivo.
// Con sesión, vive en la nube y los cambios llegan solos a los demás dispositivos.
export function useTablero(uid?: string) {
  const [local, setLocal] = useState<Tablero>(VACIO);
  const [localCargado, setLocalCargado] = useState(false);
  const [remoto, setRemoto] = useState<{ uid?: string; dudoso?: boolean } & Partial<Tablero>>({});

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((guardado) => {
        // Lo guardado por versiones anteriores puede no tener todas las listas.
        if (guardado) setLocal({ ...VACIO, ...JSON.parse(guardado) });
        setLocalCargado(true);
      })
      // Si no se puede leer, no se marca como cargado para no pisar lo guardado.
      .catch((error) => console.error('No se pudo leer el tablero', error));
  }, []);

  useEffect(() => {
    if (!localCargado) return;
    AsyncStorage.setItem(CLAVE, JSON.stringify(local)).catch((error) =>
      console.error('No se pudo guardar el tablero', error),
    );
  }, [local, localCargado]);

  useEffect(() => {
    if (!uid) return;
    setRemoto({ uid });
    const escuchar = (coleccion: keyof Tablero) =>
      onSnapshot(
        collection(nube, 'usuarios', uid, coleccion),
        (foto) =>
          setRemoto((r) => ({
            ...r,
            uid,
            [coleccion]: foto.docs.map((d) => d.data()),
            // Sin conexión puede llegar vacío sin que lo esté.
            ...(coleccion === 'postits' && { dudoso: foto.empty && foto.metadata.fromCache }),
          })),
        avisar,
      );
    const dejarCarpetas = escuchar('carpetas');
    const dejarPostits = escuchar('postits');
    const dejarApuntes = escuchar('apuntes');
    return () => {
      dejarCarpetas();
      dejarPostits();
      dejarApuntes();
      setRemoto({});
    };
  }, [uid]);

  // Al entrar, lo que se había apuntado sin sesión se sube a la cuenta.
  useEffect(() => {
    if (!uid || !localCargado) return;
    if (local.carpetas.length === 0 && local.postits.length === 0 && local.apuntes.length === 0) return;
    Promise.all([
      ...local.carpetas.map((c) => setDoc(documento(uid, 'carpetas', c.id), limpiar(c))),
      ...local.postits.map((p) => setDoc(documento(uid, 'postits', p.id), limpiar(p))),
      ...local.apuntes.map((a) => setDoc(documento(uid, 'apuntes', a.id), limpiar(a))),
    ])
      // Solo se borra del dispositivo cuando la nube confirma que lo tiene.
      .then(() => setLocal(VACIO))
      .catch(avisar);
  }, [uid, localCargado]);

  const remotoListo = remoto.uid === uid && !!remoto.carpetas && !!remoto.postits && !!remoto.apuntes;
  const tablero: Tablero = uid
    ? {
        carpetas: [...(remoto.carpetas ?? [])].sort((a, b) => a.id.localeCompare(b.id)),
        postits: remoto.postits ?? [],
        apuntes: remoto.apuntes ?? [],
      }
    : local;

  return {
    ...tablero,
    cargado: uid ? remotoListo : localCargado,
    dudoso: !!uid && !!remoto.dudoso,
    crearCarpeta: (nombre: string, color: number, titulo?: string, pegatina?: string) => {
      const carpeta: Carpeta = { id: nuevoId(), nombre, color, ...(titulo ? { titulo } : {}), ...(pegatina ? { pegatina } : {}) };
      if (uid) setDoc(documento(uid, 'carpetas', carpeta.id), carpeta).catch(avisar);
      else setLocal((t) => ({ ...t, carpetas: [...t.carpetas, carpeta] }));
    },
    cambiarCarpeta: (id: string, cambios: Partial<Carpeta>) => {
      if (uid) updateDoc(documento(uid, 'carpetas', id), limpiar(cambios)).catch(avisar);
      else setLocal((t) => ({ ...t, carpetas: t.carpetas.map((c) => (c.id === id ? { ...c, ...cambios } : c)) }));
    },
    // Con la carpeta se van sus post-its y sus notas.
    borrarCarpeta: (id: string) => {
      if (!uid) {
        return setLocal((t) => ({
          carpetas: t.carpetas.filter((c) => c.id !== id),
          postits: t.postits.filter((p) => p.carpetaId !== id),
          apuntes: t.apuntes.filter((a) => a.sitio !== id),
        }));
      }
      Promise.all([
        ...tablero.postits.filter((p) => p.carpetaId === id).map((p) => deleteDoc(documento(uid, 'postits', p.id))),
        ...tablero.apuntes.filter((a) => a.sitio === id).map((a) => deleteDoc(documento(uid, 'apuntes', a.id))),
        deleteDoc(documento(uid, 'carpetas', id)),
      ]).catch(avisar);
    },
    crearPostit: (datos: Omit<Postit, 'id' | 'creado'>) => {
      const postit = { ...conCompletado(undefined, datos), id: nuevoId(), creado: Date.now() } as Postit;
      if (uid) setDoc(documento(uid, 'postits', postit.id), limpiar(postit)).catch(avisar);
      else setLocal((t) => ({ ...t, postits: [...t.postits, postit] }));
    },
    cambiarPostit: (id: string, pedidos: Partial<Postit>) => {
      const cambios = conCompletado(tablero.postits.find((p) => p.id === id)?.estado, pedidos);
      if (!uid) {
        return setLocal((t) => ({ ...t, postits: t.postits.map((p) => (p.id === id ? { ...p, ...cambios } : p)) }));
      }
      // Solo se envían los campos cambiados, para no pisar lo que haga el otro dispositivo.
      const envio = Object.fromEntries(
        Object.entries(cambios).map(([campo, valor]) => [campo, valor === undefined ? deleteField() : valor]),
      );
      updateDoc(documento(uid, 'postits', id), envio).catch(avisar);
    },
    crearApunte: (datos: Omit<Apunte, 'id'>) => {
      const apunte = { ...datos, id: nuevoId() };
      if (uid) setDoc(documento(uid, 'apuntes', apunte.id), apunte).catch(avisar);
      else setLocal((t) => ({ ...t, apuntes: [...t.apuntes, apunte] }));
    },
    cambiarApunte: (id: string, cambios: Partial<Apunte>) => {
      if (uid) updateDoc(documento(uid, 'apuntes', id), limpiar(cambios)).catch(avisar);
      else setLocal((t) => ({ ...t, apuntes: t.apuntes.map((a) => (a.id === id ? { ...a, ...cambios } : a)) }));
    },
    borrarApunte: (id: string) => {
      if (uid) deleteDoc(documento(uid, 'apuntes', id)).catch(avisar);
      else setLocal((t) => ({ ...t, apuntes: t.apuntes.filter((a) => a.id !== id) }));
    },
    borrarPostit: (id: string) => {
      if (uid) deleteDoc(documento(uid, 'postits', id)).catch(avisar);
      else setLocal((t) => ({ ...t, postits: t.postits.filter((p) => p.id !== id) }));
    },
  };
}

// Primero la fecha límite más cercana; después, por orden de creación.
export function ordenar(a: Postit, b: Postit) {
  if (a.fecha !== b.fecha) {
    if (!a.fecha) return 1;
    if (!b.fecha) return -1;
    return a.fecha.localeCompare(b.fecha);
  }
  return a.creado - b.creado;
}

// "20/12" -> "2026-12-20". Si la fecha quedó más de un mes atrás, se entiende del año que viene.
export function leerFecha(texto: string, hoy = new Date()): string | null {
  const partes = /^(\d{1,2})\/(\d{1,2})$/.exec(texto.trim());
  if (!partes) return null;
  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  let anio = hoy.getFullYear();
  if (new Date(anio, mes - 1, dia).getTime() < hoy.getTime() - 31 * 86400000) anio += 1;
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) return null;
  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

// "9" o "9:30" -> "09:00" o "09:30".
export function leerHora(texto: string): string | null {
  const partes = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(texto.trim());
  if (!partes) return null;
  const hora = Number(partes[1]);
  const minutos = Number(partes[2] ?? 0);
  if (hora > 23 || minutos > 59) return null;
  return `${String(hora).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
}

// Enlace que abre Google Calendar con el evento relleno. Sin hora, dura todo el día; con hora, una hora.
export function enlaceCalendario(texto: string, fecha: string, hora?: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const [h, min] = (hora ?? '00:00').split(':').map(Number);
  const inicio = new Date(anio, mes - 1, dia, h, min);
  const fin = hora ? new Date(anio, mes - 1, dia, h + 1, min) : new Date(anio, mes - 1, dia + 1);
  const dos = (n: number) => String(n).padStart(2, '0');
  const sello = (d: Date) =>
    `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}` + (hora ? `T${dos(d.getHours())}${dos(d.getMinutes())}00` : '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(texto)}&dates=${sello(inicio)}/${sello(fin)}`;
}

export const fechaCorta = (fecha: string) => `${fecha.slice(8, 10)}/${fecha.slice(5, 7)}`;
