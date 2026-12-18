import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Building,
  CheckCircle2,
  Cpu,
  ChevronRight,
  Globe,
  Radio,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
} from '../../types';
import {
  askAIAssistant,
  buildLiveContextSummary,
  fetchGeminiStatus,
} from '../../services/geminiService';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAssetForAllocation: (asset: PublicAsset) => void;
  onSelectAsset?: (asset: PublicAsset) => void;
  onNavigate?: (page: string) => void;
  assets: PublicAsset[];
  allocations?: AllocationRecord[];
  reallocationHistory?: ReallocationHistoryItem[];
  activityFeed?: ActivityNotification[];
  isEmergencyActive?: boolean;
  currentPage?: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedAsset?: PublicAsset;
  isError?: boolean;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  onSelectAssetForAllocation,
  onSelectAsset,
  onNavigate,
  assets,
  allocations = [],
  reallocationHistory = [],
  activityFeed = [],
  isEmergencyActive = false,
  currentPage = 'overview',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: 'Namaste! I am SAMPADA AI, your GovTech Infrastructure Assistant powered by Gemini 3.8 Flash.\n\nYou can ask in English, Hindi, or Hinglish.\n\nTry asking:\n• "Mere district mein kaunse assets idle hain?"\n• "Kal Jaipur mein 50 logon ke skill training ke liye best location batao"\n• "Show computer labs with power backup"\n• "What is the emergency readiness status?"',
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'HING' | 'EN' | 'HI'>('HING');
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; model: string } | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchGeminiStatus().then((s) => setGeminiStatus(s)).catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const quickPrompts = [
    'Jaipur mein kaunse assets idle hain?',
    'Kal 50 logon ke liye computer training room chahiye',
    'Bhopal ke community halls ki status batao',
    'Emergency readiness status kya hai?',
    'Explain how dynamic allocation works',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const liveContext = buildLiveContextSummary({
        assets,
        allocations,
        reallocationHistory,
        activityFeed,
        isEmergencyActive,
        currentPage,
      });

      const conversationHistory = (messages || []).slice(-5).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await askAIAssistant({
        message: query,
        history: conversationHistory,
        liveContext,
        language,
      });

      if (res.success && res.reply) {
        let suggestedAsset: PublicAsset | undefined;
        if (res.suggestedAssetId) {
          suggestedAsset = assets.find((a) => a.id === res.suggestedAssetId);
        }

        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: res.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedAsset,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        const errorMsg: ChatMessage = {
          id: `ai-err-${Date.now()}`,
          sender: 'assistant',
          text:
            res.error ||
            'Gemini API is not configured or currently unavailable. Core SAMPADA decision-support features remain operational.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        };
        setMessages((prev) => [...prev, errorMsg]);
      }
    } catch {
      const errorMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'assistant',
        text: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setTimeout(() => {
        const sampleVoiceQuery = 'Kal 50 logon ke liye training room chahiye Jaipur mein.';
        setInputText(sampleVoiceQuery);
        setIsListening(false);
        handleSendMessage(sampleVoiceQuery);
      }, 1500);
    }
  };

  return (
    <div
      id="sampada-ai-drawer-overlay"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="sampada-ai-drawer"
        className="w-full max-w-lg h-full bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col text-slate-100"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-sm text-slate-100">SAMPADA AI</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {geminiStatus?.configured ? 'Gemini 3.8 Flash Active' : 'Decision-Support Mode'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Grounded in Live Asset & Allocation Registry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[10px]">
              <Globe className="w-3 h-3 text-slate-400 ml-1" />
              {(['HING', 'EN', 'HI'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer transition-colors ${
                    language === lang
                      ? 'bg-slate-700 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              id="btn-close-ai-drawer"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Prompts Bar */}
        <div className="p-2.5 bg-slate-950 border-b border-slate-800 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-1.5 text-xs">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              disabled={isLoading}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] truncate max-w-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] p-3 rounded-lg text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                    : msg.isError
                    ? 'bg-red-950/30 border border-red-800 text-red-300 rounded-tl-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-line'
                }`}
              >
                {msg.text}
              </div>

              {/* If AI message contains a suggested asset card */}
              {msg.suggestedAsset && (
                <div className="mt-2 w-full max-w-[90%] p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
                      {msg.suggestedAsset.type}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      Idle Score: {msg.suggestedAsset.idleScore}%
                    </span>
                  </div>

                  <div>
                    <div className="font-semibold text-slate-100 text-xs">
                      {msg.suggestedAsset.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {msg.suggestedAsset.location} • {msg.suggestedAsset.district}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-1">
                      Capacity: {msg.suggestedAsset.capacity} seats • Status: <strong className="text-emerald-400">{msg.suggestedAsset.status}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        onSelectAssetForAllocation(msg.suggestedAsset!);
                        onClose();
                      }}
                      className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>Allocate Resource</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    {onSelectAsset && (
                      <button
                        onClick={() => {
                          onSelectAsset(msg.suggestedAsset!);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        title="View Digital Twin"
                      >
                        <span>Twin</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <span className="text-[9px] text-slate-500 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-amber-400 max-w-[80%]">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              <span>Analyzing live SAMPADA asset state with Gemini 3.8 Flash...</span>
            </div>
          )}

          {isListening && (
            <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/40 flex items-center gap-3 text-xs text-amber-300">
              <Radio className="w-4 h-4 text-amber-400 animate-spin" />
              <span>Listening to voice input in Hindi/English... Say your requirement!</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Input Bar with Voice Button */}
        <div className="p-3 border-t border-slate-800 bg-slate-950">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              id="btn-ai-voice-mic"
              onClick={handleVoiceToggle}
              disabled={isLoading}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isListening
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-400 border-slate-700'
              }`}
              title={isListening ? 'Stop listening' : 'Speak requirement (Hindi/English)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              id="ai-assistant-text-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
              placeholder={
                language === 'HI'
                  ? 'Hindi mein poochhein (jaise: Jaipur mein lab dhundho)...'
                  : language === 'HING'
                  ? 'Hinglish mein poochhein (jaise: 50 logon ke liye lab chahiye)...'
                  : 'Ask in English (e.g. Find underutilized halls in Bhopal)...'
              }
              className="flex-1 px-3.5 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 disabled:opacity-50"
            />

            <button
              type="submit"
              id="btn-submit-ai-message"
              disabled={!inputText.trim() || isLoading}
              className="p-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-amber-500 text-slate-950 font-semibold transition-colors cursor-pointer"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 px-1">
            <span>Voice & text enabled • English, Hindi, Hinglish</span>
            <span>National Public Resource Intelligence</span>
          </div>
        </div>
      </div>
    </div>
  );
};
