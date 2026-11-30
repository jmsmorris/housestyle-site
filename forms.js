// Housestyle Co. forms: the site's own markup, submitted to HubSpot's free
// Forms API so entries still land in HubSpot as contacts.
// Each form carries data-hs-form="<HubSpot form ID>" and, optionally,
// data-redirect="<url>" to send the visitor somewhere after a successful send.
// Field `name`s must match the HubSpot property names (firstname, email, ...).
// The form must have Captcha switched off in HubSpot, or the API refuses it.
(function () {
  var PORTAL = '343915332';
  var ENDPOINT = 'https://api.hsforms.com/submissions/v3/integration/submit/' + PORTAL + '/';

  function cookie(name) {
    var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : null;
  }

  function say(form, text, isError) {
    var box = form.querySelector('.form-status');
    box.textContent = text;
    box.classList.toggle('is-error', !!isError);
    box.hidden = false;
  }

  document.querySelectorAll('form[data-hs-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var button = form.querySelector('button[type="submit"]');

      // Hidden field only bots fill in: pretend nothing happened, send nothing.
      var trap = form.querySelector('[name="website"]');
      if (trap && trap.value) return;

      var fields = [];
      form.querySelectorAll('input[name], textarea[name], select[name]').forEach(function (el) {
        if (el.name === 'website' || !el.value.trim()) return;
        fields.push({ objectTypeId: '0-1', name: el.name, value: el.value.trim() });
      });

      var context = { pageUri: location.href, pageName: document.title };
      var hutk = cookie('hubspotutk');
      if (hutk) context.hutk = hutk;

      button.disabled = true;
      var label = button.textContent;
      button.textContent = 'Sending…';
      form.querySelector('.form-status').hidden = true;

      fetch(ENDPOINT + form.dataset.hsForm, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: fields, context: context })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (!res.ok) throw body;
            return body;
          });
        })
        .then(function () {
          if (typeof gtag === 'function') {
            gtag('event', 'generate_lead', { form_id: form.dataset.hsForm, page_path: location.pathname });
          }
          // Lets a page act on a successful send (the style sheet builder starts its download).
          form.dispatchEvent(new CustomEvent('hsform:sent', { bubbles: true }));
          if (form.dataset.redirect) {
            window.location.href = new URL(form.dataset.redirect, window.location.href).href;
            return;
          }
          form.querySelectorAll('.form-field, .form-row, button[type="submit"]').forEach(function (el) { el.hidden = true; });
          say(form, form.dataset.success || 'Thanks. Your note is in, and I’ll be in touch soon.');
        })
        .catch(function (err) {
          button.disabled = false;
          button.textContent = label;
          var bad = err && err.errors && err.errors.some(function (e) { return /EMAIL/.test(e.errorType || ''); });
          say(form, bad
            ? 'That email address doesn’t look right. Check it and try again.'
            : 'Nothing was sent: something went wrong on our end. Try again, or email hello@housestyle.ca.', true);
        });
    });
  });
})();
