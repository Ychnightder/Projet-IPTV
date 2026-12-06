import { useChannels } from '@/state/ChannelsProvider';
import { formatTime } from '@/utils/program';

// Heure affichée dans les en-têtes (web, TV) ; suit le tic de 30 s du provider
export const useClock = () => formatTime(useChannels().now);
