const { app, BrowserWindow } = require('electron');
const path = require('node:path');
app.whenReady().then(async () => {
  const window = new BrowserWindow({
    show: false,
    webPreferences: { preload: path.join(__dirname, 'navigation-preload.cjs'), contextIsolation: true }
  });
  try {
    await window.loadFile(path.join(__dirname, '../index.html'));
    const result = await window.webContents.executeJavaScript(`
      (async () => {
        const wait = () => new Promise(resolve => setTimeout(resolve, 20));
        for (let i = 0; i < 100 && document.querySelectorAll('.note-card').length !== 1000; i++) await wait();
        const first = document.querySelector('.note-card');
        if (!first) throw Error('Notes did not load');
        const start = performance.now();
        document.getElementById('nav-calendar-btn').click();
        const calendar = document.querySelector('.month-grid');
        if (!calendar) throw Error('Calendar did not render');
        document.getElementById('nav-notes-btn').click();
        if (document.querySelector('.note-card') !== first) throw Error('Notes were not reused');
        document.getElementById('nav-calendar-btn').click();
        if (document.querySelector('.month-grid') !== calendar) throw Error('Calendar was not reused');
        return { notes: 1000, navigationMs: Math.round(performance.now() - start) };
      })()
    `);
    console.log('NAVIGATION_OK', JSON.stringify(result));
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    app.quit();
  }
});
