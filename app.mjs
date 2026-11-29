import { advance, findService, interpret, newCall, serviceIds } from './conversation.mjs';
import { createSpeech } from './speech.mjs';
import { copy } from './strings.mjs';

const $ = (id) => document.getElementById(id);
const caseIds = ['copy', 'correction', 'name'];
const maxReplyLength = Number($('input').maxLength);
const officialOrigin = 'https://bengaluruurban.nic.in';
function normalizeReply(text) {
  // Keep letters, marks, and punctuation in both languages while stripping control characters.
  return text.slice(0, maxReplyLength).normalize('NFC').replace(/[\p{Cc}\p{Bidi_Control}]/gu, ' ').trim();
}
function sourceLink(value) {
  try {
    const url = new URL(value);
    return url.origin === officialOrigin && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}
const detailIds = ['attendance', 'documents', 'fees', 'branch'];
const locale = () => language === 'kn' ? 'kn-IN' : 'en-IN';
const words = () => copy[language];
let language = 'en';
let guidance;
let loadFailed = false;
let call = null;
let mode = 'idle';
let notice = null;
let failures = 0;
let heard = '';
let autoRead = false;

const speech = createSpeech({
  onMode: setMode,
  onCaption: setCaption,
  onInput: (text) => submit(text),
  onIssue: (reason) => {
    setCaption('');
    if (reason === 'failed') failures += 1;
    setNotice(reason === 'failed' && failures >= 2 ? 'fallback' : reason);
    if (['denied', 'unavailable', 'fallback'].includes(notice)) {
      ($('choices').firstElementChild ?? $('input')).focus();
    }
  },
});

function setMode(value) {
  mode = value;
  $('status').textContent = words()[mode];
  $('status').dataset.mode = mode;
}

function setNotice(value) {
  notice = value;
  $('notice').hidden = !notice;
  $('notice').textContent = notice ? words()[notice] : '';
}

function setCaption(text) {
  heard = normalizeReply(text);
  $('heard').hidden = !heard;
  $('heard').textContent = heard ? `${words().heard}: ${heard}` : '';
}

function choiceButtons(items) {
  $('choices').replaceChildren(...items.map(([action, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = label;
    if (serviceIds.includes(action)) button.classList.add('certificate-choice');
    button.addEventListener('click', () => act(action, true));
    return button;
  }));
}

function view() {
  const labels = words();
  const service = call?.service && guidance.services[call.service];
  if (!service) {
    const prompt = call ? labels.service : labels[mode === 'ended' ? 'endedPrompt' : 'idlePrompt'];
    return { prompt, options: serviceIds.map((id) => [id, guidance.services[id][language]]) };
  }
  const civil = call.service === 'birth' || call.service === 'death';
  const request = call.request && guidance.cases[call.request][language];
  const options = caseIds.filter((id) => call.service !== 'death' || id !== 'name')
    .map((id) => [id, guidance.cases[id][language].label]);
  const restart = ['restart', labels.switchService];
  const questions = guidance.questions[language];
  switch (call.step) {
    case 'confirm':
      return { prompt: labels.confirm(request.label), options: [['yes', labels.yes], ['change', labels.change], restart] };
    case 'location':
      return {
        prompt: civil ? labels.location : labels.area,
        options: [...labels.locationLabels.filter((id) => civil || id !== 'phc')
          .map((id) => [id, labels[id]]), restart],
      };
    case 'result':
    case 'outside': {
      const office = call.step === 'result' ? (civil ? request.office : guidance.revenueOffice[language]) : '';
      const outside = civil ? labels.outside : labels.revenueOutside;
      const route = office ? labels.result(office) : outside;
      const detail = call.detail === 'general' && !civil ? 'revenue' : call.detail;
      const verify = questions[detail] ?? questions.general;
      return {
        prompt: call.detail === 'general' ? route : verify,
        request: request?.label ?? service[language], office: office || outside, verify,
        context: call.place === 'phc' ? questions.phc : '',
        source: office ? sourceLink(service.source) : '',
        options: [...detailIds.map((id) => [id, labels[id]]), restart],
      };
    }
    case 'unsupported':
      return { prompt: call.service === 'death' ? labels.deathUnsupported : labels.unsupported, options: [restart] };
    default: {
      const death = call.service === 'death' && ['request', 'clarify'].includes(call.step);
      return { prompt: death ? labels.deathRequest : labels[call.step],
        options: [...options, ['unsupported', labels.otherRequest], restart] };
    }
  }
}

function render() {
  const labels = words();
  document.documentElement.lang = locale();
  for (const id of ['scope', 'title', 'intro', 'call-heading', 'conversation-heading', 'privacy', 'footer', 'start', 'end', 'replay', 'send', 'input-label', 'result-title', 'source', 'copy', 'sample']) {
    $(id).textContent = labels[id];
  }
  $('languages').setAttribute('aria-label', language === 'kn' ? 'ಭಾಷೆ' : 'Language');
  for (const button of $('languages').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === language));
  }
  setMode(mode);
  setNotice(notice);
  setCaption(heard);
  const active = Boolean(call);
  $('start').hidden = active;
  $('listen').textContent = labels[active ? 'listen' : 'mic'];
  $('listen').disabled = !guidance;
  $('end').hidden = !active;
  $('replay').hidden = !active;
  $('sample').disabled = !guidance;
  $('sample').hidden = Boolean(call?.service);
  $('start').disabled = !guidance;
  $('input').disabled = !guidance;
  $('send').disabled = !guidance;
  $('input').placeholder = labels['input-label'];
  if (!guidance) {
    $('prompt').textContent = labels[loadFailed ? 'loadError' : 'idlePrompt'];
    return;
  }
  const current = view();
  $('selected-service').hidden = !call?.service;
  $('selected-service').textContent = call?.service ? guidance.services[call.service][language] : '';
  $('choices').classList.toggle('certificate-list', !call?.service);
  $('prompt').textContent = current.prompt;
  choiceButtons(current.options);
  $('result').hidden = !current.request;
  $('copy-status').textContent = '';
  if (!current.request) return;
  $('result-request').textContent = current.request;
  $('office').textContent = current.office;
  $('context-note').textContent = current.context;
  $('context-note').hidden = !current.context;
  $('verify').textContent = current.verify;
  $('source').hidden = !current.source;
  if (current.source) $('source').href = current.source;
  else $('source').removeAttribute('href');
  $('checked').hidden = !current.source;
  $('checked').textContent = current.source ? `${labels.checked}: ${guidance.checked}` : '';
}

function readReply(explicit = false) {
  if (!call || (!autoRead && !explicit)) return;
  const current = view();
  const message = current.source && call.detail === 'general'
    ? [current.prompt, current.context, current.verify].filter(Boolean).join(' ')
    : current.prompt;
  speech.speak(message, locale(), explicit);
}

function act(action, focusPrompt = false) {
  speech.stop();
  setNotice(null);
  if (action === 'repeat') {
    setNotice('repeat');
    if (autoRead) speech.speak(words().repeat, locale());
    return;
  }
  if (action === 'restart') setCaption('');
  const priorStep = call?.step;
  call = advance(call ?? newCall(), action);
  render();
  if (focusPrompt) {
    const landedOnResult = priorStep === 'location' && !$('result').hidden;
    $(landedOnResult ? 'result-title' : 'prompt').focus();
  }
  readReply();
}

function submit(text, focusPrompt = false) {
  const reply = normalizeReply(text);
  if (!guidance || !reply) return;
  failures = 0;
  setCaption(reply);
  const current = call ?? newCall();
  if (current.step === 'service') {
    const selected = findService(reply);
    if (!selected) {
      speech.stop();
      setNotice(null);
      call = { ...current, pending: interpret('request', reply) };
      render();
      if (focusPrompt) $('prompt').focus();
      readReply();
      return;
    }
    const next = advance(current, selected);
    if (next.step === 'request') {
      call = next;
      const intent = interpret(next.step, reply, selected);
      const namesOnly = /^\s*(?:(?:birth|death)(?: certificate)?|ಜನನ ಪ್ರಮಾಣಪತ್ರ|ಮರಣ ಪ್ರಮಾಣಪತ್ರ)\s*$/iu.test(reply);
      if (namesOnly) act(selected, focusPrompt);
      else act(intent, focusPrompt);
    } else {
      act(selected, focusPrompt);
    }
    return;
  }
  act(interpret(current.step, reply, current.service), focusPrompt);
}

$('start').addEventListener('click', () => {
  call = newCall();
  failures = 0;
  autoRead = true;
  setCaption('');
  setNotice(null);
  setMode('active');
  render();
  $('listen').focus();
  readReply();
});
$('listen').addEventListener('click', () => {
  if (!call) {
    call = newCall();
    failures = 0;
    render();
  }
  autoRead = true;
  setNotice(null);
  setCaption('');
  speech.listen(locale());
});
$('end').addEventListener('click', () => {
  speech.stop();
  call = null;
  failures = 0;
  autoRead = false;
  $('input').value = '';
  setCaption('');
  setNotice(null);
  setMode('ended');
  render();
  $('listen').focus();
});
$('sample').addEventListener('click', () => {
  autoRead = false;
  failures = 0;
  submit(words().sampleReply, true);
});
$('replay').addEventListener('click', () => {
  setNotice(null);
  readReply(true);
});
$('type-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = $('input').value;
  $('input').value = '';
  submit(text, true);
});
$('languages').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.dataset.lang === language) return;
  if (call) speech.stop();
  language = button.dataset.lang;
  failures = 0;
  setNotice(null);
  render();
});
$('copy').addEventListener('click', async () => {
  const current = view();
  const text = [current.request, current.office, current.context, current.verify, current.source,
    current.source ? `${words().checked}: ${guidance.checked}` : ''].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    $('copy-status').textContent = words().copied;
  } catch {
    $('copy-status').textContent = words().copyError;
  }
});
window.addEventListener('pagehide', () => {
  speech.stop();
  call = null;
  failures = 0;
  autoRead = false;
  $('input').value = '';
  setCaption('');
  setNotice(null);
  setMode('idle');
  render();
});

render();
try {
  const response = await fetch('./guidance.json');
  if (!response.ok) throw new Error('Guidance unavailable');
  guidance = await response.json();
} catch {
  loadFailed = true;
}
render();
