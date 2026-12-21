import { spawnSync } from 'node:child_process';
import { cpSync } from 'node:fs';
import { dirname, join } from 'node:path';

const contrato = 'posta-mf-contrato';
const shell = 'posta-shell';
const dominios = ['login', 'admision', 'ventas', 'tarifas'];
const proyecto = (dominio) => `posta-${dominio}-mf`;
const salida = (nombre) => join(import.meta.dirname, nombre, 'dist', nombre, 'browser');

function npm(nombre, ...args) {
  // En Windows, Node distribuye la CLI de npm junto a node.exe.
  const windows = process.platform === 'win32';
  const comando = windows ? process.execPath : 'npm';
  if (windows) args.unshift(join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'));
  const resultado = spawnSync(comando, args, {
    cwd: join(import.meta.dirname, nombre),
    stdio: 'inherit',
    windowsHide: true,
  });
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) process.exit(resultado.status ?? 1);
}

function instalar(nombre) {
  npm(nombre, 'ci', '--no-audit', '--no-fund');
}

function compilar(nombre) {
  npm(nombre, 'run', 'build');
}

const aplicaciones = [shell, ...dominios.map(proyecto)];
switch (process.argv[2]) {
  case 'instalar':
    instalar(contrato);
    compilar(contrato);
    aplicaciones.forEach(instalar);
    break;
  case undefined:
    compilar(contrato);
    aplicaciones.forEach(compilar);
    // El Shell entrega el documento y los estilos. Cada MF conserva sus propios chunks.
    for (const dominio of dominios) {
      cpSync(salida(proyecto(dominio)), join(salida(shell), `mf-${dominio}`), { recursive: true });
    }
    break;
  default:
    throw new Error('Uso: node compilar.mjs [instalar]');
}
