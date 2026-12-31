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
      (() => {
        document.getElementById('btn-new-note').click();
        const date = document.getElementById('note-deadline-input');
        const time = document.getElementById('note-time-input');
        document.getElementById(date.id + '-trigger').click();
        const day = document.querySelector('.picker-day.is-today');
        if (!day) throw Error('Date popup missing');
        day.click();
        if (!date.value || time.disabled) throw Error('Date did not enable time');
        const trigger = document.getElementById(time.id + '-trigger');
        if (trigger.textContent !== '--:--') throw Error('Empty time placeholder missing');
        trigger.click();
        const lists = document.querySelectorAll('.picker-time-list');
        if (lists.length !== 2 || lists[0].children.length !== 24 || lists[1].children.length !== 60) throw Error('Time columns missing');
        lists[0].children[15].click();
        lists[1].children[42].click();
        if (time.value !== '15:42' || trigger.textContent !== '15:42') throw Error('Time selection failed');
        document.querySelector('.picker-footer button:last-child').click();
        document.getElementById('clear-deadline-btn').click();
        if (date.value || time.value || !time.disabled) throw Error('Clear failed');
        return true;
      })()
    `);
    if (!result) throw Error('No result');
    console.log('PICKER_SMOKE_OK');
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    app.quit();
  }
});
