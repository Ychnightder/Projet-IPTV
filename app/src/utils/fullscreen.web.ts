// Plein écran navigateur sur le conteneur du lecteur (la ref d'une View react-native-web est l'élément DOM)
export const supportsFullscreen = typeof document !== 'undefined' && !!document.fullscreenEnabled;

export const isFullscreen = () => typeof document !== 'undefined' && !!document.fullscreenElement;

export const toggleFullscreen = (node: unknown) => {
  if (isFullscreen()) {
    void document.exitFullscreen();
  } else if (node instanceof HTMLElement) {
    void node.requestFullscreen();
  }
};
