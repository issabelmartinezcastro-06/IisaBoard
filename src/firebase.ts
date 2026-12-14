// Arranque de Firebase: la sesión (quién eres) y la base de datos en la nube.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import * as auth from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache } from 'firebase/firestore';
import { Platform } from 'react-native';
import { firebaseConfig } from './firebaseConfig';

const app = initializeApp(firebaseConfig);

// En el móvil hay que decirle a Firebase dónde recordar la sesión. Esta función solo
// existe en la versión de React Native y no aparece en los tipos generales.
const enElMovil = () =>
  auth.initializeAuth(app, { persistence: (auth as any).getReactNativePersistence(AsyncStorage) });

export const sesion = Platform.OS === 'web' ? auth.getAuth(app) : enElMovil();

// En la web se guarda una copia en el navegador para poder usarla sin conexión.
export const nube =
  Platform.OS === 'web' ? initializeFirestore(app, { localCache: persistentLocalCache() }) : getFirestore(app);
