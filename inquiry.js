(() => {
  'use strict';
  const form = document.querySelector('#brief');
  const submit = form.querySelector('[type=submit]');
  const feedback = document.querySelector('#feedback');
  const receipt = document.querySelector('#receipt');
  const services = [...document.querySelectorAll('.services button')];
  let started, busy = false, requestId;
  const note = document.querySelector('#mail-note');
  const inbox = 'ryan.d.pegler@gmail.com';
  let challenge, draftMode = false;
  function draft(fields) {
    if (fields.fax) return;
    const body = ['Name: '+fields.fullName,'Email: '+fields.email,
      'Project: '+fields.project,'Budget: '+fields.budget,'',fields.description].join('\r\n');
    const url = 'mailto:'+inbox+'?subject='+encodeURIComponent('Project inquiry · '+fields.project)+'&body='+encodeURIComponent(body);
    feedback.textContent = 'Finish sending in your email app. If it didn’t open, copy your details and email '+inbox+'. ';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'button secondary';
    copy.textContent = 'Copy inquiry';
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(body); copy.textContent = 'Copied'; }
      catch { const text = document.createElement('textarea'); text.value=body; text.readOnly=true; text.setAttribute('aria-label','Inquiry text'); copy.replaceWith(text); text.select(); }
    };
    feedback.append(copy);
    feedback.style.color = 'var(--muted)';
    window.location.href = url;
  }
  function prepare() {
    started = Date.now();
    draftMode = false;
    note.hidden = true;
    const pending = fetch('/api/inquiry', {cache:'no-store',signal:AbortSignal.timeout(7000)})
      .then(res => res.ok ? res.json() : null).then(data => data?.proof ? data : null).catch(()=>null);
    challenge = pending;
    pending.then(token => {
      if (challenge !== pending) return;
      draftMode = !token;
      note.hidden = !draftMode;
      submit.disabled = false;
      submit.textContent = draftMode ? 'Open email draft' : 'Send Project Inquiry';
    });
  }
  function fallback() {
    feedback.textContent = 'Delivery wasn’t confirmed. You can retry or ';
    const link = document.createElement('a');
    link.href = 'mailto:ryan.d.pegler@gmail.com?subject='+encodeURIComponent('Project inquiry · '+form.elements.project.value);
    link.textContent = 'email Ryan directly';
    feedback.append(link,'.');
  }
  function select(index) {
    services.forEach((button, i) => {
      button.setAttribute('aria-expanded', String(i === index));
      document.getElementById(button.getAttribute('aria-controls')).setAttribute('aria-hidden', String(i !== index));
    });
    form.elements.project.selectedIndex = index;
  }
  services.forEach((button, i) => button.addEventListener('click', () => {
    if (busy) return;
    select(i);
    form.elements.project.dispatchEvent(new Event('input',{bubbles:true}));
  }));
  form.elements.project.addEventListener('change', e => select(e.target.selectedIndex));
  receipt.querySelector('button').onclick = ()=>{
    receipt.hidden = true;
    form.hidden = false;
    form.reset();
    select(0);
    requestId = undefined;
    prepare();
    form.elements.fullName.focus();
  };
  prepare();
  form.addEventListener('input', e => {
    e.target.setCustomValidity('');
    feedback.textContent = '';
    requestId = undefined;
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(fields)) {
      fields[key] = fields[key].trim();
      const el = form.elements[key];
      if (el.required && fields[key].length < Math.max(1, el.minLength || 1)) {
        el.setCustomValidity('Please enter at least ' + Math.max(1,el.minLength || 1) + ' characters.');
        el.reportValidity();
        return;
      }
    }
    if (draftMode) { draft(fields); return; }
    if (Date.now()-started > 3500000) {
      prepare();
      feedback.textContent = 'Your session expired. Please try again in a few seconds.';
      return;
    }
    feedback.style.color = '';
    if (Date.now()-started < 2000) {
      feedback.textContent = 'Please review the details and try again in a moment.';
      return;
    }
    busy = true;
    requestId ||= crypto.randomUUID();
    submit.textContent = 'Sending…';
    feedback.textContent = '';
    form.setAttribute('aria-busy','true');
    for (const field of form.elements) field.disabled = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const token = await challenge;
      if (!token) { fallback(); return; }
      const response = await fetch('/api/inquiry', {
        method:'POST', headers:{'Content-Type':'application/json'}, signal:controller.signal,
        body:JSON.stringify({...fields,requestId,issued:token.issued,proof:token.proof})
      });
      const data = await response.json().catch(()=>null);
      if (!response.ok || data?.accepted !== true || data.requestId !== requestId) {
        if (response.status === 429) feedback.textContent = 'Too many requests. Please try again later.';
        else if (response.status === 409 || response.status === 400) {
          prepare();
          feedback.textContent = 'Review your details and try again in a few seconds.';
        } else fallback();
        return;
      }
      form.hidden = true;
      receipt.hidden = false;
      receipt.focus();
    } catch {
      fallback();
    } finally {
      clearTimeout(timer);
      for (const field of form.elements) field.disabled = false;
      busy = false;
      form.removeAttribute('aria-busy');
      submit.textContent = draftMode ? 'Open email draft' : 'Send Project Inquiry';
      if (!form.hidden) feedback.scrollIntoView({block:'nearest'});
    }
  });
})();
const previews = document.querySelectorAll('.switcher button');
previews.forEach(tab => tab.addEventListener('click', () => {
  previews.forEach(button => {
    button.setAttribute('aria-pressed', String(button === tab));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== tab;
  });
}));