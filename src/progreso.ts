// Guarda el progreso de logros (en la nube si hay sesión, en el móvil si no) y lo pone al día con el tablero.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Apunte, Carpeta, Postit } from './datos';
import { nube } from './firebase';
import { actualizar, Aviso, Progreso, progresoInicial } from './logros';

const CLAVE = 'iisaboard.logros';

type Datos = { carpetas: Carpeta[]; postits: Postit[]; apuntes: Apunte[] };

export function useLogros(uid: string | undefined, tablero: Datos, conGithub: boolean, listo: boolean) {
  const [guardado, setGuardado] = useState<Progreso>();
  const [existe, setExiste] = useState(false);
  const [cargado, setCargado] = useState(false);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const enCurso = useRef<string>('');

  // Leer lo guardado.
  useEffect(() => {
    setCargado(false);
    setGuardado(undefined);
    setExiste(false);
    if (!uid) {
      AsyncStorage.getItem(CLAVE)
        .then((texto) => {
          if (texto) {
            setGuardado({ ...progresoInicial(), ...JSON.parse(texto) });
            setExiste(true);
          }
        })
        .catch((error) => console.error('No se pudieron leer los logros', error))
        .finally(() => setCargado(true));
      return;
    }
    return onSnapshot(
      doc(nube, 'usuarios', uid, 'privado', 'logros'),
      (foto) => {
        if (foto.exists()) setGuardado({ ...progresoInicial(), ...(foto.data() as Partial<Progreso>) });
        setExiste(foto.exists());
        setCargado(true);
      },
      (error) => console.error('No se pudieron leer los logros', error),
    );
  }, [uid]);

  // Ponerlo al día cada vez que cambia el tablero.
  useEffect(() => {
    if (!listo || !cargado) return;
    const antes = guardado ?? progresoInicial();
    const { progreso, avisos: nuevos } = actualizar(antes, tablero, conGithub, Date.now(), !existe);
    const texto = JSON.stringify(progreso);
    if (texto === JSON.stringify(antes) && existe) return;
    if (texto === enCurso.current) return; // ya se está guardando
    enCurso.current = texto;
    setGuardado(progreso);
    setExiste(true);
    if (nuevos.length) setAvisos((a) => [...a, ...nuevos]);
    if (uid) setDoc(doc(nube, 'usuarios', uid, 'privado', 'logros'), progreso).catch((error) => console.error('No se pudieron guardar los logros', error));
    else AsyncStorage.setItem(CLAVE, texto).catch((error) => console.error('No se pudieron guardar los logros', error));
  }, [tablero.postits, tablero.carpetas, tablero.apuntes, conGithub, listo, cargado, guardado, existe, uid]);

  return {
    progreso: guardado ?? progresoInicial(),
    avisos,
    descartar: () => setAvisos((a) => a.slice(1)),
  };
}
