import { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import type { ChatMessage } from '../types';
import styles from './Chat.module.css';

interface ChatProps {
  stationId: string;
}

const EMOJIS = ['❤️', '🔥', '👏', '😎', '🎵', '🎉', '💯', '✨'];

export function Chat({ stationId }: ChatProps) {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, addMessage, isConnected, setIsConnected } = useChatStore();
  
  useEffect(() => {
    setIsConnected(true);
    
    const welcomeMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      station_id: stationId,
      user_id: 'system',
      username: 'DJ',
      content: `Bem vindos ao radio! 🎵 Aperte play e aproveite!`,
      created_at: new Date().toISOString(),
    };
    addMessage(welcomeMsg);
    
    return () => {
      setIsConnected(false);
    };
  }, [stationId]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSend = () => {
    if (!message.trim()) return;
    
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      station_id: stationId,
      user_id: `user_${Date.now()}`,
      username: 'Você',
      content: message,
      created_at: new Date().toISOString(),
    };
    
    addMessage(newMessage);
    setMessage('');
  };
  
  const handleEmoji = (emoji: string) => {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      station_id: stationId,
      user_id: `user_${Date.now()}`,
      username: 'Você',
      content: emoji,
      created_at: new Date().toISOString(),
    };
    addMessage(newMessage);
  };
  
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <div className={styles.chat}>
      <div className={styles.header}>
        <h3>💬 Chat ao Vivo</h3>
        <span className={`${styles.status} ${isConnected ? styles.online : ''}`}>
          {isConnected ? '● Online' : '○ Conectando...'}
        </span>
      </div>
      
      <div className={styles.emojis}>
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            className={styles.emojiBtn}
            onClick={() => handleEmoji(emoji)}
          >
            {emoji}
          </button>
        ))}
      </div>
      
      <div className={styles.messages}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.message} ${msg.user_id === 'system' ? styles.system : ''}`}
          >
            <div className={styles.messageHeader}>
              <span className={styles.username}>{msg.username}</span>
              <span className={styles.time}>{formatTime(msg.created_at)}</span>
            </div>
            <p className={styles.content}>{msg.content}</p>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className={styles.inputArea}>
        <input
          type="text"
          placeholder="Digite uma mensagem..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className={styles.input}
        />
        <button className={styles.sendBtn} onClick={handleSend}>
          ➤
        </button>
      </div>
    </div>
  );
}