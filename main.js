const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
let db;

let logFile;
function log(msg) {
  try {
    if (!logFile) {
        const userData = app.getPath('userData');
        if (!fs.existsSync(userData)) fs.mkdirSync(userData, {recursive: true});
        logFile = path.join(userData, 'startup.log');
    }
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `[${timestamp}] ${msg}\n`);
  } catch (e) {
    console.error('Logging failed', e);
  }
}

log('App starting...');

// Fix for Windows "not connected" and white screen issues
app.disableHardwareAcceleration();

process.on('uncaughtException', (err) => {
  log('Uncaught Exception: ' + err.stack);
  dialog.showErrorBox('Startup Error', err.stack || err.message);
});

function createWindow() {
  try {
    const mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: false // Disable sandbox to ensure native modules like sqlite3 work correctly
      },
      // Logo_ctm_VF.svg may not work on Windows, and could throw if not handled well
      icon: (process.platform === 'win32' || process.platform === 'linux') ? undefined : path.join(__dirname, 'Logo_ctm_VF.svg')
    });
    Menu.setApplicationMenu(null);
    mainWindow.loadFile('index.html').catch(e => {
        dialog.showErrorBox('UI Load Error', e.message);
    });
  } catch (err) {
    dialog.showErrorBox('Window Creation Error', err.stack || err.message);
  }
}

app.whenReady().then(() => {
  log('App ready, initializing database...');
  try {
    db = require('./database');
    log('Database module required.');
    createWindow();
    log('Window created.');
  } catch (err) {
    log('Database Load Error: ' + err.stack);
    dialog.showErrorBox('Database Load Error', err.stack || err.message);
  }
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Auth
ipcMain.handle('login', async (event, creds) => await db.authenticateUser(creds.username, creds.password));

// Users
ipcMain.handle('get-users', async () => await db.getUsers());
ipcMain.handle('add-user', async (event, userData) => await db.addUser(userData));
ipcMain.handle('delete-user', async (event, id) => await db.deleteUser(id));

// Data & Reporting
ipcMain.handle('get-inventory-summary', async () => await db.getInventorySummary());
ipcMain.handle('get-recent-trips', async () => await db.getRecentTrips());
ipcMain.handle('get-recent-receipts', async () => await db.getRecentReceipts());
ipcMain.handle('add-trip', async (event, tripData) => await db.addTrip(tripData));
ipcMain.handle('add-receipt', async (event, receiptData) => await db.addReceipt(receiptData));

// Deletions
ipcMain.handle('delete-trip', async (event, id) => await db.deleteTrip(id));
ipcMain.handle('delete-receipt', async (event, id) => await db.deleteReceipt(id));

// Reports
ipcMain.handle('get-report-data', async (event, month) => await db.getReportData(month));
