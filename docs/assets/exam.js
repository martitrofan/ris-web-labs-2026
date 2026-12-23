(function () {
  'use strict';

  var storageKey = 'ris-web-labs-2026-exam-reviewed-v1';
  var reviewed = new Set();
  var persistent = true;
  try {
    reviewed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'));
  } catch (e) {
    persistent = false;
  }

  function mount() {
    var tools = document.getElementById('exam-tools');
    if (!tools || tools.childElementCount) return;
    var page = tools.closest('.markdown-section');
    tools.innerHTML =
      '<div class="exam-fields">' +
        '<select aria-label="Тема"><option value="">Все темы</option></select>' +
        '<input type="search" aria-label="Поиск по вопросам" placeholder="Номер или слово">' +
      '</div>' +
      '<div class="exam-status">' +
        '<label><input type="checkbox"> Только оставшиеся</label>' +
        '<span role="status"></span>' +
        '<button type="button">Сбросить фильтры</button>' +
      '</div>' +
      '<small></small>';

    var topic = tools.querySelector('select');
    var search = tools.querySelector('input[type="search"]');
    var remaining = tools.querySelector('input[type="checkbox"]');
    var status = tools.querySelector('[role="status"]');
    var reset = tools.querySelector('button');
    var hint = tools.querySelector('small');
    var questions = [];
    var groups = [];

    page.querySelectorAll(':scope > h2').forEach(function (heading) {
      var list = heading.nextElementSibling;
      if (!list || list.tagName !== 'OL') return;
      var title = heading.textContent.trim();
      topic.add(new Option(title, title));
      list.classList.add('exam-list');
      groups.push({ heading: heading, list: list });
      Array.from(list.children).forEach(function (item) {
        var number = questions.length + 1;
        item.value = number; // При фильтрации сохраняем номера из PDF.
        var box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = reviewed.has(number);
        box.setAttribute('aria-label', 'Вопрос ' + number + ' повторён');
        box.addEventListener('change', function () {
          if (box.checked) reviewed.add(number);
          else reviewed.delete(number);
          if (persistent) {
            try {
              localStorage.setItem(storageKey, JSON.stringify(Array.from(reviewed)));
            } catch (e) {
              persistent = false;
            }
          }
          refresh();
        });
        item.prepend(box);
        questions.push({ number: number, item: item, topic: title, text: item.textContent.toLowerCase() });
      });
    });

    function refresh() {
      var query = search.value.trim().toLowerCase();
      var byNumber = /^\d+$/.test(query);
      var shown = 0;
      var done = 0;
      questions.forEach(function (q) {
        var checked = reviewed.has(q.number);
        var match = byNumber ? q.number === Number(query) : q.text.includes(query);
        q.item.hidden = !match || (topic.value && topic.value !== q.topic) || (remaining.checked && checked);
        if (checked) done++;
        if (!q.item.hidden) shown++;
      });
      groups.forEach(function (group) {
        group.heading.hidden = group.list.hidden = !group.list.querySelector('li:not([hidden])');
      });
      status.textContent = 'Повторено ' + done + ' из ' + questions.length +
        (shown ? ' · Показано ' + shown : ' · Нет вопросов по фильтру');
      reset.disabled = !query && !topic.value && !remaining.checked;
      hint.textContent = persistent
        ? 'Отмечайте вопросы, которые уже повторили. Отметки сохраняются только в этом браузере.'
        : 'Хранилище браузера недоступно. Отметки сохранятся до перезагрузки страницы.';
    }

    search.addEventListener('input', refresh);
    topic.addEventListener('change', refresh);
    remaining.addEventListener('change', refresh);
    reset.addEventListener('click', function () {
      topic.value = search.value = '';
      remaining.checked = false;
      refresh();
      search.focus();
    });
    refresh();
  }

  window.$docsify.plugins.push(function (hook) {
    hook.doneEach(mount);
  });
})();
