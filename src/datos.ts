import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, deleteDoc, deleteField, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { nube } from './firebase';

export type Estado = 'pendiente' | 'proceso' | 'hecho';
export const estados: Estado[] = ['pendiente', 'proceso', 'hecho'];

export type Carpeta = { id: string; nombre: string };
export type Postit = {
  id: string;
  carpetaId: string;
  texto: string;
  estado: Estado;
  fecha?: string; // AAAA-MM-DD
  creado: number;
};

type Tablero = { carpetas: Carpeta[]; postits: Postit[] };

const CLAVE = 'iisaboard.tablero';
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const VACIO: Tablero = { carpetas: [], postits: [] };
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
  const [remoto, setRemoto] = useState<{ uid?: string; carpetas?: Carpeta[]; postits?: Postit[] }>({});

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((guardado) => {
        if (guardado) setLocal(JSON.parse(guardado));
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
        (foto) => setRemoto((r) => ({ ...r, uid, [coleccion]: foto.docs.map((d) => d.data()) })),
        avisar,
      );
    const dejarCarpetas = escuchar('carpetas');
    const dejarPostits = escuchar('postits');
    return () => {
      dejarCarpetas();
      dejarPostits();
      setRemoto({});
    };
  }, [uid]);

  // Al entrar, lo que se había apuntado sin sesión se sube a la cuenta.
  useEffect(() => {
    if (!uid || !localCargado) return;
    if (local.carpetas.length === 0 && local.postits.length === 0) return;
    Promise.all([
      ...local.carpetas.map((c) => setDoc(documento(uid, 'carpetas', c.id), limpiar(c))),
      ...local.postits.map((p) => setDoc(documento(uid, 'postits', p.id), limpiar(p))),
    ])
      // Solo se borra del dispositivo cuando la nube confirma que lo tiene.
      .then(() => setLocal(VACIO))
      .catch(avisar);
  }, [uid, localCargado]);

  const remotoListo = remoto.uid === uid && !!remoto.carpetas && !!remoto.postits;
  const tablero: Tablero = uid
    ? {
        carpetas: [...(remoto.carpetas ?? [])].sort((a, b) => a.id.localeCompare(b.id)),
        postits: remoto.postits ?? [],
      }
    : local;

  return {
    ...tablero,
    cargado: uid ? remotoListo : localCargado,
    crearCarpeta: (nombre: string) => {
      const carpeta = { id: nuevoId(), nombre };
      if (uid) setDoc(documento(uid, 'carpetas', carpeta.id), carpeta).catch(avisar);
      else setLocal((t) => ({ ...t, carpetas: [...t.carpetas, carpeta] }));
    },
    crearPostit: (datos: Omit<Postit, 'id' | 'creado'>) => {
      const postit = { ...datos, id: nuevoId(), creado: Date.now() };
      if (uid) setDoc(documento(uid, 'postits', postit.id), limpiar(postit)).catch(avisar);
      else setLocal((t) => ({ ...t, postits: [...t.postits, postit] }));
    },
    cambiarPostit: (id: string, cambios: Partial<Postit>) => {
      if (!uid) {
        return setLocal((t) => ({ ...t, postits: t.postits.map((p) => (p.id === id ? { ...p, ...cambios } : p)) }));
      }
      // Solo se envían los campos cambiados, para no pisar lo que haga el otro dispositivo.
      const envio = Object.fromEntries(
        Object.entries(cambios).map(([campo, valor]) => [campo, valor === undefined ? deleteField() : valor]),
      );
      updateDoc(documento(uid, 'postits', id), envio).catch(avisar);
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

export const fechaCorta = (fecha: string) => `${fecha.slice(8, 10)}/${fecha.slice(5, 7)}`;
