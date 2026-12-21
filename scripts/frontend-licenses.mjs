import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const pnpm = process.env.npm_execpath ?? (process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm');
const script = /\.[cm]?js$/iu.test(pnpm);
const tree = JSON.parse(execFileSync(script ? process.execPath : pnpm, [...(script ? [pnpm] : []), 'list', '--depth', 'Infinity', '--json'], { encoding: 'utf8', shell: pnpm.endsWith('.cmd') }));
const dependencies = new Map();
const permitted = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD', 'CC0-1.0', 'CC-BY-4.0', 'Unlicense', 'MPL-2.0', 'Python-2.0', 'BlueOak-1.0.0', 'OR', 'AND']);
const supplements = { '@humanfs/types@0.15.0': 'humanfs-apache-2.0.txt', 'natural-compare@1.4.0': 'natural-compare-mit.txt', 'wxt@0.21.5': 'wxt-mit.txt' };
function visit(items) {
  for (const [name, item] of Object.entries(items ?? {})) {
    if (item.path && fs.existsSync(path.join(item.path, 'package.json')) && !dependencies.has(item.path)) {
      const metadata = JSON.parse(fs.readFileSync(path.join(item.path, 'package.json'), 'utf8'));
      const license = typeof metadata.license === 'string' ? metadata.license : metadata.license?.type;
      if (!license || !license.split(/[()\s]+/u).filter(Boolean).every(token => permitted.has(token))) throw new Error(`Review license: ${name} ${license}`);
      const files = fs.readdirSync(item.path).filter(file => /^(license|licence|copying|notice)/iu.test(file) && fs.statSync(path.join(item.path, file)).isFile());
      if (!files.length && metadata.name === 'imurmurhash' && metadata.version === '0.1.4' && fs.readFileSync(path.join(item.path, 'README.md'), 'utf8').includes('Permission is hereby granted')) files.push('README.md');
      const supplemental = /^@esbuild\/[^@]+$/u.test(metadata.name) && metadata.version === '0.28.2' ? 'esbuild-mit.txt' : supplements[`${metadata.name}@${metadata.version}`];
      if (!files.length && supplemental) {
        const text = path.join(root, 'scripts', 'licenses', supplemental);
        if (!fs.readFileSync(text, 'utf8').includes(license === 'Apache-2.0' ? 'TERMS AND CONDITIONS' : 'Permission is hereby granted')) throw new Error(`Incomplete license text: ${metadata.name}`);
        files.push('README.md', 'package.json', text);
      }
      if (!files.length) console.error(`Missing license text: ${metadata.name}@${metadata.version} ${JSON.stringify(metadata.repository)}`);
      dependencies.set(item.path, { name: metadata.name, version: metadata.version, license, source: `https://registry.npmjs.org/${metadata.name}/-/${metadata.name.split('/').pop()}-${metadata.version}.tgz`, files, directory: item.path });
      visit(item.dependencies);
      visit(item.optionalDependencies);
    }
  }
}
for (const project of tree) { visit(project.dependencies); visit(project.devDependencies); }
if ([...dependencies.values()].some(item => !item.files.length)) throw new Error('Resolve every missing upstream license before packaging');
const out = path.join(root, 'dist', 'frontend-licenses');
fs.mkdirSync(out, { recursive: true });
const inventory = [...dependencies.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
for (const item of inventory) {
  const directory = path.join(out, `${item.name.replace('/', '__')}-${item.version}`);
  fs.mkdirSync(directory, { recursive: true });
  for (const file of item.files) fs.copyFileSync(path.isAbsolute(file) ? file : path.join(item.directory, file), path.join(directory, path.basename(file)));
}
fs.writeFileSync(path.join(root, 'dist', 'FRONTEND_DEPENDENCIES.json'), JSON.stringify(inventory.map(({ name, version, license, source }) => ({ name, version, license, source })), null, 2) + '\n');
console.log(`Audited ${inventory.length} installed locked frontend dependencies; license texts exported.`);
