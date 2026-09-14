import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, User, Bot, AlertTriangle, RefreshCw } from 'lucide-react';

const QA_RULES = [
  {
    keywords: ["melanoma"],
    response: "Melanoma is a serious form of skin cancer that begins in cells known as melanocytes. Early detection is critical. Disclaimer: Please consult a certified dermatologist for any suspicious moles."
  },
  {
    keywords: ["sun", "spf", "sun protection"],
    response: "For effective sun protection, use a broad-spectrum sunscreen with an SPF of at least 30, reapply every two hours, and seek shade during peak sun hours (10 AM - 4 PM). Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["biopsy"],
    response: "A skin biopsy is a simple procedure where a doctor removes a small sample of skin for testing to diagnose skin conditions or diseases. Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["doctor", "dermatologist", "appointment"],
    response: "If you notice a spot that is changing, bleeding, or looks different from others, you should schedule an appointment with a doctor immediately. Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["brown skin", "dark skin", "melanin"],
    response: "While individuals with darker skin tones have more melanin, which offers some natural protection, skin cancer can still occur (often in less sun-exposed areas like palms or soles). Sunscreen is still recommended! Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["explain my diagnosis", "diagnosis"],
    response: "Your Healora scan provides a preliminary probabilistic assessment of your skin lesion based on visual patterns. It is NOT a definitive diagnosis. Always have a medical professional evaluate the lesion physically. Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["abcde", "abcde rule"],
    response: "The ABCDE rule helps identify potential melanomas: Asymmetry, Border irregularity, Color variations, Diameter over 6mm, and Evolving shape or size over time. Disclaimer: Consult a certified dermatologist."
  },
  {
    keywords: ["ok", "thank", "got it", "understood", "thanks"],
    response: "You're welcome! Feel free to ask about any symptoms, sun protection, or upload a lesion image to begin triaging."
  },
  {
    keywords: ["hi", "hello", "hey", "greetings"],
    response: "Hello! I am Healora's clinical triage assistant. How can I help you navigate your skin health today?"
  }
];

export default function ClinicalChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hello! I am the Healora AI Health Assistant. How can I help you understand your skin health today?' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const [isLoading, setIsLoading] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isLoading]);

  const handleSend = async (text) => {
    const query = typeof text === 'string' ? text : input;
    if (!query.trim() || isLoading) return;

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: query }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('https://healora-clinical-ai-2.onrender.com/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query, language: 'en' })
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      
      setMessages(prev => [...prev, { type: 'bot', text: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { type: 'bot', text: 'Our clinical triage assistant is temporarily busy. For suspicious lesions, please schedule a clinical consultation.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      { type: 'bot', text: 'Hello! I am the Healora AI Health Assistant. How can I help you understand your skin health today?' }
    ]);
  };

  const quickPrompts = [
    'Explain my diagnosis',
    'What is the ABCDE rule?',
    'Sun protection tips for brown skin'
  ];

  const suggestedChips = [
    'Check Melanin Risk',
    'When to see a doctor?'
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 p-4 bg-blue-600 text-white rounded-full shadow-2xl hover:bg-blue-700 transition-transform ${isOpen ? 'scale-0' : 'scale-100'} cursor-pointer flex items-center justify-center group`}
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute right-full mr-4 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none">
          Ask Healora AI
        </span>
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-6 right-6 z-50 w-[350px] h-[550px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col transition-all duration-300 transform origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
        
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 rounded-t-2xl flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            <div>
              <h3 className="text-sm font-bold">Healora AI Assistant</h3>
              <p className="text-[10px] text-blue-100">Clinical Demo Agent</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={clearChat} title="Reset Chat" className="text-blue-100 hover:text-white p-1 rounded-lg hover:bg-blue-700 transition cursor-pointer">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={() => setIsOpen(false)} className="text-blue-100 hover:text-white p-1 rounded-lg hover:bg-blue-700 transition cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-slate-50 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${msg.type === 'user' ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-700'}`}>
                {msg.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${msg.type === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                {msg.text}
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
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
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
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          <span className="text-[9px] text-rose-700 font-semibold uppercase tracking-wider">Consult a certified dermatologist.</span>
        </div>

        {/* Suggested Chips */}
        {messages.length > 1 && (
          <div className="px-3 pt-2 pb-1 bg-white flex items-center gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
            {suggestedChips.map((chip, i) => (
              <button
                key={i}
                onClick={() => handleSend(chip)}
                disabled={isLoading}
                className="whitespace-nowrap text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 px-2.5 py-1 rounded-full transition cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="p-3 bg-white rounded-b-2xl flex items-center gap-2 flex-shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={isLoading ? "AI is typing..." : "Type a clinical question..."}
            className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-50"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </>
  );
}
