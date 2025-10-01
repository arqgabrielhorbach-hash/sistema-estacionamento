import { app, BrowserWindow, Menu, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  // Criar a janela do navegador
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true,
      // Permitir abertura de novas janelas
      nativeWindowOpen: true,
      // Adicionar preload script para IPC
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets/icon.png'), // Opcional: ícone da aplicação
    show: false // Não mostrar até estar pronto
  });

  // Manipular criação de novas janelas (para impressão)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Permitir abertura de janelas em branco para impressão
    if (url === 'about:blank' || url === '') {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 800,
          height: 600,
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: false // Desabilitar segurança web para janela de impressão
          }
        }
      };
    }
    // Bloquear outras URLs externas
    return { action: 'deny' };
  });

  // Carregar a aplicação
  if (isDev) {
    // Em desenvolvimento, carrega do servidor de desenvolvimento
    mainWindow.loadURL('http://localhost:5173');
    // Abrir DevTools em desenvolvimento
    mainWindow.webContents.openDevTools();
  } else {
    // Em produção, carrega os arquivos estáticos
    const indexPath = path.join(__dirname, 'dist/index.html');
    mainWindow.loadFile(indexPath);
    // DevTools para debug
    mainWindow.webContents.openDevTools();
  }

  // Mostrar a janela quando estiver pronta
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Remover a barra de menu padrão (opcional)
  Menu.setApplicationMenu(null);
}

// Caminho para arquivo de configurações
const settingsPath = path.join(app.getPath('userData'), 'print-settings.json');

// Handler para obter lista de impressoras
ipcMain.handle('get-printers', async () => {
  try {
    const mainWindow = BrowserWindow.getAllWindows()[0];
    if (mainWindow) {
      const printers = await mainWindow.webContents.getPrintersAsync();
      return printers;
    }
    return [];
  } catch (error) {
    console.error('Erro ao obter impressoras:', error);
    return [];
  }
});

// Handler para imprimir recibo
ipcMain.handle('print-receipt', async (event, htmlContent, printerName) => {
  console.log('=== HANDLER print-receipt CHAMADO ===');
  console.log('Impressora:', printerName);
  console.log('HTML length:', htmlContent.length);
  
  try {
    // Criar janela invisível para impressão
    console.log('Criando janela de impressão...');
    const printWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      }
    });

    console.log('Carregando HTML...');
    // Carregar HTML
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);

    console.log('HTML carregado. Aguardando renderização...');
    // Aguardar renderização
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log('Iniciando impressão...');
    
    // Usar Promise para capturar resultado da impressão
    return new Promise((resolve, reject) => {
      // Configurações de impressão para recibo (papel pequeno)
      const printOptions = {
        silent: true, // Tentar impressão silenciosa
        printBackground: true,
        deviceName: printerName || '', // Usar impressora especificada
        margins: {
          marginType: 'none'
        },
        pageSize: {
          width: 80000, // 80mm em microns
          height: 200000 // Altura automática
        }
      };

      console.log('Opções de impressão:', printOptions);

      // Imprimir com callback
      printWindow.webContents.print(printOptions, (success, failureReason) => {
        console.log('Callback de impressão executado');
        console.log('Success:', success);
        console.log('FailureReason:', failureReason);
        
        // Fechar janela
        printWindow.close();
        
        if (success) {
          console.log('✅ Impressão concluída com sucesso!');
          resolve({ success: true });
        } else {
          console.error('❌ Falha na impressão:', failureReason);
          resolve({ success: false, error: failureReason || 'Impressão cancelada ou falhou' });
        }
      });
    });
    
  } catch (error) {
    console.error('❌ ERRO no handler print-receipt:', error);
    return { success: false, error: error.message };
  }
});

// Handler para imprimir relatório
ipcMain.handle('print-report', async (event, htmlContent, printerName) => {
  console.log('=== HANDLER print-report CHAMADO ===');
  console.log('Impressora:', printerName);
  console.log('HTML length:', htmlContent.length);
  
  try {
    // Criar janela invisível para impressão
    console.log('Criando janela de impressão...');
    const printWindow = new BrowserWindow({
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true
      }
    });

    console.log('Carregando HTML...');
    // Carregar HTML
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);

    console.log('HTML carregado. Aguardando renderização...');
    // Aguardar renderização
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log('Iniciando impressão...');
    
    // Usar Promise para capturar resultado da impressão
    return new Promise((resolve, reject) => {
      // Configurações de impressão para relatório (A4)
      const printOptions = {
        silent: true, // Tentar impressão silenciosa
        printBackground: true,
        deviceName: printerName || '', // Usar impressora especificada
        margins: {
          marginType: 'default'
        },
        pageSize: 'A4',
        landscape: false
      };

      console.log('Opções de impressão:', printOptions);

      // Imprimir com callback
      printWindow.webContents.print(printOptions, (success, failureReason) => {
        console.log('Callback de impressão executado');
        console.log('Success:', success);
        console.log('FailureReason:', failureReason);
        
        // Fechar janela
        printWindow.close();
        
        if (success) {
          console.log('✅ Impressão concluída com sucesso!');
          resolve({ success: true });
        } else {
          console.error('❌ Falha na impressão:', failureReason);
          resolve({ success: false, error: failureReason || 'Impressão cancelada ou falhou' });
        }
      });
    });
    
  } catch (error) {
    console.error('❌ ERRO no handler print-report:', error);
    return { success: false, error: error.message };
  }
});

// Handler para salvar configurações
ipcMain.handle('save-print-settings', async (event, settings) => {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar configurações:', error);
    return { success: false, error: error.message };
  }
});

// Handler para carregar configurações
ipcMain.handle('load-print-settings', async () => {
  try {
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, 'utf8');
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error('Erro ao carregar configurações:', error);
    return null;
  }
});

// Este método será chamado quando o Electron terminar de inicializar
app.whenReady().then(createWindow);

// Sair quando todas as janelas forem fechadas, exceto no macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // No macOS, é comum recriar uma janela quando o ícone do dock é clicado
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
