const form = document.querySelector('#nb-contact-form');
if (form) form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.querySelector('#nb-contact-status');
  const button = form.querySelector('button[type=submit]');
  const fields = new FormData(form);
  button.disabled = true;
  status.textContent = 'Nachricht wird gesendet …';
  try {
    const response = await fetch('/api/contact.php', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(fields.entries()))});
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || 'Versand fehlgeschlagen.');
    form.reset(); status.textContent = 'Deine Nachricht wurde gesendet.';
  } catch (error) { status.textContent = error.message || 'Versand fehlgeschlagen.'; }
  finally { button.disabled = false; }
});
