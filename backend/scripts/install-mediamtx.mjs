// Télécharge le binaire MediaMTX adapté à la plateforme dans backend/mediamtx/.
// Usage : npm run mediamtx:install
// Seul le binaire est extrait : la config (mediamtx/mediamtx.yml) est celle du projet.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = 'v1.21.3';

const OS = { win32: 'windows', linux: 'linux', darwin: 'darwin' }[process.platform];
const ARCH = { x64: 'amd64', arm64: 'arm64' }[process.arch];
if (!OS || !ARCH) {
	console.error(`Plateforme non supportée : ${process.platform}/${process.arch}`);
	process.exit(1);
}

const isWindows = process.platform === 'win32';
const binaryName = isWindows ? 'mediamtx.exe' : 'mediamtx';
const archiveName = `mediamtx_${VERSION}_${OS}_${ARCH}.${isWindows ? 'zip' : 'tar.gz'}`;
const url = `https://github.com/bluenviron/mediamtx/releases/download/${VERSION}/${archiveName}`;

const targetDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'mediamtx');
const targetBinary = join(targetDir, binaryName);

if (existsSync(targetBinary) && !process.argv.includes('--force')) {
	console.log(`MediaMTX déjà installé : ${targetBinary} (--force pour réinstaller)`);
	process.exit(0);
}

console.log(`Téléchargement de ${url}...`);
const res = await fetch(url);
if (!res.ok) {
	console.error(`Échec du téléchargement : HTTP ${res.status}`);
	process.exit(1);
}

const tmp = mkdtempSync(join(tmpdir(), 'mediamtx-'));
try {
	const archivePath = join(tmp, archiveName);
	writeFileSync(archivePath, Buffer.from(await res.arrayBuffer()));

	// Le tar de Windows (bsdtar, System32) sait lire les .zip, contrairement au tar GNU de Git Bash
	const tarBin = isWindows ? join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
	try {
		execFileSync(tarBin, ['-xf', archivePath, '-C', targetDir, binaryName], { stdio: 'inherit' });
	} catch {
		console.error('❌ Extraction impossible. Si MediaMTX tourne (backend lancé), arrêtez-le puis relancez la commande.');
		process.exitCode = 1;
	}
	if (!process.exitCode) console.log(`✅ MediaMTX ${VERSION} installé : ${targetBinary}`);
} finally {
	rmSync(tmp, { recursive: true, force: true });
}
