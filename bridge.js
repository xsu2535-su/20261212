(function () {
  const answerLog = document.getElementById('answer-log');
  let attachedIframe = null;

  function clearAnswerLog() {
    answerLog.replaceChildren();
    const emptyMessage = document.createElement('li');
    emptyMessage.className = 'empty-log';
    emptyMessage.textContent = '完成一題後，這裡會顯示題目、答題結果和完成時間。';
    answerLog.appendChild(emptyMessage);
    window.dispatchEvent(new Event('quiz-reset'));
  }

  function languageText(value) {
    if (!value) {
      return '';
    }
    if (typeof value === 'string') {
      return value;
    }
    const preferredLanguage = document.documentElement.lang || 'zh-Hant';
    return value[preferredLanguage] || value['zh-hant'] ||
      value['zh-Hant'] || value['en-US'] || Object.values(value)[0] || '';
  }

  function plainText(value) {
    const parsed = new DOMParser().parseFromString(String(value || ''), 'text/html');
    return parsed.body.textContent.trim();
  }

  function isAnsweredStatement(statement) {
    const verb = statement.verb || {};
    const verbId = String(verb.id || '').toLowerCase();
    const verbDisplay = Object.values(verb.display || {}).join(' ').toLowerCase();
    return verbId.endsWith('/answered') || verbDisplay === 'answered' ||
      verbDisplay.indexOf('answered') !== -1;
  }

  function getAnswerResult(event) {
    const data = event && event.data;
    const statement = data && (data.statement || data);
    if (!statement || !isAnsweredStatement(statement)) {
      return null;
    }

    const result = statement.result || {};
    let correct = result.success;
    if (typeof correct !== 'boolean') {
      const score = result.score || {};
      if (typeof score.raw === 'number' && typeof score.max === 'number' && score.max > 0) {
        correct = score.raw >= score.max;
      } else {
        return null;
      }
    }

    const definition = statement.object && statement.object.definition || {};
    const question = plainText(
      languageText(definition.description) || languageText(definition.name) || '未提供題目文字'
    );
    const completedAt = new Date();

    return {
      question: question,
      correct: correct,
      time: completedAt.toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }),
      timestamp: completedAt.toISOString()
    };
  }

  function showAnswer(record) {
    const emptyMessage = answerLog.querySelector('.empty-log');
    if (emptyMessage) {
      emptyMessage.remove();
    }

    const item = document.createElement('li');
    item.className = 'answer-record';

    const question = document.createElement('p');
    question.className = 'record-question';
    question.textContent = record.question;

    const details = document.createElement('p');
    details.className = 'record-details';

    const result = document.createElement('strong');
    result.className = record.correct ? 'result-correct' : 'result-incorrect';
    result.textContent = record.correct ? '答對' : '答錯';

    const time = document.createElement('time');
    time.dateTime = record.timestamp;
    time.textContent = record.time;

    details.appendChild(result);
    details.appendChild(document.createTextNode(' ・完成時間：'));
    details.appendChild(time);
    item.appendChild(question);
    item.appendChild(details);
    answerLog.prepend(item);

    window.dispatchEvent(new CustomEvent('h5p-answer', { detail: record }));
  }

  function handleXAPI(event) {
    const record = getAnswerResult(event);
    if (record) {
      showAnswer(record);
    }
  }

  function attachToH5P(iframe) {
    if (!iframe || iframe === attachedIframe) {
      return;
    }

    attachedIframe = iframe;
    clearAnswerLog();

    let attempts = 0;
    const attachTimer = window.setInterval(function () {
      attempts += 1;
      try {
        const h5pWindow = iframe.contentWindow;
        const dispatcher = h5pWindow && h5pWindow.H5P && h5pWindow.H5P.externalDispatcher;
        if (dispatcher && typeof dispatcher.on === 'function') {
          window.clearInterval(attachTimer);
          dispatcher.on('xAPI', handleXAPI);
        } else if (attempts >= 100) {
          window.clearInterval(attachTimer);
          document.getElementById('quiz-status').textContent =
            '題目已顯示，但目前無法接收作答結果。請重新整理頁面或檢查 H5P 播放器。';
          document.getElementById('quiz-status').classList.add('is-error');
          document.getElementById('quiz-status').hidden = false;
        }
      } catch (error) {
        window.clearInterval(attachTimer);
        document.getElementById('quiz-status').textContent =
          '無法連接 H5P 作答結果：' + error.message;
        document.getElementById('quiz-status').classList.add('is-error');
        document.getElementById('quiz-status').hidden = false;
      }
    }, 100);
  }

  window.addEventListener('h5p-frame-ready', function (event) {
    attachToH5P(event.detail && event.detail.iframe);
  });

  if (window.h5pReady && typeof window.h5pReady.then === 'function') {
    window.h5pReady.then(attachToH5P).catch(function (error) {
      document.getElementById('quiz-status').textContent =
        'H5P 題庫初始化失敗：' + error.message;
      document.getElementById('quiz-status').classList.add('is-error');
      document.getElementById('quiz-status').hidden = false;
    });
  }
})();
