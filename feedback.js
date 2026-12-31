(function () {
  'use strict';

  // The website has no server: Web3Forms takes the message and emails it
  const find = (id) => document.getElementById(id);
  const form = find('feedback-form');
  const message = find('message');
  const status = find('feedback-status');
  const button = form.querySelector('[type="submit"]');

  // "Report a bug" in the app comes here with #kind=bug&app=, what it runs on
  const from = new URLSearchParams(location.hash.slice(1));
  const bug = from.get('kind') === 'bug';
  if (bug) {
    form.querySelector('[value="Bug"]').checked = true;
    message.placeholder = 'What went wrong? What did you do just before?';
  }
  const app = from.get('app')?.slice(0, 300);
  if (app) {
    Object.assign(find('app'), { value: app, disabled: false });
    find('app-note').textContent = `This is sent along: ${app}`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!message.value.trim()) {
      message.value = '';
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    data.subject = `Daily Grind feedback: ${data.kind}`;
    if (!data.email) delete data.email;
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const answer = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(20000),
      });
      if (!(await answer.json()).success) throw new Error('Not accepted');
      form.reset();
      status.textContent = 'Sent. Thank you!';
    } catch {
      status.textContent = "That didn't work. Your message is still here, so try again in a moment.";
    }
    button.disabled = false;
  });
})();
