

export interface Program {
	title: string; // ex: "Les Alpes, à l'état sauvage"
	subtitle?: string; // ex: "Une échappée au sommet..."
	description?: string; // résumé du programme
	category: string; // ex: "Documentaire", "Sport"
	startTime: string; // ex: "20:50" (ou timestamp ISO)
	endTime: string; // ex: "21:45"
	progressPercent: number; // Pour la barre bleue (ex: 45)
	start: number; // timestamp UNIX (secondes) de début : les clients recalculent la progression en continu
	end: number; // timestamp UNIX (secondes) de fin
	imageUrl: string;
}


export interface ChannelInfo {
	id: string; // ex: "ch_7"
	number: number; // ex: 7
	subNumber: number; // variantes régionales (ex: France 3 régions), 0 sinon
	name: string; // ex: "Arte"
	logoUrl: string; // URL vers le logo propre de la chaîne
	group: string; // ex: "TNT"
	currentProgram: Program | null;
	nextProgram?: Program | null;
	streams: {
		webrtc?: string;
		hls?: string; // HLS 720p via MediaMTX (web / mobile)
		hlsHd?: string; // HLS résolution d'origine via MediaMTX (TV)
		rtsp: string; // Flux Freebox d'origine (lecteurs natifs type VLC / ExoPlayer, réseau local)
	};
}

