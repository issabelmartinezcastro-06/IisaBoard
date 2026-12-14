import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type Foto = { uri: string; width: number; height: number };
export type Recorte = { originX: number; originY: number; width: number; height: number };

// Devuelve null si se cierra el selector sin elegir nada.
export async function elegirFoto(): Promise<Foto | null> {
  const eleccion = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
  if (eleccion.canceled) return null;
  const { uri, width, height } = eleccion.assets[0];
  return { uri, width, height };
}

// Recorta el cuadrado elegido y lo deja muy reducido, para que quepa en la base de datos.
export async function recortarFoto(uri: string, recorte: Recorte): Promise<string> {
  const imagen = await ImageManipulator.manipulate(uri).crop(recorte).resize({ width: 240 }).renderAsync();
  const reducida = await imagen.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  return `data:image/jpeg;base64,${reducida.base64}`;
}
