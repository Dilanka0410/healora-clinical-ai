import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, User, Bot, AlertTriangle, RefreshCw, Play, Sparkles, Mic, MicOff, Volume2, Square } from 'lucide-react';

import { API_BASE_URL } from './data/clinicalData';
const CHAT_API_URL = `${API_BASE_URL}/chat`;
const TTS_API_URL = `${API_BASE_URL}/tts`;

const SPEECH_LOCALES = {
  si: 'si-LK',
  ta: 'ta-LK',
  en: 'en-US'
};

const CHAT_I18N = {
  en: {
    fabLabel: 'Ask Healora AI',
    title: 'Healora AI Assistant',
    subtitle: 'Clinical Triage Agent',
    welcome: 'Hello! I am the Healora Clinical AI Assistant. Ask me about your skin health or upload a dermoscopy scan in Diagnostic Intake for personalized context.',
    placeholder: 'Type a clinical question...',
    loadingPlaceholder: 'AI is analyzing...',
    listeningPlaceholder: 'Listening... speak now',
    listeningIndicator: 'Listening... Tap Mic to Stop',
    voiceStartLabel: 'Start voice input',
    voiceStopLabel: 'Stop voice input',
    voiceUnsupported: 'Voice input is not supported in this browser. Please try Chrome or Edge, or type your question.',
    voiceDenied: 'Microphone permission was denied. Please allow microphone access in your browser settings.',
    voiceError: 'Could not capture speech clearly. Please try again.',
    listenLabel: 'Listen',
    stopListenLabel: 'Stop',
    loadingAudioLabel: 'Loading...',
    ttsUnsupported: 'Text-to-speech is not supported in this browser.',
    disclaimer: 'Dermatologist / biopsy required for definitive diagnosis.',
    watchDemo: 'Watch Demo Walkthrough',
    scanLinked: 'Scan context linked',
    quickPrompts: [
      'Explain my diagnosis',
      'What is the ABCDE rule?',
      'Sun protection tips for brown skin'
    ],
    suggestedChips: [
      'When to see a doctor?',
      'Should I upload a scan?'
    ],
    unreachableError: `Cannot reach the Healora backend (${API_BASE_URL}). Please make sure the FastAPI server is running, and consult a board-certified dermatologist for urgent evaluations.`,
    serverError: 'The Healora AI service returned an unexpected error. Please try again shortly or consult a certified dermatologist.'
  },
  si: {
    fabLabel: 'Healora AI අසන්න',
    title: 'Healora AI සහායක',
    subtitle: 'සායනික වර්ගීකරණ සහායක',
    welcome: 'ආයුබෝවන්! මම Healora සායනික AI සහායකයායි. සමේ සෞඛ්‍යය ගැන විමසන්න හෝ Diagnostic Intake කොටසේ සමේ ඡායාරූපයක් උඩුගත කරන්න.',
    placeholder: 'ඔබේ ප්‍රශ්නය ඇතුළත් කරන්න...',
    loadingPlaceholder: 'AI පිළිතුර සකසමින් පවතී...',
    listeningPlaceholder: 'සවන් දෙමින් පවතී... දැන් කතා කරන්න',
    listeningIndicator: 'සවන් දෙමින් පවතී... නැවැත්වීමට Mic ඔබන්න',
    voiceStartLabel: 'හඬින් ප්‍රශ්නය අසන්න',
    voiceStopLabel: 'හඬ පටිගත කිරීම නවතන්න',
    voiceUnsupported: 'මෙම බ්‍රව්සරයේ හඬ ආදානය (Voice Input) සඳහා සහාය නොදක්වයි. Chrome හෝ Edge භාවිත කරන්න.',
    voiceDenied: 'මයික්‍රෆෝන අවසරය ප්‍රතික්ෂේප විය. බ්‍රව්සර් සැකසුම් වලින් මයික්‍රෆෝනයට අවසර දෙන්න.',
    voiceError: 'හඬ පැහැදිලිව හඳුනාගත නොහැකි විය. නැවත උත්සාහ කරන්න.',
    listenLabel: 'අසන්න',
    stopListenLabel: 'නවත්වන්න',
    loadingAudioLabel: 'සකසමින්...',
    ttsUnsupported: 'මෙම බ්‍රව්සරයේ හඬින් කියවීමේ පහසුකම සඳහා සහාය නොදක්වයි.',
    disclaimer: 'ස්ථිර රෝග විනිශ්චය සඳහා චර්ම රෝග වෛද්‍යවරයෙකු / Biopsy පරීක්ෂාව අවශ්‍ය වේ.',
    watchDemo: 'වීඩියෝ මගපෙන්වීම බලන්න',
    scanLinked: 'ස්කෑන් ප්‍රතිඵලය සම්බන්ධ කර ඇත',
    quickPrompts: [
      'මගේ රෝග විනිශ්චය පැහැදිලි කරන්න',
      'ABCDE නීතිය යනු කුමක්ද?',
      'දුඹුරු සම සඳහා හිරු ආරක්ෂණ උපදෙස්'
    ],
    suggestedChips: [
      'වෛද්‍යවරයෙකු හමුවිය යුත්තේ කවදාද?',
      'මම ස්කෑන් එකක් උඩුගත කළ යුතුද?'
    ],
    unreachableError: `Healora සේවාදායකය (${API_BASE_URL}) වෙත සම්බන්ධ විය නොහැක. කරුණාකර FastAPI backend සේවාව ක්‍රියාත්මක බව තහවුරු කර ගන්න.`,
    serverError: 'Healora AI සේවාවෙන් දෝෂයක් ඇති විය. කරුණාකර මොහොතකින් නැවත උත්සාහ කරන්න.'
  },
  ta: {
    fabLabel: 'Healora AI-யிடம் கேளுங்கள்',
    title: 'Healora AI உதவியாளர்',
    subtitle: 'மருத்துவ வகைப்படுத்தல் உதவியாளர்',
    welcome: 'வணக்கம்! நான் Healora மருத்துவ AI உதவியாளர். தோல் ஆரோக்கியம் குறித்துக் கேளுங்கள் அல்லது Diagnostic Intake பகுதியில் தோல் புகைப்படத்தைப் பதிவேற்றுங்கள்.',
    placeholder: 'உங்கள் கேள்வியைத் தட்டச்சு செய்யவும்...',
    loadingPlaceholder: 'AI பதிலளிக்கிறது...',
    listeningPlaceholder: 'கேட்டுக்கொண்டிருக்கிறது... இப்போது பேசுங்கள்',
    listeningIndicator: 'கேட்டுக்கொண்டிருக்கிறது... நிறுத்த Mic-ஐ அழுத்தவும்',
    voiceStartLabel: 'குரல் உள்ளீட்டைத் தொடங்கு',
    voiceStopLabel: 'குரல் பதிவை நிறுத்து',
    voiceUnsupported: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. Chrome அல்லது Edge-ஐப் பயன்படுத்தவும்.',
    voiceDenied: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் மைக்ரோஃபோனை அனுமதிக்கவும்.',
    voiceError: 'குரலைத் தெளிவாகப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    listenLabel: 'கேளுங்கள்',
    stopListenLabel: 'நிறுத்து',
    loadingAudioLabel: 'ஏற்றுகிறது...',
    ttsUnsupported: 'இந்த உலாவியில் குரல் வாசிப்பு வசதி ஆதரிக்கப்படவில்லை.',
    disclaimer: 'உறுதியான நோயறிதலுக்கு தோல் மருத்துவர் / பயாப்ஸி அவசியம்.',
    watchDemo: 'டெமோ வீடியோவைப் பார்க்கவும்',
    scanLinked: 'ஸ்கேன் தகவல் இணைக்கப்பட்டது',
    quickPrompts: [
      'எனது பரிசோதனை முடிவை விளக்கவும்',
      'ABCDE விதி என்றால் என்ன?',
      'பழுப்பு நிற தோலுக்கான சூரிய பாதுகாப்பு'
    ],
    suggestedChips: [
      'மருத்துவரை எப்போது பார்க்க வேண்டும்?',
      'ஸ்கேன் பதிவேற்ற வேண்டுமா?'
    ],
    unreachableError: `Healora பின்புல சேவையகத்தை (${API_BASE_URL}) அணுக முடியவில்லை. FastAPI சேவையகம் இயங்குகிறதா எனச் சரிபார்க்கவும்.`,
    serverError: 'Healora AI சேவையில் எதிர்பாராத பிழை ஏற்பட்டது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'
  }
};

function formatScanContext(scanResult) {
  if (!scanResult || !scanResult.prediction) return '';
  const { prediction, class_probabilities } = scanResult;
  const clinicalMessage = prediction.clinical_message || scanResult.clinical_message || '';
  const confidenceNote = prediction.confidence_note || scanResult.confidence_note || '';
  const secondaryRef = prediction.secondary_reference || scanResult.secondary_reference || null;
  const topDiffs = Array.isArray(class_probabilities)
    ? class_probabilities
        .slice(0, 3)
        .map((c) => `${c.label} (${c.code}): ${c.probability}%`)
        .join(', ')
    : '';

  return [
    `Primary Classification: ${prediction.diagnosis} (${prediction.code})`,
    `Risk Level: ${prediction.risk_level}`,
    `Confidence: ${prediction.confidence}%`,
    confidenceNote ? `Confidence Note: ${confidenceNote}` : '',
    `Inconclusive: ${prediction.is_inconclusive ? 'Yes' : 'No'}`,
    secondaryRef
      ? `Secondary Reference: ${secondaryRef.diagnosis} (${secondaryRef.code}) ${secondaryRef.confidence}%`
      : '',
    clinicalMessage ? `Clinical Guidance Note: ${clinicalMessage}` : '',
    topDiffs ? `Top Differential Probabilities: ${topDiffs}` : ''
  ]
    .filter(Boolean)
    .join(' | ');
}

export default function ClinicalChatbot({
  lang = 'en',
  scanResult = null,
  onOpenVideo,
  isOpen: controlledIsOpen,
  onOpenChange,
}) {
  const [chatLang, setChatLang] = useState(lang || 'en');
  const ui = CHAT_I18N[chatLang] || CHAT_I18N.en;

  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = typeof controlledIsOpen === 'boolean' ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (next) => {
    const value = typeof next === 'function' ? next(isOpen) : next;
    if (typeof onOpenChange === 'function') {
      onOpenChange(value);
    } else {
      setInternalIsOpen(value);
    }
  };
  const [messages, setMessages] = useState([
    { type: 'bot', text: ui.welcome }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsLoadingMsgIdx, setTtsLoadingMsgIdx] = useState(null);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState(null);
  const [voiceToast, setVoiceToast] = useState('');
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const userStoppedRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);
  const ttsRequestIdRef = useRef(0);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const SpeechSynthesisAPI =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;

  const stopSpeechSynthesis = () => {
    ttsRequestIdRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {
        // ignore audio cleanup error
      }
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      try {
        URL.revokeObjectURL(audioUrlRef.current);
      } catch {
        // ignore revoke error
      }
      audioUrlRef.current = null;
    }
    if (SpeechSynthesisAPI) {
      try {
        SpeechSynthesisAPI.cancel();
      } catch {
        // ignore synthesis cancel error
      }
    }
    setTtsLoadingMsgIdx(null);
    setSpeakingMsgIdx(null);
  };

  const stopVoiceInput = () => {
    userStoppedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
        recognitionRef.current = null;
      }
    } else {
      setIsListening(false);
    }
  };

  useEffect(() => {
    setChatLang(lang || 'en');
  }, [lang]);

  useEffect(() => {
    if (!voiceToast) return;
    const timer = setTimeout(() => setVoiceToast(''), 4000);
    return () => clearTimeout(timer);
  }, [voiceToast]);

  useEffect(() => {
    if (!isOpen && (isListening || recognitionRef.current)) {
      stopVoiceInput();
    }
  }, [isOpen, isListening]);

  useEffect(() => {
    return () => {
      userStoppedRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
        recognitionRef.current = null;
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = '';
        } catch {
          // ignore cleanup errors
        }
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        try {
          URL.revokeObjectURL(audioUrlRef.current);
        } catch {
          // ignore cleanup errors
        }
        audioUrlRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].type === 'bot' && !prev[0].isError) {
        return [{ type: 'bot', text: ui.welcome }];
      }
      return prev;
    });
  }, [chatLang, ui.welcome]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isLoading]);

  const handleSend = async (text) => {
    const query = (typeof text === 'string' ? text : input).trim();
    if (!query || isLoading) return;

    if (isListening || recognitionRef.current) {
      stopVoiceInput();
    }
    finalTranscriptRef.current = '';
    interimTranscriptRef.current = '';

    const historyPayload = messages
      .filter((m) => !m.isError)
      .slice(-10)
      .map((m) => ({
        role: m.type === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

    if (/[\u0D80-\u0DFF]/.test(query)) {
      setChatLang('si');
    } else if (/[\u0B80-\u0BFF]/.test(query)) {
      setChatLang('ta');
    }

    setMessages((prev) => [...prev, { type: 'user', text: query }]);
    setInput('');
    setIsLoading(true);

    const scanContext = formatScanContext(scanResult);

    try {
      const res = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language: chatLang || 'en',
          scan_context: scanContext,
          history: historyPayload
        })
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        const detail = data?.detail || data?.error || ui.serverError;
        setMessages((prev) => [
          ...prev,
          { type: 'bot', isError: true, text: `Error (${res.status}): ${detail}` }
        ]);
        return;
      }

      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
        setMessages((prev) => [
          ...prev,
          { type: 'bot', isError: true, text: ui.serverError }
        ]);
        return;
      }

      setMessages((prev) => [...prev, { type: 'bot', text: data.reply }]);
    } catch (err) {
      const isNetworkError =
        err instanceof TypeError ||
        /failed to fetch|networkerror|load failed|connection refused/i.test(err?.message || '');

      setMessages((prev) => [
        ...prev,
        {
          type: 'bot',
          isError: true,
          text: isNetworkError
            ? ui.unreachableError
            : `${ui.serverError} (${err?.message || 'Unknown error'})`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    stopSpeechSynthesis();
    setMessages([{ type: 'bot', text: ui.welcome }]);
  };

  const speakWithBrowserFallback = (msgText, idx, activeLang) => {
    if (!SpeechSynthesisAPI || typeof SpeechSynthesisUtterance === 'undefined') {
      setVoiceToast(ui.ttsUnsupported);
      return;
    }

    try {
      SpeechSynthesisAPI.cancel();
    } catch {
      // ignore cancel errors
    }

    const targetLocale = /[\u0D80-\u0DFF]/.test(msgText)
      ? 'si-LK'
      : /[\u0B80-\u0BFF]/.test(msgText)
        ? 'ta-LK'
        : SPEECH_LOCALES[activeLang] || 'en-US';

    const utterance = new SpeechSynthesisUtterance(msgText);
    utterance.lang = targetLocale;
    utterance.rate = 0.95;

    const voices = typeof SpeechSynthesisAPI.getVoices === 'function' ? SpeechSynthesisAPI.getVoices() : [];
    const matchedVoice =
      voices.find((v) => v.lang?.toLowerCase() === targetLocale.toLowerCase()) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith(targetLocale.split('-')[0].toLowerCase()));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => {
      setSpeakingMsgIdx((curr) => (curr === idx ? null : curr));
    };
    utterance.onerror = () => {
      setSpeakingMsgIdx((curr) => (curr === idx ? null : curr));
    };

    setSpeakingMsgIdx(idx);
    SpeechSynthesisAPI.speak(utterance);
  };

  const toggleSpeakMessage = async (msgText, idx) => {
    const isCurrentlyActive = speakingMsgIdx === idx || ttsLoadingMsgIdx === idx;
    stopSpeechSynthesis();
    if (isCurrentlyActive) {
      return;
    }

    const reqId = ttsRequestIdRef.current;
    const activeLang = /[\u0D80-\u0DFF]/.test(msgText)
      ? 'si'
      : /[\u0B80-\u0BFF]/.test(msgText)
        ? 'ta'
        : chatLang || lang || 'en';

    setTtsLoadingMsgIdx(idx);

    try {
      const res = await fetch(TTS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msgText, lang: activeLang }),
      });

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const audioBlob = await res.blob();
      if (ttsRequestIdRef.current !== reqId) {
        return;
      }

      const objectUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(objectUrl);
      audioUrlRef.current = objectUrl;
      audioRef.current = audio;

      const cleanupAudio = () => {
        if (audioUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          audioUrlRef.current = null;
        }
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        setSpeakingMsgIdx((curr) => (curr === idx ? null : curr));
      };

      audio.onended = cleanupAudio;
      audio.onerror = cleanupAudio;

      setTtsLoadingMsgIdx(null);
      setSpeakingMsgIdx(idx);
      await audio.play();
    } catch {
      if (ttsRequestIdRef.current !== reqId) {
        return;
      }
      setTtsLoadingMsgIdx(null);
      speakWithBrowserFallback(msgText, idx, activeLang);
    }
  };

  const toggleVoiceInput = () => {
    if (isLoading) return;

    if (!SpeechRecognitionAPI) {
      setVoiceToast(ui.voiceUnsupported);
      return;
    }

    if (isListening && recognitionRef.current) {
      stopVoiceInput();
      return;
    }

    const activeLang = chatLang || lang || 'en';
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = SPEECH_LOCALES[activeLang] || 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    userStoppedRef.current = false;
    finalTranscriptRef.current = input.trim();
    interimTranscriptRef.current = '';
    let consecutiveErrors = 0;

    recognition.onstart = () => {
      setVoiceToast('');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      consecutiveErrors = 0;
      let interimTranscript = '';
      const startIndex = typeof event.resultIndex === 'number' ? event.resultIndex : 0;

      for (let i = startIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = (result?.[0]?.transcript || '').trim();
        if (!transcript) continue;

        if (result.isFinal) {
          finalTranscriptRef.current = finalTranscriptRef.current
            ? `${finalTranscriptRef.current} ${transcript}`
            : transcript;
        } else {
          interimTranscript = interimTranscript
            ? `${interimTranscript} ${transcript}`
            : transcript;
        }
      }

      interimTranscriptRef.current = interimTranscript;
      const combined = [finalTranscriptRef.current, interimTranscript]
        .filter(Boolean)
        .join(' ');
      setInput(combined);
    };

    recognition.onerror = (event) => {
      const error = event?.error;

      if (error === 'no-speech' && !userStoppedRef.current) {
        return;
      }

      if (error === 'not-allowed' || error === 'service-not-allowed') {
        userStoppedRef.current = true;
        setIsListening(false);
        recognitionRef.current = null;
        setVoiceToast(ui.voiceDenied);
        return;
      }

      if (error === 'aborted') {
        if (userStoppedRef.current) {
          setIsListening(false);
          recognitionRef.current = null;
        }
        return;
      }

      if (!userStoppedRef.current) {
        consecutiveErrors += 1;
        setVoiceToast(ui.voiceError);
        if (consecutiveErrors >= 3) {
          userStoppedRef.current = true;
        }
      }
    };

    recognition.onend = () => {
      if (interimTranscriptRef.current) {
        finalTranscriptRef.current = finalTranscriptRef.current
          ? `${finalTranscriptRef.current} ${interimTranscriptRef.current}`
          : interimTranscriptRef.current;
        interimTranscriptRef.current = '';
        setInput(finalTranscriptRef.current);
      }

      if (!userStoppedRef.current && recognitionRef.current === recognition) {
        try {
          recognition.start();
          return;
        } catch {
          // Stop cleanly if the browser rejects restarting recognition
        }
      }

      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      userStoppedRef.current = true;
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceToast(ui.voiceError);
    }
  };

  const hasScanContext = Boolean(scanResult && scanResult.prediction);

  return (
    <>
      {/* Floating Action Button: bottom-20 right-4 on mobile, bottom-6 right-6 on desktop */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={ui.fabLabel}
        className={`fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 min-w-[52px] min-h-[52px] p-3.5 md:p-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-full shadow-2xl border-2 border-white/80 hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 ${
          isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
        } cursor-pointer flex items-center justify-center group`}
      >
        <MessageCircle className="w-6 h-6" />
        <span className="hidden md:block absolute right-full mr-3 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-lg">
          {ui.fabLabel}
        </span>
      </button>

      {/* Full-Height Mobile Bottom Sheet (<768px) / Floating Corner Window (>=768px) */}
      {isOpen && (
        <div className="fixed inset-0 md:inset-auto md:bottom-6 md:right-6 z-50 flex flex-col justify-end md:block md:w-[400px] md:h-[560px] md:max-h-[82vh]">
          <div
            className="md:hidden fixed inset-0 bg-slate-900/55 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />

          <div className="relative w-full h-[88vh] max-h-[88vh] md:h-full md:max-h-full bg-white rounded-t-3xl md:rounded-2xl shadow-2xl border-t md:border border-slate-200 flex flex-col overflow-hidden">
            {/* Sheet Drag Handle (Mobile only) */}
            <div className="md:hidden w-full bg-blue-600 pt-2 flex justify-center flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/40" />
            </div>

            {/* Header */}
            <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">{ui.title}</h3>
                  <p className="text-[10px] text-blue-100">{ui.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {typeof onOpenVideo === 'function' && (
                  <button
                    type="button"
                    onClick={onOpenVideo}
                    title={ui.watchDemo}
                    className="text-blue-100 hover:text-white p-1.5 rounded-lg hover:bg-blue-700 transition cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearChat}
                  title="Reset Chat"
                  className="text-blue-100 hover:text-white p-1.5 rounded-lg hover:bg-blue-700 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeechSynthesis();
                    setIsOpen(false);
                  }}
                  title="Close Chat"
                  className="text-blue-100 hover:text-white p-1.5 rounded-lg hover:bg-blue-700 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* In-Widget Language Selector (English / Sinhala / Tamil) */}
            <div className="px-3.5 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between gap-1 flex-shrink-0">
              <span className="text-[10px] font-bold text-blue-800">Language / භාෂාව / மொழி:</span>
              <div className="flex items-center gap-1">
                {[
                  { code: 'en', label: 'English' },
                  { code: 'si', label: 'සිංහල' },
                  { code: 'ta', label: 'தமிழ்' }
                ].map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      if (isListening || recognitionRef.current) {
                        stopVoiceInput();
                      }
                      stopSpeechSynthesis();
                      setChatLang(item.code);
                    }}
                    disabled={isLoading}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition cursor-pointer disabled:opacity-50 ${
                      chatLang === item.code
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Scan Context Indicator */}
            {hasScanContext && (
              <div className="px-4 py-1.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-1.5 flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="text-[10px] text-emerald-800 font-semibold truncate">
                  {ui.scanLinked}: {scanResult.prediction.diagnosis} ({scanResult.prediction.confidence}%)
                </span>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-slate-50 space-y-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.type === 'user'
                      ? 'bg-blue-100 text-blue-700'
                      : msg.isError
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-200 text-slate-700'
                  }`}>
                    {msg.type === 'user'
                      ? <User className="w-4 h-4" />
                      : msg.isError
                        ? <AlertTriangle className="w-4 h-4" />
                        : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : msg.isError
                        ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-tl-none shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.type === 'bot' && (
                      <div className="mt-2 pt-1.5 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => toggleSpeakMessage(msg.text, idx)}
                          aria-label={
                            ttsLoadingMsgIdx === idx
                              ? ui.loadingAudioLabel
                              : speakingMsgIdx === idx
                                ? ui.stopListenLabel
                                : ui.listenLabel
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                            ttsLoadingMsgIdx === idx || speakingMsgIdx === idx
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border-slate-200'
                          }`}
                        >
                          {ttsLoadingMsgIdx === idx ? (
                            <>
                              <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                              <span>{ui.loadingAudioLabel}</span>
                            </>
                          ) : speakingMsgIdx === idx ? (
                            <>
                              <Square className="w-2.5 h-2.5 fill-current" />
                              <span>{ui.stopListenLabel}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>{ui.listenLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-2 flex-row">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 bg-slate-200 text-slate-700">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-3 rounded-2xl text-xs leading-relaxed bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            {messages.length === 1 && (
              <div className="px-4 pb-2 bg-slate-50 flex flex-col gap-1.5 flex-shrink-0">
                {ui.quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    disabled={isLoading}
                    className="text-left text-[11px] bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 p-2 rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Disclaimer */}
            <div className="px-4 py-2 bg-rose-50 border-t border-b border-rose-100 flex items-center gap-1.5 flex-shrink-0">
              <AlertTriangle className="w-3 h-3 text-rose-600 flex-shrink-0" />
              <span className="text-[9px] text-rose-700 font-semibold tracking-wide">{ui.disclaimer}</span>
            </div>

            {/* Suggested Chips */}
            {messages.length > 1 && (
              <div className="px-3 pt-2 pb-1 bg-white flex items-center gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
                {ui.suggestedChips.map((chip, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSend(chip)}
                    disabled={isLoading}
                    className="whitespace-nowrap text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 px-2.5 py-1 rounded-full transition cursor-pointer disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Voice Toast / Unsupported Browser Notice */}
            {voiceToast && (
              <div className="mx-3 mt-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center justify-between gap-2 flex-shrink-0">
                <span className="leading-snug">{voiceToast}</span>
                <button
                  type="button"
                  onClick={() => setVoiceToast('')}
                  aria-label="Dismiss voice notice"
                  className="text-amber-700 hover:text-amber-950 p-0.5 rounded cursor-pointer flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Active Voice Recording Indicator */}
            {isListening && (
              <div
                role="status"
                aria-live="polite"
                className="mx-3 mt-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center justify-between gap-2 flex-shrink-0 animate-pulse"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600" />
                  </span>
                  <span className="truncate">{ui.listeningIndicator}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 flex-shrink-0">
                  {SPEECH_LOCALES[chatLang || lang || 'en'] || 'en-US'}
                </span>
              </div>
            )}

            {/* Input Area */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isListening || recognitionRef.current) {
                  stopVoiceInput();
                }
                handleSend();
              }}
              className="p-3 bg-white flex items-center gap-2 flex-shrink-0 border-t border-slate-100"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setInput(nextValue);
                  if (isListening) {
                    finalTranscriptRef.current = nextValue;
                    interimTranscriptRef.current = '';
                  }
                }}
                disabled={isLoading}
                placeholder={
                  isLoading
                    ? ui.loadingPlaceholder
                    : isListening
                      ? ui.listeningPlaceholder
                      : ui.placeholder
                }
                className="min-w-0 flex-1 min-h-[44px] bg-slate-100 border-none rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-50"
              />
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={isLoading}
                title={
                  !SpeechRecognitionAPI
                    ? ui.voiceUnsupported
                    : isListening
                      ? ui.voiceStopLabel
                      : `${ui.voiceStartLabel} (${SPEECH_LOCALES[chatLang || lang || 'en'] || 'en-US'})`
                }
                aria-label={isListening ? ui.voiceStopLabel : ui.voiceStartLabel}
                className={`relative min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-full transition cursor-pointer flex-shrink-0 disabled:opacity-50 ${
                  isListening
                    ? 'bg-rose-600 text-white ring-4 ring-rose-200 animate-pulse'
                    : !SpeechRecognitionAPI
                      ? 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                {isListening && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white animate-ping" />
                )}
                {!SpeechRecognitionAPI ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
