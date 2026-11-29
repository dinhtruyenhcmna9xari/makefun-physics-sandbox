import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

// Entry point for the physics sandbox bounty.
// Copies the game/ folder and the screenshots/ folder (when present) into
// the output directory, then writes the dossier.json the grader checks.
// Follows the starter main.ts shipped in the bounty kit.
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
const shots = join(out, "screenshots");
mkdirSync(shots, { recursive: true });
const srcShots = join(here, "screenshots");
if (existsSync(srcShots)) cpSync(srcShots, shots, { recursive: true });
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exitCode = 1;
  } else throw err;
}
