const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  login: (creds) => ipcRenderer.invoke('login', creds),
  getUsers: () => ipcRenderer.invoke('get-users'),
  addUser: (data) => ipcRenderer.invoke('add-user', data),
  deleteUser: (id) => ipcRenderer.invoke('delete-user', id),
  
  getInventorySummary: () => ipcRenderer.invoke('get-inventory-summary'),
  getRecentTrips: () => ipcRenderer.invoke('get-recent-trips'),
  getRecentReceipts: () => ipcRenderer.invoke('get-recent-receipts'),
  
  addTrip: (data) => ipcRenderer.invoke('add-trip', data),
  addReceipt: (data) => ipcRenderer.invoke('add-receipt', data),
  
  deleteTrip: (id) => ipcRenderer.invoke('delete-trip', id),
  deleteReceipt: (id) => ipcRenderer.invoke('delete-receipt', id),
  
  getReportData: (month) => ipcRenderer.invoke('get-report-data', month)
});
