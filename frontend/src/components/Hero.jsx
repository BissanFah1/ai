import React, { useState } from 'react';
import './Hero.css';

const Hero = () => {
  const [isChatActive, setIsChatActive] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: 'أهلاً! 👋 أنا هنا لمساعدتك. اسألني أي شيء!', isAi: true }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId] = useState(() => Date.now().toString());

  const handleSendMessage = async () => {
    if (inputValue.trim()) {
      const userMessage = {
        id: messages.length + 1,
        text: inputValue,
        isAi: false
      };
      setMessages([...messages, userMessage]);
      setInputValue('');
      setIsLoading(true);

      try {
        const response = await fetch('https://ai-backend-2ibc.onrender.com/api/questions/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query: inputValue, conversationId })
        });

        const data = await response.json();
        
        const aiMessage = {
          id: messages.length + 2,
          text: data.answer,
          isAi: true,
          needsClarification: data.needsClarification || false
        };
        
        setMessages(prev => [...prev, aiMessage]);
      } catch (error) {
        console.error('Error:', error);
        const errorMessage = {
          id: messages.length + 2,
          text: 'عذراً، حدث خطأ. حاول مرة أخرى!',
          isAi: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div dir="rtl">
      {!isChatActive ? (
        <div className="welcome-content">
          <h1 className="welcome-title">أهلاً بك! 👋</h1>
          <p className="welcome-subtitle">أنا مساعدك الذكي، جاهز لمساعدتك في أي وقت</p>
          <button className="start-btn" onClick={() => setIsChatActive(true)}>
            لنبدأ المحادثة
          </button>
        </div>
      ) : (
        <div className="chat-content">
          <div className="chat-header">
            <button className="back-btn" onClick={() => setIsChatActive(false)}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="#666"/>
              </svg>
              عودة
            </button>
            <div className="chat-title">المساعد الذكي</div>
          </div>
          <div className="chat-history">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.isAi ? 'ai-message' : 'user-message'}`}>
                <div className="message-content">{message.text}</div>
              </div>
            ))}
            {isLoading && (
              <div className="message ai-message">
                <div className="message-content">جاري البحث... 🔍</div>
              </div>
            )}
          </div>
          <div className="input-area">
            <input 
              type="text" 
              placeholder="اكتب سؤالك هنا..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              className="message-input"
              disabled={isLoading}
            />
            <button className="send-btn" onClick={handleSendMessage} disabled={!inputValue.trim() || isLoading}>
              {isLoading ? '...' : (
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="white"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Hero;