import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hi! I'm your AI Auto Assistant. What kind of vehicle are you looking for today?",
      options: ["SUV under $40k", "Fast sports car", "Fuel efficient commuter"]
    }
  ]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Simple NLP Intent Parser
  const parseIntent = (text) => {
    const lower = text.toLowerCase();
    const queryParams = new URLSearchParams();
    let hasFilters = false;

    // Detect Make
    const makes = ['tesla', 'honda', 'toyota', 'ford', 'bmw', 'audi', 'mercedes', 'porsche', 'lexus', 'subaru'];
    makes.forEach(make => {
      if (lower.includes(make)) {
        queryParams.set('make', make.charAt(0).toUpperCase() + make.slice(1));
        hasFilters = true;
      }
    });

    // Detect Body Type
    if (lower.includes('suv')) {
      queryParams.set('bodyType', 'SUV');
      hasFilters = true;
    } else if (lower.includes('truck') || lower.includes('pickup')) {
      queryParams.set('bodyType', 'Truck');
      hasFilters = true;
    } else if (lower.includes('sedan') || lower.includes('commuter')) {
      queryParams.set('bodyType', 'Sedan');
      hasFilters = true;
    } else if (lower.includes('fast') || lower.includes('sport') || lower.includes('coupe')) {
      queryParams.set('bodyType', 'Coupe');
      hasFilters = true;
    }

    // Detect Price (e.g., "under 50k", "< 20000", "under $30,000")
    const priceMatch = lower.match(/(?:under|<)\s*\$?\s*(\d+)(?:k|,\d{3})?/);
    if (priceMatch) {
      let price = parseInt(priceMatch[1], 10);
      if (lower.includes('k') && priceMatch[0].includes('k')) {
        price = price * 1000;
      } else if (price < 1000) {
        price = price * 1000; // Assume they mean thousands if they say "under 50"
      }
      queryParams.set('maxPrice', price.toString());
      hasFilters = true;
    }

    return { hasFilters, searchString: queryParams.toString() };
  };

  const handleSendMessage = (text) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI thinking and responding
    setTimeout(() => {
      const intent = parseIntent(text);
      
      let replyContent = "I couldn't quite understand exactly what you're looking for, but I can show you all our top-rated inventory!";
      let actionBtn = null;

      if (intent.hasFilters) {
        replyContent = "I found some great matches based on what you're looking for! Click below to see them in our marketplace.";
        actionBtn = {
          label: "View Matching Vehicles",
          link: `/search?${intent.searchString}`
        };
      } else {
        actionBtn = {
          label: "Browse All Vehicles",
          link: `/search`
        };
      }

      const aiMsg = { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: replyContent,
        actionBtn: actionBtn
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const handleOptionClick = (option) => {
    handleSendMessage(option);
  };

  const handleActionClick = (link) => {
    setIsOpen(false);
    navigate(link);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
      
      {/* Chat Window */}
      {isOpen && (
        <div className="glass-panel animate-fade-in" style={{ width: '350px', height: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}>
          
          {/* Header */}
          <div style={{ padding: '1rem', background: 'rgba(0, 212, 255, 0.1)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '50%' }}>
                <Bot size={18} color="#000" />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: 'var(--text-primary)' }}>AI Auto Assistant</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>Online</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Message Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', width: '100%' }}>
                <div 
                  style={{ 
                    maxWidth: '85%', 
                    padding: '12px 16px', 
                    borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: msg.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                    color: msg.role === 'user' ? '#000' : 'var(--text-primary)',
                    fontSize: '0.9rem',
                    lineHeight: '1.5',
                    border: msg.role === 'assistant' ? '1px solid rgba(255,255,255,0.1)' : 'none'
                  }}
                >
                  {msg.content}
                </div>

                {/* Option Chips for Initial Message */}
                {msg.options && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                    {msg.options.map((opt, i) => (
                      <button 
                        key={i}
                        onClick={() => handleOptionClick(opt)}
                        style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 12px', borderRadius: '20px', color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease' }}
                        onMouseEnter={(e) => { e.target.style.background = 'var(--primary)'; e.target.style.color = '#000'; }}
                        onMouseLeave={(e) => { e.target.style.background = 'rgba(255,255,255,0.1)'; e.target.style.color = 'var(--text-secondary)'; }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {/* Action Button for Results */}
                {msg.actionBtn && (
                  <button 
                    onClick={() => handleActionClick(msg.actionBtn.link)}
                    className="btn-primary"
                    style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '0.85rem' }}
                  >
                    {msg.actionBtn.label} <ChevronRight size={14} />
                  </button>
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div style={{ display: 'flex', gap: '4px', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', background: 'rgba(255,255,255,0.05)', width: 'fit-content', border: '1px solid rgba(255,255,255,0.1)' }}>
                <span className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></span>
                <span className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite', animationDelay: '0.2s' }}></span>
                <span className="typing-dot" style={{ width: '6px', height: '6px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'pulse 1.5s infinite', animationDelay: '0.4s' }}></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputMessage); }}
              style={{ display: 'flex', gap: '8px' }}
            >
              <input 
                type="text" 
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your dream car..." 
                className="input-field"
                style={{ flex: 1, padding: '10px 14px', fontSize: '0.9rem', borderRadius: '20px' }}
              />
              <button 
                type="submit" 
                disabled={!inputMessage.trim() || isTyping}
                style={{ background: 'var(--primary)', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: inputMessage.trim() && !isTyping ? 'pointer' : 'not-allowed', opacity: inputMessage.trim() && !isTyping ? 1 : 0.5 }}
              >
                <Send size={16} color="#000" style={{ transform: 'translateX(-1px)' }} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FAB Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          width: '60px', 
          height: '60px', 
          borderRadius: '50%', 
          background: 'linear-gradient(135deg, #00d4ff, #005bb5)', 
          border: 'none', 
          boxShadow: '0 10px 25px rgba(0, 212, 255, 0.4)', 
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? <X size={28} color="#fff" /> : <Sparkles size={28} color="#fff" />}
      </button>

      {/* Global CSS for typing animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}} />
    </div>
  );
};

export default AIChatWidget;
