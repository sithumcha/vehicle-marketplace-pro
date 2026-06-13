import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';
import { MessageSquare, X, Send, ChevronLeft, Building2 } from 'lucide-react';

const ChatWidget = ({ targetAgentId, targetAgentName, isOpen, onClose }) => {
  const { user } = useAuth();
  const { socket, unreadCount, clearUnread } = useChat();
  
  const [activeThread, setActiveThread] = useState(null); // The other user ID
  const [activeThreadName, setActiveThreadName] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  // When opened with a specific target (e.g. from VehicleProfile)
  useEffect(() => {
    if (isOpen && targetAgentId) {
      openThread(targetAgentId, targetAgentName);
    } else if (isOpen) {
      loadConversations();
    }
  }, [isOpen, targetAgentId]);

  // Socket listener for incoming messages
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      // If we are currently looking at this thread, append it
      if (
        (message.sender._id === activeThread || message.sender === activeThread) ||
        (message.sender._id === user._id || message.sender === user._id)
      ) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      } else {
        // Otherwise, reload conversations to show unread count
        loadConversations();
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);
    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
    };
  }, [socket, activeThread, user]);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/chat/conversations');
      setConversations(res.data.conversations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openThread = async (otherUserId, name) => {
    setActiveThread(otherUserId);
    setActiveThreadName(name || 'Chat');
    setLoading(true);
    
    // Join socket room
    if (socket) {
      socket.emit('joinChat', otherUserId);
    }

    try {
      const res = await apiClient.get(`/chat/thread/${otherUserId}`);
      setMessages(res.data.messages || []);
      scrollToBottom();
      
      // If there were unread messages, clear the global notification
      if (unreadCount > 0) clearUnread();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeThread || !socket) return;

    const msgData = {
      receiverId: activeThread,
      content: inputText
    };

    socket.emit('sendMessage', msgData);
    setInputText('');
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const goBackToInbox = () => {
    setActiveThread(null);
    setActiveThreadName('');
    loadConversations();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '360px',
      height: '520px',
      background: 'rgba(10, 15, 26, 0.95)',
      backdropFilter: 'blur(20px)',
      border: '1px solid var(--border-glass)',
      borderRadius: '16px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10000,
      overflow: 'hidden',
      animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid var(--border-glass)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(255,255,255,0.02)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {activeThread && (
            <button onClick={goBackToInbox} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}>
              <ChevronLeft size={20} />
            </button>
          )}
          {!activeThread && <MessageSquare size={18} color="var(--primary)" />}
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: 0, color: '#fff' }}>
            {activeThread ? activeThreadName : 'Messages'}
          </h3>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}>
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* Inbox View */}
        {!activeThread && (
          <div style={{ padding: '12px' }}>
            {loading ? (
              <p style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading...</p>
            ) : conversations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                <MessageSquare size={32} style={{ opacity: 0.5, marginBottom: '12px' }} />
                <p>No messages yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {conversations.map(conv => (
                  <button
                    key={conv.conversationId}
                    onClick={() => openThread(conv.otherUser._id, conv.otherUser.name)}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      borderRadius: '10px',
                      padding: '12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      transition: 'background 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {conv.otherUser.role === 'Agent' && <Building2 size={12} color="var(--primary)" />}
                        {conv.otherUser.name}
                      </span>
                      {conv.unreadCount > 0 && (
                        <span style={{ background: 'var(--primary)', color: '#000', fontSize: '0.7rem', fontWeight: '800', padding: '2px 6px', borderRadius: '10px' }}>
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.lastMessage.content}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Thread View */}
        {activeThread && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px', gap: '12px', background: 'rgba(0,0,0,0.1)' }}>
            {loading ? (
              <p style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading thread...</p>
            ) : (
              <>
                {messages.map((msg, idx) => {
                  const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                  return (
                    <div key={msg._id || idx} style={{
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '80%',
                      background: isMe ? 'var(--primary)' : 'rgba(255,255,255,0.08)',
                      color: isMe ? '#000' : '#fff',
                      padding: '10px 14px',
                      borderRadius: isMe ? '14px 14px 0 14px' : '14px 14px 14px 0',
                      fontSize: '0.85rem',
                      lineHeight: '1.4'
                    }}>
                      {msg.content}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        )}
      </div>

      {/* Input Box */}
      {activeThread && (
        <form onSubmit={sendMessage} style={{
          padding: '12px',
          borderTop: '1px solid var(--border-glass)',
          display: 'flex',
          gap: '8px',
          background: 'rgba(255,255,255,0.02)'
        }}>
          <input
            type="text"
            className="input-field"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{ flex: 1, padding: '10px 12px', fontSize: '0.85rem' }}
          />
          <button type="submit" disabled={!inputText.trim()} style={{
            background: inputText.trim() ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: '8px',
            width: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#000',
            cursor: inputText.trim() ? 'pointer' : 'not-allowed',
            transition: '0.2s'
          }}>
            <Send size={16} color={inputText.trim() ? '#000' : 'rgba(255,255,255,0.3)'} />
          </button>
        </form>
      )}

    </div>
  );
};

export default ChatWidget;
