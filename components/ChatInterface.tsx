
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { GeminiService } from '../services/geminiService';

interface ChatInterfaceProps {
  messages: Message[];
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  addTask: (title: string, time: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, addMessage, addTask }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    addMessage({ role: 'user', content: userText });
    setIsLoading(true);

    try {
      const response = await GeminiService.chat(userText);
      
      // Handle potential function calls
      if (response.functionCalls && response.functionCalls.length > 0) {
        for (const call of response.functionCalls) {
          if (call.name === 'send_email') {
            const { recipient, subject, body } = call.args as any;
            addMessage({ 
              role: 'model', 
              content: `Drafted an email to ${recipient}.`,
              type: 'email_draft',
              emailDetails: { to: recipient, subject, body }
            });
          } else if (call.name === 'schedule_task') {
            const { title, time } = call.args as any;
            addTask(title, time);
            addMessage({ 
              role: 'model', 
              content: `Sure, I've scheduled "${title}" for ${time}.`,
              type: 'schedule',
              taskDetails: { title, time }
            });
          }
        }
      } else if (response.text) {
        addMessage({ role: 'model', content: response.text });
      }
    } catch (err) {
      console.error(err);
      addMessage({ role: 'model', content: "I'm sorry, I encountered an error processing that request." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Companion Chat</h1>
          <p className="text-sm text-slate-500">How can I help you today?</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-sm font-medium text-slate-600">Aura Online</span>
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-4">
              <i className="fas fa-hand-sparkles text-3xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome Back!</h2>
            <p className="text-slate-500 max-w-sm">
              I'm Aura, your personal AI assistant. Tell me about your day, ask me to schedule tasks, or generate images.
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white border border-slate-100 text-slate-800'
            }`}>
              <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              
              {/* Special message types */}
              {msg.type === 'email_draft' && msg.emailDetails && (
                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-700">
                  <div className="font-semibold mb-1">Draft details:</div>
                  <div className="opacity-75">To: {msg.emailDetails.to}</div>
                  <div className="opacity-75">Sub: {msg.emailDetails.subject}</div>
                  <div className="mt-2 italic">"{msg.emailDetails.body.substring(0, 100)}..."</div>
                  <button className="mt-3 w-full bg-indigo-600 text-white py-2 rounded-md font-medium hover:bg-indigo-700 transition">
                    Send Now
                  </button>
                </div>
              )}

              {msg.type === 'schedule' && msg.taskDetails && (
                <div className="mt-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100 text-sm text-indigo-800 flex items-center">
                  <i className="fas fa-calendar-check mr-3 text-lg opacity-70"></i>
                  <div>
                    <div className="font-semibold">{msg.taskDetails.title}</div>
                    <div className="text-xs opacity-75">{msg.taskDetails.time}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center space-x-2">
              <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 md:p-8 bg-white border-t border-slate-200">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center space-x-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Aura anything..."
              className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-700 bg-slate-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1.5 w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </form>
        <p className="text-center text-[10px] text-slate-400 mt-3">
          Powered by Gemini 3. Aura remembers your conversations locally to provide better context.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
