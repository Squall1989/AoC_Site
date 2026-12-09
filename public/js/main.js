const legalContent = {
  terms: {
    eyebrow: "Правила участия",
    title: "Условия использования",
    paragraphs: [
      "Авторизуясь через Twitch, вы подтверждаете, что достигли возраста, необходимого для участия в Steam Playtest в вашей стране, и соглашаетесь соблюдать правила сообщества.",
      "Ключ предоставляется бесплатно, предназначен только для личного использования и не может быть продан или передан третьим лицам. Количество ключей ограничено, поэтому авторизация не гарантирует их получение.",
      "Доступ к тестированию может быть изменён или отозван в любое время. Пожалуйста, не публикуйте материалы закрытого тестирования без разрешения команды проекта."
    ]
  },
  privacy: {
    eyebrow: "Ваши данные",
    title: "Политика конфиденциальности",
    paragraphs: [
      "Для проверки права на участие мы получаем от Twitch только базовые данные профиля: идентификатор аккаунта, отображаемое имя и адрес электронной почты, если вы дали Twitch разрешение передать его.",
      "Данные используются исключительно для выдачи ключа, предотвращения повторных запросов и связи по вопросам тестирования. Мы не продаём и не передаём их рекламным партнёрам.",
      "Вы можете отозвать доступ в настройках подключений Twitch. Запрос на удаление сохранённых данных можно отправить команде проекта через официальный канал поддержки."
    ]
  }
};

function openLegal(section) {
  const data = legalContent[section];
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
    status.innerText = 'Ключ скопирован в буфер обмена!';
    setTimeout(() => { status.innerText = ''; }, 3000);
  });
}

// Инициализация событий после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-terms')?.addEventListener('click', () => openLegal('terms'));
  document.getElementById('btn-privacy')?.addEventListener('click', () => openLegal('privacy'));
  document.getElementById('btn-close-legal')?.addEventListener('click', closeLegal);
  document.getElementById('btn-copy-key')?.addEventListener('click', copySteamKey);

  // Автооткрытие шторки по прямой ссылке (для модераторов Steam/Twitch)
  const params = new URLSearchParams(window.location.search);
  const legalParam = params.get('legal');
  if (legalParam === 'terms' || legalParam === 'privacy') {
    openLegal(legalParam);
  }
});
