// Housestyle Co. forms: the site's own markup, submitted to the Housestyle CRM
// (crm.housestyle.ca), where each entry becomes or updates a customer record.
// Each form carries data-crm-form="<form name>" (contact, voice-check,
// free-template or style-sheet) and, optionally, data-redirect="<url>" to send
// the visitor somewhere after a successful send, and data-success-link (with
// data-success-link-text) to show a button, such as the booking link, after the thank-you.
// Fields the CRM reads: firstname, lastname, email, company, message, and the
// hidden honeypot `website`.
(function () {
  var ENDPOINT = 'https://crm.housestyle.ca/api/intake';

  function say(form, text, isError) {
    var box = form.querySelector('.form-status');
    box.textContent = text;
    box.classList.toggle('is-error', !!isError);
    box.hidden = false;
  }

  document.querySelectorAll('form[data-crm-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var button = form.querySelector('button[type="submit"]');

      // Hidden field only bots fill in: pretend nothing happened, send nothing.
      var trap = form.querySelector('[name="website"]');
      if (trap && trap.value) return;

      var fields = {};
      form.querySelectorAll('input[name], textarea[name], select[name]').forEach(function (el) {
        if (el.name === 'website' || !el.value.trim()) return;
        fields[el.name] = el.value.trim();
      });

      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Sending…';
      form.querySelector('.form-status').hidden = true;

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: form.dataset.crmForm, fields: fields, pageUri: location.href })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok) throw body;
            return body;
          });
        })
        .then(function () {
          if (typeof gtag === 'function') {
            gtag('event', 'generate_lead', { form_id: form.dataset.crmForm, page_path: location.pathname });
          }
          // Lets a page act on a successful send (the style sheet builder starts its download).
          form.dispatchEvent(new CustomEvent('form:sent', { bubbles: true }));
          if (form.dataset.redirect) {
            window.location.href = new URL(form.dataset.redirect, window.location.href).href;
            return;
          }
          form.querySelectorAll('.form-field, .form-row, button[type="submit"]').forEach(function (el) { el.hidden = true; });
          say(form, form.dataset.success || 'Thanks. Your note is in, and I’ll be in touch soon.');
          // Optional next step after the thank-you, such as the booking link.
          if (form.dataset.successLink) {
            var next = document.createElement('a');
            next.className = 'btn btn-primary';
            next.href = form.dataset.successLink;
            next.target = '_blank';
            next.rel = 'noopener';
            next.textContent = form.dataset.successLinkText || 'Book a call';
            form.querySelector('.form-status').after(next);
          }
        })
        .catch(function (err) {
          button.disabled = false;
          button.textContent = label;
          var bad = err && err.error === 'invalid_email';
          say(form, bad
            ? 'That email address doesn’t look right. Check it and try again.'
            : 'Nothing was sent: something went wrong on our end. Try again, or email hello@housestyle.ca.', true);
        });
    });
  });
})();
