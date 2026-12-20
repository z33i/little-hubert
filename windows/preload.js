'use strict';
// Gives the game the same two things the Mac window gives it: the last save, and a place to send new ones.
const { contextBridge, ipcRenderer } = require('electron');
const save = ipcRenderer.sendSync('load');
// As text, because objects handed over this way are read-only, and the game has to change its save
if (save) contextBridge.exposeInMainWorld('__SAVE__', JSON.stringify(save));
contextBridge.exposeInMainWorld('webkit', { messageHandlers: { save: { postMessage: json => ipcRenderer.sendSync('save', json) } } });
