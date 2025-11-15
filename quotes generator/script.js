// projects/quotes-app/script.js
document.addEventListener('DOMContentLoaded', () => {
  console.log('Quotes app initializing (fallback-only mode)...');

  // Elements
  const quoteTextEl = document.getElementById('quote-text');
  const quoteAuthorEl = document.getElementById('quote-author');
  const newBtn = document.getElementById('new-quote');
  const copyBtn = document.getElementById('copy-quote');
  const saveBtn = document.getElementById('save-quote');
  const viewSavedBtn = document.getElementById('view-saved');

  const drawer = document.getElementById('saved-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer');
  const savedListEl = document.getElementById('saved-list');
  const clearAllBtn = document.getElementById('clear-all-saved');

  const STORAGE_KEY = 'quotes-saved-v1';

  // Local fallback quotes
  const FALLBACK_QUOTES = [
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
    { text: "You must be the change you wish to see in the world.", author: "Mahatma Gandhi" },
    { text: "The unexamined life is not worth living.", author: "Socrates" }
  ];

  // State
  let currentQuote = { text: 'Loading quote…', author: '' };
  let savedQuotes = [];

  // Helpers
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);

  // Storage helpers
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Failed to parse saved quotes:', e);
      return [];
    }
  }
  function saveSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedQuotes));
    } catch (e) {
      console.error('Could not persist saved quotes', e);
    }
  }

  // Render current quote
  function renderCurrent() {
    if (quoteTextEl) quoteTextEl.textContent = currentQuote.text || '—';
    if (quoteAuthorEl) quoteAuthorEl.textContent = currentQuote.author ? `— ${currentQuote.author}` : '—';
  }

  // Fallback-only fetch (no external network call)
  async function fetchRandomQuote() {
    currentQuote = { text: 'Loading quote…', author: '' };
    renderCurrent();

    // Fallback: pick random from local array (no network)
    const pick = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
    currentQuote = { text: pick.text, author: pick.author || '' };
    renderCurrent();
  }

  // Copy to clipboard
  async function copyCurrentToClipboard(buttonEl) {
    const payload = `${currentQuote.text}${currentQuote.author ? ' — ' + currentQuote.author : ''}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(payload);
      } else {
        const ta = document.createElement('textarea');
        ta.value = payload;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      if (buttonEl) {
        const prev = buttonEl.textContent;
        buttonEl.textContent = 'Copied!';
        setTimeout(() => { if (buttonEl) buttonEl.textContent = prev || 'Copy'; }, 900);
      }
    } catch (e) {
      alert('Copy failed. Select & copy manually.');
    }
  }

  // Save current quote
  function saveCurrent() {
    if (!currentQuote || !currentQuote.text) return;
    const key = `${currentQuote.text}||${currentQuote.author}`;
    if (savedQuotes.some(s => s.key === key)) {
      if (saveBtn) {
        const prev = saveBtn.textContent;
        saveBtn.textContent = 'Saved';
        setTimeout(() => { if (saveBtn) saveBtn.textContent = prev || 'Save'; }, 900);
      }
      return;
    }
    const item = { id: uid(), key, text: currentQuote.text, author: currentQuote.author, createdAt: Date.now() };
    savedQuotes.unshift(item);
    saveSaved();
    renderSavedList();
    if (saveBtn) {
      const prev = saveBtn.textContent;
      saveBtn.textContent = 'Saved';
      setTimeout(() => { if (saveBtn) saveBtn.textContent = prev || 'Save'; }, 900);
    }
  }

  // Render saved list into drawer
  function renderSavedList() {
    if (!savedListEl) return;
    savedListEl.innerHTML = '';
    if (!savedQuotes.length) {
      savedListEl.innerHTML = '<p style="color:#64748b;padding:.6rem">No saved quotes yet.</p>';
      return;
    }
    savedQuotes.forEach(item => {
      const div = document.createElement('div');
      div.className = 'saved-item';
      div.setAttribute('role','listitem');

      const meta = document.createElement('div');
      meta.className = 'meta';
      const t = document.createElement('div'); t.className = 'text'; t.textContent = item.text;
      const a = document.createElement('div'); a.className = 'author'; a.textContent = item.author ? `— ${item.author}` : '';
      meta.appendChild(t); meta.appendChild(a);

      const actions = document.createElement('div'); actions.className = 'saved-actions';

      const copyBtnInner = document.createElement('button');
      copyBtnInner.type = 'button';
      copyBtnInner.textContent = 'Copy';
      copyBtnInner.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(`${item.text}${item.author ? ' — ' + item.author : ''}`);
          copyBtnInner.textContent = 'Copied';
          setTimeout(()=> copyBtnInner.textContent = 'Copy', 800);
        } catch {
          alert('Copy failed');
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        savedQuotes = savedQuotes.filter(s => s.id !== item.id);
        saveSaved();
        renderSavedList();
      });

      actions.appendChild(copyBtnInner);
      actions.appendChild(delBtn);

      div.appendChild(meta);
      div.appendChild(actions);
      savedListEl.appendChild(div);
    });
  }

  // Drawer open/close
  // Robust openDrawer() — paste this to replace the old function
function openDrawer() {
  try {
    const d = document.getElementById('saved-drawer');
    const savedList = document.getElementById('saved-list');
    if (!d) {
      console.warn('openDrawer: saved-drawer not found');
      return;
    }
    // ensure CSS makes it visible (defensive)
    d.classList.add('open');
    d.setAttribute('aria-hidden','false');
    d.style.transform = 'translateX(0%)';
    d.style.transition = 'transform 200ms ease';
    d.style.zIndex = '99999';
    d.style.display = 'flex';

    // render list using the app's savedQuotes if available, otherwise use localStorage
    try {
      if (typeof renderSavedList === 'function') {
        renderSavedList();
        return;
      }
    } catch(e) { console.warn('renderSavedList call failed', e); }

    // fallback render directly from storage
    if (savedList) {
      const raw = localStorage.getItem('quotes-saved-v1') || '[]';
      let arr = [];
      try { arr = JSON.parse(raw); } catch(e){ arr = []; }
      savedList.innerHTML = '';
      if (!arr.length) {
        savedList.innerHTML = '<p style="color:#64748b;padding:.6rem">No saved quotes yet.</p>';
      } else {
        arr.forEach(item => {
          const div = document.createElement('div');
          div.className = 'saved-item';
          const meta = document.createElement('div'); meta.className='meta';
          const t = document.createElement('div'); t.className='text'; t.textContent = item.text;
          const a = document.createElement('div'); a.className='author'; a.textContent = item.author ? `— ${item.author}` : '';
          meta.appendChild(t); meta.appendChild(a);
          const actions = document.createElement('div'); actions.className='saved-actions';
          const copyBtn = document.createElement('button'); copyBtn.textContent='Copy';
          copyBtn.addEventListener('click', async ()=>{ try{ await navigator.clipboard.writeText(`${item.text}${item.author ? ' — ' + item.author : ''}`); copyBtn.textContent='Copied'; setTimeout(()=>copyBtn.textContent='Copy',800); }catch{ alert('Copy failed'); }});
          const delBtn = document.createElement('button'); delBtn.textContent='Delete';
          delBtn.addEventListener('click', ()=> {
            const remaining = arr.filter(s => s.id !== item.id);
            localStorage.setItem('quotes-saved-v1', JSON.stringify(remaining));
            openDrawer();
          });
          actions.appendChild(copyBtn); actions.appendChild(delBtn);
          div.appendChild(meta); div.appendChild(actions);
          savedList.appendChild(div);
        });
      }
    }
  } catch (err) {
    console.error('openDrawer (robust) error', err);
  }
}

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden','true');
  }

  function clearAllSaved() {
    if (!savedQuotes.length) return;
    if (!confirm('Clear all saved quotes?')) return;
    savedQuotes = [];
    saveSaved();
    renderSavedList();
  }

  // Expose helpers to window so defensive handlers can call them
  window.renderSavedList = renderSavedList;
  window.openDrawer = openDrawer;

  // Initialize saved list and UI
  savedQuotes = loadSaved();
  renderSavedList();
  fetchRandomQuote();

  // Attach safe event listeners
  try { if (newBtn) newBtn.addEventListener('click', fetchRandomQuote); } catch(e){}
  try { if (copyBtn) copyBtn.addEventListener('click', () => copyCurrentToClipboard(copyBtn)); } catch(e){}
  try { if (saveBtn) saveBtn.addEventListener('click', saveCurrent); } catch(e){}

  // Defensive Saved-button attachment
  (function attachSavedButton() {
    try {
      const viewBtn = viewSavedBtn || document.getElementById('view-saved');
      const d = drawer || document.getElementById('saved-drawer');
      if (!viewBtn || !d) {
        console.warn('Saved button or drawer not found for defensive attach.');
        return;
      }
      if (viewBtn.__attachedOpenHandler) viewBtn.removeEventListener('click', viewBtn.__attachedOpenHandler);

      viewBtn.__attachedOpenHandler = function () {
        try { if (typeof openDrawer === 'function') { openDrawer(); return; } } catch (e) {}
        // fallback open
        d.classList.add('open');
        d.setAttribute('aria-hidden','false');
        try { renderSavedList(); } catch (err) {}
      };

      viewBtn.addEventListener('click', viewBtn.__attachedOpenHandler);
      viewBtn.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); viewBtn.__attachedOpenHandler(); } });

      console.log('Saved-button handler attached (defensive).');
    } catch (err) {
      console.error('attachSavedButton error', err);
    }
  })();

  // Wire close and clear
  try { if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer); } catch(e){}
  try { if (clearAllBtn) clearAllBtn.addEventListener('click', clearAllSaved); } catch(e){}

  // Close drawer with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) closeDrawer();
  });

  // Click outside to close drawer
  document.addEventListener('click', (e) => {
    if (!drawer || !drawer.classList.contains('open')) return;
    const path = e.composedPath ? e.composedPath() : (e.path || []);
    if (path && path.indexOf(drawer) === -1) closeDrawer();
  });

  // Prevent quick double-clicks
  [newBtn, copyBtn, saveBtn, viewSavedBtn].forEach(b => { if (!b) return; b.addEventListener('dblclick', ev => ev.preventDefault()); });

  console.log('Quotes app initialized.');
  // Permanent close (×) button handler
(function attachCloseDrawerPermanent() {
  const btn = document.getElementById('close-drawer');
  const drawer = document.getElementById('saved-drawer');
  if (!btn || !drawer) {
    console.warn('close-drawer button not found');
    return;
  }
  if (btn.__closeHandler) btn.removeEventListener('click', btn.__closeHandler);

  btn.__closeHandler = function () {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.style.transform = 'translateX(110%)';
  };

  btn.addEventListener('click', btn.__closeHandler);
})();
});
