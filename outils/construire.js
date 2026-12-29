// Fabrique un exécutable unique (Node SEA) pour le système en cours : dist/Passerelle.exe sous Windows.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';
import { inject } from 'postject';
import { PROTO } from '../src/fichiers.js';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')), win = process.platform === 'win32', exe = win ? 'dist/Passerelle.exe' : 'dist/passerelle';
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist');
await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, platform: 'node', target: 'node22', format: 'cjs', outfile: 'dist/app.cjs', logOverride: { 'empty-import-meta': 'silent' },
  external: ['bufferutil', 'utf-8-validate'], define: { __VERSION__: JSON.stringify(pkg.version), __DEPOT__: JSON.stringify(process.env.GITHUB_REPOSITORY ?? '') } });

const protobuf = createRequire(createRequire(import.meta.url).resolve('@grpc/proto-loader'))('protobufjs'), racine = new protobuf.Root();
racine.resolvePath = (_, f) => fs.existsSync(path.join(PROTO, f)) ? path.join(PROTO, f) : f;
racine.loadSync('sc/game/telemetry/v1/api.proto', { keepCase: true });
fs.writeFileSync('dist/proto.json', JSON.stringify(racine.toJSON()));

const assets = { 'proto.json': 'dist/proto.json', 'CHANGELOG.md': 'CHANGELOG.md' };
for (const f of fs.readdirSync('public', { recursive: true, withFileTypes: true })) if (f.isFile()) { const p = path.posix.join(f.parentPath.replaceAll('\\', '/'), f.name); assets[p] = p; }
fs.writeFileSync('dist/sea.json', JSON.stringify({ main: 'dist/app.cjs', output: 'dist/app.blob', disableExperimentalSEAWarning: true, assets }));
execFileSync(process.execPath, ['--experimental-sea-config', 'dist/sea.json'], { stdio: 'inherit' });
fs.copyFileSync(process.execPath, exe); fs.chmodSync(exe, 0o755);
await inject(exe, 'NODE_SEA_BLOB', fs.readFileSync('dist/app.blob'), { sentinelFuse: 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2' });
console.log(exe, Math.round(fs.statSync(exe).size / 1e6), 'Mo');
