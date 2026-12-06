import type { Request, Response } from 'express';
import type { ChannelInfo } from '../models/Channel.model.js';
import { loadFreeboxChannels, type FreeboxStream } from '../services/freebox.service.js';
import { getCachedEPG } from '../services/epg.service.js';
import { MEDIAMTX_HLS_PORT } from '../services/mediamtx.service.js';

// URL publique du serveur HLS MediaMTX. Par défaut : même hôte que la requête, port 8888,
// pour que les liens fonctionnent depuis n'importe quel appareil du réseau local.
const getHlsBaseUrl = (req: Request) =>
	process.env.MEDIAMTX_PUBLIC_URL?.replace(/\/$/, '') || `${req.protocol}://${req.hostname}:${MEDIAMTX_HLS_PORT}`;

// "rtsp://...stream?namespace=1&service=201&flavour=hd" -> "201"
const getServiceId = (rtspUrl: string): string | null => new URL(rtspUrl).searchParams.get('service');

// Les numéros 1 à 27 correspondent à la TNT, le reste au bouquet Freebox TV
const TNT_MAX_NUMBER = 27;

// Flux préféré : "auto" (qualité adaptée par la Freebox), sinon HD, SD, puis bas débit
const QUALITY_ORDER = ['auto', 'hd', 'sd', 'ld'];
const pickStream = (streams: FreeboxStream[]): FreeboxStream | undefined =>
	[...streams].sort((a, b) => rank(a.quality) - rank(b.quality))[0];
const rank = (quality: string) => {
	const i = QUALITY_ORDER.indexOf(quality);
	return i === -1 ? QUALITY_ORDER.length : i;
};

export const getChannels = async (req: Request, res: Response) => {
	try {
		const freeboxChannels = await loadFreeboxChannels();
		const hlsBaseUrl = getHlsBaseUrl(req);

		const channels: ChannelInfo[] = [];
		for (const ch of freeboxChannels) {
			const stream = pickStream(ch.streams);
			if (!stream) continue; // Chaîne sans flux diffusable : rien à lire

			// Chemins MediaMTX : tv/<service> (720p) et tv/<service>/hd (si la chaîne a un flux HD)
			const serviceId = getServiceId(stream.rtsp);
			const hasHd = ch.streams.some(s => s.quality === 'hd');
			const hlsStreams = serviceId
				? {
						hls: `${hlsBaseUrl}/tv/${serviceId}/index.m3u8`,
						...(hasHd ? { hlsHd: `${hlsBaseUrl}/tv/${serviceId}/hd/index.m3u8` } : {}),
					}
				: {};

			const { currentProgram, nextProgram } = getCachedEPG(ch.uuid);
			channels.push({
				id: ch.uuid,
				number: ch.number,
				subNumber: ch.subNumber,
				name: ch.name,
				logoUrl: ch.logoUrl,
				group: ch.number <= TNT_MAX_NUMBER ? 'TNT' : 'Freebox TV',
				currentProgram,
				nextProgram,
				streams: { ...hlsStreams, rtsp: stream.rtsp },
			});
		}

		res.json({ success: true, count: channels.length, channels });
	} catch (error: any) {
		console.error('Erreur lors de la récupération des chaînes :', error.message);
		res.status(500).json({
			success: false,
			error: 'Impossible de récupérer les chaînes Freebox. Vérifiez que vous êtes connecté au réseau local de la Freebox.',
		});
	}
};
