export function createSpeech({ onMode, onCaption, onInput, onIssue }) {
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  const synthesis = window.speechSynthesis;
  let recognition = null;
  let listenTimeout;
  let utterance = null;

  function stop() {
    const current = recognition;
    recognition = null;
    clearTimeout(listenTimeout);
    current?.abort();
    utterance = null;
    synthesis?.cancel();
    onMode('active');
  }

  function listen(language) {
    stop();
    if (!Recognition) {
      onIssue('unavailable');
      return;
    }
    const current = new Recognition();
    recognition = current;
    current.lang = language;
    current.interimResults = true;
    current.onstart = () => {
      if (recognition !== current) return;
      onMode('listening');
      clearTimeout(listenTimeout);
      listenTimeout = setTimeout(() => {
        if (recognition !== current) return;
        stop();
        onIssue('failed');
      }, 12_000);
    };
    current.onresult = (event) => {
      if (recognition !== current) return;
      const result = event.results[event.resultIndex];
      const transcript = result[0].transcript.trim();
      if (!result.isFinal) {
        onCaption(transcript);
        return;
      }
      recognition = null;
      clearTimeout(listenTimeout);
      current.stop();
      onMode('active');
      if (transcript) onInput(transcript);
      else onIssue('failed');
    };
    current.onerror = (event) => {
      if (recognition !== current) return;
      recognition = null;
      onMode('active');
      clearTimeout(listenTimeout);
      if (['not-allowed', 'service-not-allowed'].includes(event.error)) onIssue('denied');
      else if (event.error === 'audio-capture') onIssue('noMic');
      else if (event.error === 'network') onIssue('voiceNetwork');
      else onIssue('failed');
    };
    current.onend = () => {
      if (recognition !== current) return;
      recognition = null;
      clearTimeout(listenTimeout);
      onMode('active');
      onIssue('failed');
    };
    try {
      current.start();
    } catch {
      recognition = null;
      onIssue('failed');
    }
  }

  function speak(message, language, explicit = false) {
    stop();
    if (!synthesis || !window.SpeechSynthesisUtterance) {
      if (explicit) onIssue('noVoice');
      return;
    }
    const voices = synthesis.getVoices();
    const voice = voices.find((item) => item.lang.toLowerCase() === language.toLowerCase())
      ?? voices.find((item) => item.lang.toLowerCase().startsWith(language.slice(0, 2)));
    if (language === 'kn-IN' && !voice && voices.length) {
      if (explicit) onIssue('noVoice');
      return;
    }
    const current = new SpeechSynthesisUtterance(message);
    utterance = current;
    current.lang = language;
    if (voice) current.voice = voice;
    current.onstart = () => {
      if (utterance === current) onMode('speaking');
    };
    current.onend = () => {
      if (utterance !== current) return;
      utterance = null;
      onMode('active');
    };
    current.onerror = () => {
      if (utterance !== current) return;
      utterance = null;
      onMode('active');
      if (explicit) onIssue('noVoice');
    };
    synthesis.speak(current);
  }
  return { stop, listen, speak };
}
