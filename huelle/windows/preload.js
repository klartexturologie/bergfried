const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('bergfriedPC',{verknuepfung:()=>ipcRenderer.invoke('verknuepfung')});
