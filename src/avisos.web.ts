// En la web no hay avisos; ver avisos.ts.
import { Postit } from './datos';

export function useAvisos(_postits: Postit[], _listo: boolean) {
  return { activos: false, bloqueados: false, cambiar: (_si: boolean) => {} };
}
