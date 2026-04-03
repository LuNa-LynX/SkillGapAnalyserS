import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Bot, Send, User } from 'lucide-react';

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/chatbot/history');
      if (res.data.length === 0) {
        // Initial greeting
        setMessages([{ id: 'init', message: "Hi! I'm your AI Mentor. Let me know if you want to do a mock interview or need learning advice.", is_bot: true }]);
      } else {
        setMessages(res.data);
      }
    } catch(e) {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');
    const tempUserMsg = { id: Date.now(), message: userText, is_bot: false };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await axios.post('/chatbot', { message: userText });
      const botMsg = { id: Date.now() + 1, message: res.data.reply, is_bot: true };
      setMessages(prev => [...prev, botMsg]);
    } catch(e) {
      setMessages(prev => [...prev, { id: 'err', message: "Sorry, my servers are currently unreachable.", is_bot: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
      
      {/* Header */}
      <div className="bg-slate-950 border-b border-slate-800 p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30">
          <Bot size={24} className="text-indigo-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold">AI Mentor</h2>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Context-Aware
          </div>
        </div>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={msg.id || i} className={`flex gap-4 ${msg.is_bot ? '' : 'flex-row-reverse'}`}>
            <div className={`w-10 h-10 rounded-full flex shrink-0 items-center justify-center ${msg.is_bot ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-slate-800 text-slate-400'}`}>
              {msg.is_bot ? <Bot size={20} /> : <User size={20} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl p-4 md:text-lg ${msg.is_bot ? 'bg-slate-800 text-slate-200 rounded-tl-sm' : 'bg-indigo-600 text-white rounded-tr-sm shadow-lg shadow-indigo-600/20'}`}>
              {msg.message}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-500/20 border border-indigo-500/30">
               <Bot size={20} className="text-indigo-400 animate-pulse" />
            </div>
            <div className="bg-slate-800 text-slate-400 rounded-2xl rounded-tl-sm p-4 flex gap-1 items-center">
              <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{animationDelay: '0.2s'}}></span>
              <span className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{animationDelay: '0.4s'}}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <form onSubmit={sendMessage} className="flex gap-2 relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Type 'start mock interview' or ask for advice..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-6 pr-16 text-white outline-none focus:border-indigo-500 transition-colors"
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all">
            <Send size={18} />
          </button>
        </form>
      </div>

    </div>
  );
}
