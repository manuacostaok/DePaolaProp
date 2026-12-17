/* eslint-disable @typescript-eslint/no-require-imports -- precarga de Node, tiene que ser CommonJS */
// Windows pide modo desarrollador para crear enlaces simbólicos, y la compilación
// para Cloudflare los necesita. Las "junctions" de carpeta no piden permisos.
const fs = require("node:fs");
const { syncBuiltinESMExports } = require("node:module");

if (process.platform === "win32") {
  const original = fs.symlinkSync;
  fs.symlinkSync = (target, path, type) => {
    let isDirectory = false;
    try {
      isDirectory = fs.statSync(target).isDirectory();
    } catch {}
    return original(target, path, isDirectory ? "junction" : type);
  };
  syncBuiltinESMExports();
}
