import { copyFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { PUBLIC_FILE_PATHS } from "./public-files.js";

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, "dist");

await rm(output, { recursive: true, force: true });
for (const relativePath of PUBLIC_FILE_PATHS) {
  const destination = join(output, relativePath);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, relativePath), destination);
}

console.log(
  `Prepared ${PUBLIC_FILE_PATHS.length} static files for Vercel.`,
);
