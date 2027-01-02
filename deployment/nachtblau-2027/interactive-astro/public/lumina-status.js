(() => {
  'use strict';
  const servers = [
    { type: 'java', title: 'Java Edition', host: 'drake-intra.tun.ply.gg', port: 58820 },
    { type: 'bedrock', title: 'Bedrock / Geyser', host: 'drake-shrank.tun.ply.gg', port: 63573 }
  ];
  function mount() {
    const target = document.querySelector('#lumina-live') || document.querySelector('main');
    if (!target) return;
    const panel = document.createElement('section');
    panel.className = 'lumina-live-panel';
    panel.setAttribute('aria-label', 'Lumina Serverstatus');
    panel.innerHTML = '<div class="lumina-live-heading"><div><small>NACHTBLAU · LUMINA</small><h2>Serverstatus</h2></div><button type="button" class="lumina-refresh">Aktualisieren</button></div><p>Öffentliche Playit-Adressen aus der letzten Projektkonfiguration. Java und Bedrock werden getrennt abgefragt.</p><div class="lumina-live-grid"></div><p class="lumina-live-time" aria-live="polite">Status wird abgefragt.</p><p>Falls der Beitritt scheitert, in Minecraft Host und Port wie angezeigt eintragen. Die frühere App-Adresse 85.190.98.90 ist hier nicht als Playit-Tunnel konfiguriert.</p>';
    const style = document.createElement('style');
    style.textContent = '.lumina-live-panel{box-sizing:border-box;margin:18px auto;padding:20px;border:1px solid #31546c;border-radius:20px;background:#102334;color:#edf7fc;font:15px/1.5 system-ui,sans-serif}.lumina-live-panel h2,.lumina-live-panel h3{margin:0;color:#edf7fc}.lumina-live-panel small{color:#82d8ea;letter-spacing:.1em}.lumina-live-heading,.lumina-live-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.lumina-live-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px}.lumina-live-card{border:1px solid #31546c;background:#0b1927;padding:15px;border-radius:14px}.lumina-live-panel button{cursor:pointer;border:1px solid #41647a;border-radius:10px;padding:8px 12px;color:#c6efff;background:#153248;font:600 13px system-ui}.lumina-live-panel button:disabled{opacity:.6;cursor:wait}.lumina-live-panel code{display:block;overflow-wrap:anywhere;color:#bcecff;margin:8px 0}.lumina-live-panel p{color:#adc2d0;font-size:13px}.lumina-live-indicator{font-weight:700;color:#ffd078}.lumina-live-indicator[data-state=online]{color:#82d6a5}.lumina-live-indicator[data-state=offline]{color:#ff9b97}';
    document.head.append(style);
    if (target.id === 'lumina-live') target.replaceChildren(panel); else target.prepend(panel);
    const grid = panel.querySelector('.lumina-live-grid');
    const cards = servers.map(server => {
      const card = document.createElement('article');
      card.className = 'lumina-live-card';
      card.innerHTML = '<h3></h3><p class="lumina-live-indicator" data-state="unknown">Abfrage offen</p><code></code><div class="lumina-live-actions"></div>';
      card.querySelector('h3').textContent = server.title;
      card.querySelector('code').textContent = server.host + ':' + server.port;
      const actions = card.querySelector('.lumina-live-actions');
      for (const [label, value] of (server.type === 'java' ? [['Adresse kopieren',server.host+':'+server.port]] : [['Host kopieren',server.host],['Port kopieren',String(server.port)]])) {
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = label;
        button.onclick = async () => {
          try { await navigator.clipboard.writeText(value); button.textContent = 'Kopiert'; }
          catch { window.prompt('Zum Kopieren markieren', value); }
          setTimeout(() => { button.textContent = label; }, 1800);
        };
        actions.append(button);
      }
      grid.append(card);
      return card.querySelector('.lumina-live-indicator');
    });
    const refresh = panel.querySelector('.lumina-refresh');
    const clock = panel.querySelector('.lumina-live-time');
    let busy = false;
    async function update() {
      if (busy) return;
      busy = true; refresh.disabled = true;
      cards.forEach(el => {el.dataset.state='unknown'; el.textContent='Wird geprüft …';});
      await Promise.all(servers.map(async (server,i) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
          const endpoint = encodeURIComponent(server.host + ':' + server.port);
          const response = await fetch('https://api.mcstatus.io/v2/status/' + server.type + '/' + endpoint, {signal:controller.signal});
          if (!response.ok) throw Error('Statusdienst nicht erreichbar');
          const data = await response.json();
          if (typeof data.online !== 'boolean') throw Error('Ungültiger Status');
          cards[i].dataset.state = data.online ? 'online' : 'offline';
          cards[i].textContent = data.online ? 'Online' + (Number.isFinite(data.players?.online) && Number.isFinite(data.players?.max) ? ' · ' + data.players.online + ' / ' + data.players.max + ' Spieler' : '') : 'Extern nicht erreichbar';
          if (Number.isFinite(data.retrieved_at)) cards[i].title = 'Messung: ' + new Date(data.retrieved_at).toLocaleString('de-DE');
        } catch { cards[i].dataset.state='unknown'; cards[i].textContent='Status derzeit unbekannt'; }
        finally { clearTimeout(timer); }
      }));
      clock.textContent = 'Abfrage beendet: ' + new Date().toLocaleString('de-DE') + ' · Statusdienst mcstatus.io kann Ergebnisse zwischenspeichern.';
      busy = false; refresh.disabled = false;
    }
    refresh.onclick = update;
    update();
    setInterval(() => { if (!document.hidden) update(); }, 120000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
