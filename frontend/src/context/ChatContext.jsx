import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Widget UI State
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [chatTargetId, setChatTargetId] = useState(null);
  const [chatTargetName, setChatTargetName] = useState(null);

  useEffect(() => {
    let newSocket;

    if (user) {
      const token = localStorage.getItem('token');
      newSocket = io('http://localhost:5000', {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('Connected to Chat Server');
      });

      newSocket.on('newMessageNotification', (message) => {
        // Increment global unread count if we aren't currently in that chat
        // For simplicity, we just increment a global counter here
        setUnreadCount(prev => prev + 1);
        
        // Optional: Play a sound or show a toast notification here
      });

      setSocket(newSocket);
    }

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [user]);

  const clearUnread = () => setUnreadCount(0);

  const openChatWith = (agentId, agentName) => {
    setChatTargetId(agentId);
    setChatTargetName(agentName);
    setIsWidgetOpen(true);
  };

  const toggleWidget = () => setIsWidgetOpen(prev => !prev);
  const closeWidget = () => setIsWidgetOpen(false);

  return (
    <ChatContext.Provider value={{ 
      socket, unreadCount, clearUnread,
      isWidgetOpen, chatTargetId, chatTargetName,
      openChatWith, toggleWidget, closeWidget
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
