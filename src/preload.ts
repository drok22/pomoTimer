import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('pomotimer', {
  platform: process.platform,
});