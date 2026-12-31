(function () {
  'use strict';

  // The website has no server, so this writes an email that the visitor sends
  const find = (id) => document.getElementById(id);
  const form = find('feedback-form');
  const message = find('message');
  const status = find('feedback-status');
  const address = find('address').textContent;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const subject = `Daily Grind feedback: ${form.elements.kind.value}`;
    const body = message.value.trim();
    if (!body) {
      message.value = '';
      form.reportValidity();
      return;
    }
    if (event.submitter?.value === 'gmail') {
      const query = new URLSearchParams({ view: 'cm', fs: '1', to: address, su: subject, body });
      window.open(`https://mail.google.com/mail/?${query}`, '_blank', 'noopener');
    } else {
      location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
    }
  });

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const what = button.dataset.copy;
      const text = what === 'address' ? address : message.value;
      if (!text.trim()) return message.focus();
      const label = button.textContent;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied';
      } catch {
        status.textContent = `Copying didn't work. Select the ${what} and copy it yourself.`;
        return;
      }
      setTimeout(() => (button.textContent = label), 2000);
    });
  }
})();
