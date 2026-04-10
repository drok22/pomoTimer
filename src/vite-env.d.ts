/// <reference types="vite/client" />

declare global {
  interface Window {
    pomotimer: {
      platform: NodeJS.Platform;
    };
  }
}

export {};