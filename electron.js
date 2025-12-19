const { app, BrowserWindow } = require('electron');
const path = require('path');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

function createWindow() {
  // Create the browser window.
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Gestion des Marchés Publics - Arezki TAIB",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // For simple interaction in this demo structure
      devTools: false // Set to true if you want to debug
    },
    autoHideMenuBar: true // Hide the default menu bar for a cleaner app look
  });

  // Load the index.html of the app.
  // In development, you might want to load 'http://localhost:5173'
  // For the production .exe, we load the built file from dist
  
  const distPath = path.join(__dirname, 'dist', 'index.html');
  
  // Check if we are in dev mode or prod
  // Note: For the executable generation to work, run 'npm run build' (vite build) first
  win.loadFile(distPath).catch(() => {
     console.log("Dist folder not found. Please run 'npm run build' before running electron.");
     // Fallback for dev if needed, though 'electron-builder' expects built files
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});