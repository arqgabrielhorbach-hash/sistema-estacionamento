const { contextBridge, ipcRenderer } = require('electron');

// Expor APIs seguras para o renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Obter lista de impressoras disponíveis
  getPrinters: () => ipcRenderer.invoke('get-printers'),
  
  // Imprimir recibo
  printReceipt: (htmlContent, printerName) => ipcRenderer.invoke('print-receipt', htmlContent, printerName),
  
  // Imprimir relatório
  printReport: (htmlContent, printerName) => ipcRenderer.invoke('print-report', htmlContent, printerName),
  
  // Salvar configurações de impressão
  savePrintSettings: (settings) => ipcRenderer.invoke('save-print-settings', settings),
  
  // Carregar configurações de impressão
  loadPrintSettings: () => ipcRenderer.invoke('load-print-settings'),
});
