
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ProjectState } from '../types';
import { gemini } from '../services/geminiService';

interface ChatInterfaceProps {
  projectState: ProjectState;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ projectState, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    const context = `
      [Current Project Context]
      Project: ${projectState.projectName || 'Carnival Attraction'}
      Ride Name: ${projectState.rideName || 'Unnamed'}
      Materials: ${projectState.materials.map(m => `${m.quantity}x ${m.name}`).join(', ') || 'None'}
      Budget: $${projectState.usedBudget} / $${projectState.budget}
      Simple Machines: ${projectState.simpleMachines.join(', ') || 'None'}
      ---
      Student says: ${userMessage}
    `;

    const response = await gemini.sendMessage(context);
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setIsLoading(false);
  };

  // Helper to render bold text from ** markdown
  const renderMessageText = (text: string) => {
    // Split by receipt keyword first
    const parts = text.split(/(DESIGNER RECEIPT[:\-\s]*)/i);
    
    return parts.map((part, idx) => {
      if (part.toLowerCase().includes('designer receipt')) {
        return <span key={idx} className="block font-black text-blue-600 uppercase mt-2 mb-1 border-b border-blue-200">PROJECT RECEIPT</span>;
      }

      // Handle Bold logic: **text**
      const boldParts = part.split(/\*\*(.*?)\*\*/g);
      return (
        <React.Fragment key={idx}>
          {boldParts.map((subPart, subIdx) => {
            if (subIdx % 2 === 1) {
              return <strong key={subIdx} className="font-bold text-blue-900">{subPart}</strong>;
            }
            return subPart;
          })}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg flex flex-col h-full overflow-hidden border-4 border-blue-600">
      {/* Header */}
      <div className="bg-blue-600 p-3 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-blue-600 text-xl shadow-inner rotate-3">
            <i className="fas fa-pencil-ruler"></i>
          </div>
          <div>
            <h3 className="font-bold ninja-font text-xl leading-none">Architect Sensei</h3>
            <p className="text-[10px] opacity-90 uppercase tracking-tighter">Carnival Designers HQ</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
          <span className="text-[10px] font-bold">READY</span>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] bg-gray-50"
      >
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] p-3 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border-l-4 border-blue-500 rounded-tl-none'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {renderMessageText(msg.text)}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl border flex gap-1 shadow-sm">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-200">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share your engineering ideas with Sensei..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm shadow-inner"
          />
          <button 
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg"
          >
            <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
