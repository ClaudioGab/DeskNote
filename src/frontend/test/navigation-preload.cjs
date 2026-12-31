const { contextBridge } = require('electron');
const notes = Array.from({ length: 1000 }, (_, i) => ({
  id: String(i), title: 'Note ' + i, content: 'Sample', type: 'TEXT',
  color: '#FFF2AC', deadline: '2026-12-' + String(i % 28 + 1).padStart(2, '0'),
  items: [], createdAt: '2026-12-01T00:00:00', updatedAt: '2026-12-01T00:00:00'
}));
contextBridge.exposeInMainWorld('stickyDeskElectron', {
  apiRequest: async ({ path }) => ({ ok: true, data: path === '/api/notes' ? notes : [] })
});
