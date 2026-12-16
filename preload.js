const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('circleCam', {
  getSettings: () => ipcRenderer.invoke('circlecam:get-settings'),
  saveCamera: (deviceId) => ipcRenderer.send('circlecam:save-camera', deviceId),
  setBounds: (bounds) => ipcRenderer.send('circlecam:set-bounds', bounds),
  minimize: () => ipcRenderer.send('circlecam:minimize'),
  quit: () => ipcRenderer.send('circlecam:quit')
});
