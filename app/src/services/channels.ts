// Source des chaînes sur iOS / Android / TV : API Freebox en direct (réseau local, sans backend).
// Sur le web, Metro prend channels.web.ts à la place.
export { fetchChannels } from './freebox';

export const UNREACHABLE_HINT = "L'appareil doit être sur le réseau local de la Freebox.";
export const SOURCE_LABEL = 'Freebox · Multiposte RTSP';
