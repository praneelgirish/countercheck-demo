const cases = ['copy', 'correction', 'name'];
export const serviceIds = ['birth', 'death', 'income', 'caste', 'residence', 'farming'];

export function findService(input) {
  const patterns = [
    /\b(birth|janana|janma)\b|ಜನನ|ಹುಟ್ಟಿದ/iu,
    /\b(death|marana)\b|ಮರಣ|ಸಾವು/iu,
    /\b(income|aadaya|adaya)\b|ಆದಾಯ/iu,
    /\b(caste|jati|jaati|community)\b|ಜಾತಿ/iu,
    /\b(residence|residential|address proof|vasasthala)\b|ವಾಸಸ್ಥಳ|ವಾಸಸ್ಥಾನದ/iu,
    /\b(agricultural|farming|farmer) (?:family|household)\b|ಕೃಷಿಕರ ಕುಟುಂಬ|ಕೃಷಿಕಾಯಗಾರ ಕುಟುಂಬ/iu,
  ];
  const found = serviceIds.filter((_, index) => patterns[index].test(input));
  return found.length === 1 ? found[0] : null;
}
const places = ['rural', 'phc', 'unknown', 'other'];

export function newCall() {
  return { step: 'service', service: null, request: null, pending: null, place: null, detail: 'general' };
}

function matchesCase(text) {
  const candidates = [
    /\b(copy|copies|duplicate|xerox|printout|reprint|prati)\b|ಪ್ರತಿ|ನಕಲು/u.test(text),
    /\b(spell\w*|wrong|incorrect|correction|misprint\w*|typo|misspell\w*|change|incorrectly)\b|ತಪ್ಪು|ತಿದ್ದು|ಸರಿಪಡಿಸ/u.test(text),
    /(?:\b(name|hesaru)\b.{0,32}\b(missing|blank|empty|not (?:there|printed|included|added|entered)|illa)\b)|\b(add|include|insert|missing)\b.{0,32}\b(name|hesaru)\b|ಹೆಸರು.{0,30}(ಇಲ್ಲ|ಸೇರಿಸ|ನಮೂದಾಗಿಲ್ಲ|ಖಾಲಿ)|ಸೇರಿಸ.{0,30}ಹೆಸರು/u.test(text),
  ];
  const found = cases.filter((_, index) => candidates[index]);
  return found.length === 1 ? found[0] : null;
}

export function interpret(step, input, service) {
  const text = input.toLowerCase().replace(/[’']/g, '').replace(/[?!.,]/g, ' ').trim().replace(/\s+/g, ' ');
  if (step === 'location') {
    const civil = service === 'birth' || service === 'death';
    if (!civil && /^(yes|yeah|ಹೌದು|ಸರಿ)$/u.test(text)) return 'rural';
    if (!civil && /^(no|nope|ಇಲ್ಲ|ಅಲ್ಲ)$/u.test(text)) return 'other';
    if (/^(rural bengaluru urban|bengaluru urban rural|rural bengaluru urban district|rural area in bengaluru urban|ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆಯ ಗ್ರಾಮೀಣ ಪ್ರದೇಶ)$/u.test(text)) return 'rural';
    if (civil && /^(government phc in rural bengaluru urban|government chc in rural bengaluru urban|government phc or chc in rural bengaluru urban|ಬೆಂಗಳೂರು ನಗರ ಜಿಲ್ಲೆಯ ಗ್ರಾಮೀಣ ಸರ್ಕಾರಿ ಆರೋಗ್ಯ ಕೇಂದ್ರ)$/u.test(text)) return 'phc';
    if (/\b(bengaluru rural|bangalore rural|bbmp|outside|another district|elsewhere)\b|ಬಿಬಿಎಂಪಿ|ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ|ಬೇರೆ/u.test(text)) return 'other';
    if (/\b(dont know|not sure|unsure|no idea|unknown)\b|ಗೊತ್ತಿಲ್ಲ|ಖಚಿತವಿಲ್ಲ/u.test(text)) return 'unknown';
    return 'repeat';
  }
  if (step === 'result' || step === 'outside') {
    if (/\b(alone|on my own|by myself|attend|come with|who.{0,15}(go|come))\b|ಒಬ್ಬರೇ|ಒಬ್ಬನೇ|ಒಬ್ಬಳೇ|ಹಾಜರ|ಯಾರು.{0,15}(ಹೋಗ|ಬರ)/u.test(text)) return 'attendance';
    if (/\b(documents?|id proof|bring|papers?)\b|ದಾಖಲೆ|ತರಬೇಕು/u.test(text)) return 'documents';
    if (/\b(fees?|cost|pay|charge|rupees)\b|ಶುಲ್ಕ|ಹಣ/u.test(text)) return 'fees';
    if (/\b(branch|address|where|location|which office)\b|ಶಾಖೆ|ವಿಳಾಸ|ಎಲ್ಲಿ/u.test(text)) return 'branch';
    return 'general';
  }
  if (step === 'confirm') {
    if (/^(yes|yes please|yes correct|yes thats right|yeah|yep|correct|right|thats correct|thats right|ಹೌದು|ಸರಿ|ಹೌದು ಸರಿ)$/u.test(text)) return 'yes';
    if (/^(no|nope|wrong|not right|not correct|thats wrong|thats not right|change request|ಇಲ್ಲ|ತಪ್ಪು|ಅಲ್ಲ)$/u.test(text)) return 'change';
  }
  if (/\b(first time|never registered|new registration|fresh registration|birth was not registered|birth wasnt registered|register (?:a |the |my )?(?:new |childs )?birth)\b|ಮೊದಲ ನೋಂದಣಿ|ಜನನ.{0,20}ನೋಂದಣಿಯಾಗಿಲ್ಲ/u.test(text)) return 'unsupported';
  if (/^(not sure|dont know|other|ಬೇರೆ|ಗೊತ್ತಿಲ್ಲ)$/u.test(text)) return 'unsupported';
  if (/\b(?:dont|do not|not|no need to)\s+(?:need|want|add|correct|change|for|a copy|an extra)\b/u.test(text)) return 'clarify';
  if (/\b(?:name|hesaru)\b.{0,24}\b(?:not|isnt) (?:missing|blank|empty)\b/u.test(text)) return 'clarify';
  const matched = matchesCase(text);
  return matched === 'name' && service === 'death' ? 'clarify' : matched ?? 'clarify';
}

export function advance(call, action) {
  if (action === 'restart') return newCall();
  if (serviceIds.includes(action)) {
    const civil = action === 'birth' || action === 'death';
    const request = civil && cases.includes(call.pending) && !(action === 'death' && call.pending === 'name')
      ? call.pending : null;
    return { ...newCall(), service: action, request, step: request ? 'confirm' : civil ? 'request' : 'location' };
  }
  if (call.step === 'result' || call.step === 'outside') {
    return { ...call, detail: action };
  }
  if (call.step === 'location') {
    if (!places.includes(action)) return call;
    return { ...call, place: action, step: ['rural', 'phc'].includes(action) ? 'result' : 'outside' };
  }
  if (call.step === 'confirm' && action === 'yes') return { ...call, step: 'location' };
  if (action === 'change') return { ...call, request: null, step: 'chooseAgain' };
  if (cases.includes(action)) return { ...call, step: 'confirm', request: action };
  return { ...call, request: null, step: action === 'unsupported' ? 'unsupported' : 'clarify' };
}
