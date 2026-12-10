let localeData = {};

function openLegal(section) {
  const data = localeData.legal?.[section];
  if (!data) return;

  document.getElementById('legal-eyebrow').innerText = data.eyebrow;
  document.getElementById('legal-title').innerText = data.title;
  
  const container = document.getElementById('legal-paragraphs');
  container.innerHTML = data.paragraphs.map(p => `<p>${p}</p>`).join('');

  document.getElementById('legal-drawer').classList.add('is-open');
  document.getElementById('legal-drawer').setAttribute('aria-hidden', 'false');

  document.getElementById('btn-terms').classList.toggle('active', section === 'terms');
  document.getElementById('btn-privacy').classList.toggle('active', section === 'privacy');
}

function closeLegal() {
  document.getElementById('legal-drawer').classList.remove('is-open');
  document.getElementById('legal-drawer').setAttribute('aria-hidden', 'true');
  document.getElementById('btn-terms').classList.remove('active');
  document.getElementById('btn-privacy').classList.remove('active');
}

function copySteamKey() {
  const keyText = document.getElementById('steam-key-text').innerText;
  navigator.clipboard.writeText(keyText).then(() => {
    const status = document.getElementById('copy-status');
    status.innerText = localeData.copiedFeedback || '';
    setTimeout(() => { status.innerText = ''; }, 3000);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Читаем тексты, переданные сервером из locales/ru.json
  const dataEl = document.getElementById('locale-data');
  if (dataEl) {
    try {
      localeData = JSON.parse(dataEl.textContent);
    } catch (e) {
      console.error('Ошибка парсинга локализации:', e);
    }
  }

  document.getElementById('btn-terms')?.addEventListener('click', () => openLegal('terms'));
  document.getElementById('btn-privacy')?.addEventListener('click', () => openLegal('privacy'));
  document.getElementById('btn-close-legal')?.addEventListener('click', closeLegal);
  document.getElementById('btn-copy-key')?.addEventListener('click', copySteamKey);

  const params = new URLSearchParams(window.location.search);
  const legalParam = params.get('legal');
  if (legalParam === 'terms' || legalParam === 'privacy') {
    openLegal(legalParam);
  }
});
