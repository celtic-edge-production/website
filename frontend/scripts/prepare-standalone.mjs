/**
 * Complète le build `output: "standalone"` : Next.js n'y copie ni `public/` ni `.next/static`.
 * Exécuté automatiquement après `next build` (script `postbuild`). Cross-platform (Windows/Linux).
 */
import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const target = path.join(root, ".next", "standalone", path.basename(root));

if (!existsSync(target)) {
  console.error(`[standalone] Dossier introuvable : ${target}`);
  process.exit(1);
}

cpSync(path.join(root, ".next", "static"), path.join(target, ".next", "static"), {
  recursive: true,
});
cpSync(path.join(root, "public"), path.join(target, "public"), { recursive: true });

console.log(`[standalone] Assets copiés → ${path.relative(root, target)}`);
