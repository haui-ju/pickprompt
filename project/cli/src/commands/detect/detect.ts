import type { Output } from '../../client/Output';
import { detectProject } from '../../project/detectProject';

export const detect = (root: string, out: Output, json = false) => {
  const found = detectProject(root);
  if (json) return out(JSON.stringify(found));
  out(`Gestor de paquetes: ${found.packageManager}`);
  if (!found.apps.length) return out('No reconocí ninguna app. Ejecuta pickprompt init para ver la línea a añadir.');
  found.apps.forEach(({ dir, name, form, file }) => {
    const where = form === 'manual' || !file ? 'la línea se añade a mano' : file;
    out(`${dir}: ${name}, ${where}`);
  });
};
