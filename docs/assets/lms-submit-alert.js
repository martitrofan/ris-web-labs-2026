(function () {
  'use strict';

  var ALERT_HTML =
    '<p><strong>Условия сдачи</strong> лабораторных и курсовых проектов — без выполнения этих пунктов работы не принимаются:</p>' +
    '<ol>' +
    '<li>Зарегистрироваться на курсе в <a class="lms-moodle-btn" href="https://lms2.kgeu.ru/course/view.php?id=2106" target="_blank" rel="noopener noreferrer">Moodle 2.0</a></li>' +
    '<li>В течение декабря, вплоть до <strong>26 декабря</strong>, хотя бы один раз лично показать лабораторные работы и продемонстрировать их работу (быть готовым ответить на вопросы по проекту).</li>' +
    '<li>После приёмки проекта и показа преподавателю загрузить в Moodle 2.0 исходники в виде архива и историю изменений по проекту (допускается ссылка на Git-репозиторий).</li>' +
    '</ol>' +
    '<p class="exam-news">Добавлен раздел <a href="#/exam">«Вопросы к экзамену»</a> — ' +
    '100 вопросов по пяти темам и PDF для печати.</p>';

  function injectAlert() {
    var section = document.querySelector('.markdown-section');
    if (!section || section.querySelector('#exam-tools')) return;

    var old = section.querySelectorAll('.lms-register-alert');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);

    var alert = document.createElement('div');
    alert.className = 'lms-register-alert';
    alert.setAttribute('role', 'note');
    alert.innerHTML = ALERT_HTML;

    var h1 = section.querySelector(':scope > h1');
    if (h1) {
      if (h1.nextSibling) section.insertBefore(alert, h1.nextSibling);
      else section.appendChild(alert);
    } else {
      section.insertBefore(alert, section.firstChild);
    }
  }

  function install() {
    if (!window.$docsify) window.$docsify = {};
    var plugins = window.$docsify.plugins || [];
    plugins.push(function (hook) {
      hook.doneEach(injectAlert);
    });
    window.$docsify.plugins = plugins;
  }

  install();
})();
