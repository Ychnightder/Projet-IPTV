import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// ffmpeg-static est un module CommonJS qui exporte directement le chemin du binaire
// (ses types déclarent à tort un export ES par défaut, d'où le require).
const ffmpegPath: string | null = createRequire(import.meta.url)('ffmpeg-static');

// MediaMTX convertit à la demande les flux RTSP de la Freebox en HLS (voir mediamtx/mediamtx.yml).
const MEDIAMTX_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'mediamtx');
const MEDIAMTX_BIN = join(MEDIAMTX_DIR, process.platform === 'win32' ? 'mediamtx.exe' : 'mediamtx');

// Port HLS défini dans mediamtx.yml (hlsAddress)
export const MEDIAMTX_HLS_PORT = 8888;

let child: ChildProcess | null = null;

export const startMediaMtx = () => {
	if (!existsSync(MEDIAMTX_BIN)) {
		console.warn(`⚠️ [MediaMTX] Binaire introuvable (${MEDIAMTX_BIN}). Lancez « npm run mediamtx:install ». Lecture HLS indisponible.`);
		return;
	}
	if (!ffmpegPath) {
		console.warn('⚠️ [MediaMTX] ffmpeg-static ne fournit pas de binaire pour cette plateforme. Lecture HLS indisponible.');
		return;
	}

	const proc = spawn(MEDIAMTX_BIN, ['mediamtx.yml'], {
		cwd: MEDIAMTX_DIR,
		env: { ...process.env, FFMPEG_PATH: ffmpegPath },
		stdio: ['ignore', 'pipe', 'pipe'],
	});
	child = proc;

	const log = (chunk: Buffer) => {
		for (const line of chunk.toString().split(/\r?\n/)) {
			if (line.trim()) console.log(`[MediaMTX] ${line}`);
		}
	};
	proc.stdout.on('data', log);
	proc.stderr.on('data', log);

	proc.on('exit', code => {
		if (code !== null && code !== 0) console.error(`❌ [MediaMTX] Arrêté (code ${code}). Un port est peut-être déjà utilisé (8554, 8888, 8890).`);
		child = null;
	});

	console.log('🎬 [MediaMTX] Démarré');
};

// Arrête MediaMTX avec le backend (y compris lors des redémarrages de tsx watch)
const stopMediaMtx = () => {
	child?.kill();
	child = null;
};
process.on('exit', stopMediaMtx);
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.on(signal, () => {
		stopMediaMtx();
		process.exit(0);
	});
}
