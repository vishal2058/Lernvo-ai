// Copies the Python runtime used by the Hackers Lobby game into public/, where its worker loads it.
import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const from = new URL("../node_modules/pyodide/", import.meta.url);
const { version } = JSON.parse(readFileSync(new URL("package.json", from), "utf8"));
const wanted = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).dependencies.pyodide;
if (wanted !== version) throw new Error(`Pin pyodide to ${version} in package.json (found ${wanted}).`);
const to = new URL("../public/python/", import.meta.url);
rmSync(to, { recursive: true, force: true });
mkdirSync(new URL(`${version}/`, to), { recursive: true });
for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  cpSync(new URL(f, from), new URL(`${version}/${f}`, to));
}
console.log(`Python runtime ${version} copied to public/python`);
