// Housestyle Co. booking: one Voice Check form, opened in place from any page.
// Links with data-open-voice-check open it as a Voice Check booking; links with
// data-quote="Foundations" (or any package name, or empty) open the same form as
// a quote request, sent to the CRM as a "contact" entry with the package named.
// A link to #book-voice-check on arrival opens it straight away.
// Pages with data-book-bar on <body> also get a booking bar on phones.
// Load this before forms.js, which wires up the form it adds.
(function () {
  var CALENDAR = 'https://calendar.app.google/ULMidS1yRznF6jX36';

  // A Voice Check card that tool result panels fill with a line about the visitor's own result.
  window.voiceCheckOffer = function (title, lead) {
    var card = document.createElement('div');
    card.className = 'offer-card';
    var bits = [['p', 'offer-card-label', 'Voice Check · C$950, fixed'], ['p', 'offer-card-title', title], ['p', 'offer-card-body', lead],
      ['p', 'offer-card-body', 'Send me 12 recent pieces. Within ten business days you get three of them redlined, a one-page rule sheet with your first ten rules, and a sixty-minute call. If your team wouldn’t use the rule sheet, I’ll take C$200 off the invoice.']];
    bits.forEach(function (b) { var el = document.createElement(b[0]); el.className = b[1]; el.textContent = b[2]; card.appendChild(el); });
    var acts = document.createElement('div');
    acts.className = 'offer-card-actions';
    acts.innerHTML = '<a class="btn" href="../pricing/#book-voice-check" data-open-voice-check>Book a Voice Check</a>' +
      '<a class="offer-card-alt" href="' + CALENDAR + '" target="_blank" rel="noopener">Or pick a time to talk first</a>';
    card.appendChild(acts);
    return card;
  };
  var dialog = document.getElementById('voice-check-dialog');

  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'form-dialog';
    dialog.id = 'voice-check-dialog';
    dialog.setAttribute('aria-labelledby', 'voice-check-title');
    dialog.innerHTML =
      '<button type="button" class="dialog-close" aria-label="Close">&times;</button>' +
      '<h2 class="dialog-title" id="voice-check-title">Book a Voice Check</h2>' +
      '<p class="dialog-body" data-voice-only>C$950, fixed price. Tell me a bit about your organization, and I’ll be in touch to set up the call.</p>' +
      '<p class="dialog-body" data-quote-only hidden>Tell me a bit about your organization and what you’re working with today, and I’ll send a quote.</p>' +
      '<p class="dialog-talk">Prefer to talk first? <a href="' + CALENDAR + '" target="_blank" rel="noopener">Pick a time for a call</a>.</p>' +
      '<form class="site-form" data-crm-form="voice-check" data-success="Thanks. Your note is in. If you’d like to pick a time for the call now, use the button below." data-success-link="' + CALENDAR + '" data-success-link-text="Book the call">' +
        '<div class="form-row">' +
          '<div class="form-field"><label for="vc-first">First name</label><input id="vc-first" name="firstname" autocomplete="given-name"></div>' +
          '<div class="form-field"><label for="vc-last">Last name</label><input id="vc-last" name="lastname" autocomplete="family-name"></div>' +
        '</div>' +
        '<div class="form-field"><label for="vc-email">Email <span class="req" aria-hidden="true">*</span></label><input id="vc-email" type="email" name="email" autocomplete="email" required></div>' +
        '<div class="form-field"><label for="vc-company">Organization</label><input id="vc-company" name="company" autocomplete="organization"></div>' +
        '<div class="form-field"><label for="vc-message">Tell me a little about your writing.</label><textarea id="vc-message" name="message" rows="4"></textarea></div>' +
        '<div class="form-trap" aria-hidden="true"><label for="vc-website">Leave this empty</label><input id="vc-website" name="website" tabindex="-1" autocomplete="off"></div>' +
        '<button type="submit" class="btn btn-primary">Send</button>' +
        '<p class="form-status" role="status" hidden></p>' +
      '</form>';
    document.body.appendChild(dialog);
  }

  var form = dialog.querySelector('form');
  var title = dialog.querySelector('.dialog-title');
  var message = dialog.querySelector('textarea[name="message"]');
  var prefilled = '';

  function setMode(quote) {
    var isQuote = quote !== null;
    form.dataset.crmForm = isQuote ? 'contact' : 'voice-check';
    title.textContent = isQuote ? (quote ? 'Ask for a quote: ' + quote : 'Ask for a quote') : 'Book a Voice Check';
    dialog.querySelectorAll('[data-voice-only]').forEach(function (el) { el.hidden = isQuote; });
    dialog.querySelectorAll('[data-quote-only]').forEach(function (el) { el.hidden = !isQuote; });
    // Name the package in the message, without overwriting what the visitor typed.
    var wanted = isQuote && quote ? 'I’d like a quote for ' + quote + '. ' : '';
    if (message.value === prefilled) { message.value = wanted; prefilled = wanted; }
  }

  function open(quote) {
    if (!dialog.showModal) return false;
    setMode(quote);
    dialog.showModal();
    try { if (window.gtag) gtag('event', 'booking_open', { mode: form.dataset.crmForm, package: quote || '' }); } catch (x) {}
    return true;
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('[data-open-voice-check], [data-quote]');
    if (!link) return;
    var quote = link.hasAttribute('data-quote') ? link.getAttribute('data-quote') : null;
    if (open(quote)) event.preventDefault();
  });

  if (location.hash === '#book-voice-check' && open(null)) {
    history.replaceState(null, '', location.pathname + location.search);
  }

  dialog.querySelector('.dialog-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });

  // ---------- booking bar on phones ----------
  if (!document.body.hasAttribute('data-book-bar') || !('IntersectionObserver' in window)) return;

  var bar = document.createElement('div');
  bar.className = 'book-bar';
  bar.innerHTML = '<p>Voice Check <span>C$950, fixed</span></p><a class="btn btn-primary" href="#book-voice-check" data-open-voice-check>Book</a>';
  document.body.appendChild(bar);

  var start = document.querySelector('.hero, .price-intro, .article-header, main h1');
  var stops = document.querySelectorAll('.site-form, #contact, .start-here, .offer, .colophon');
  var pastStart = !start;
  var blocked = new Set();

  function update() {
    bar.classList.toggle('is-shown', pastStart && blocked.size === 0 && !dialog.open);
  }

  if (start) {
    var startWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { pastStart = !e.isIntersecting && e.boundingClientRect.top < 0; });
      update();
    });
    startWatch.observe(start);
  }

  var stopWatch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) blocked.add(e.target); else blocked.delete(e.target); });
    update();
  });
  stops.forEach(function (el) { if (!dialog.contains(el)) stopWatch.observe(el); });

  dialog.addEventListener('close', update);
  new MutationObserver(update).observe(dialog, { attributes: true, attributeFilter: ['open'] });
})();
