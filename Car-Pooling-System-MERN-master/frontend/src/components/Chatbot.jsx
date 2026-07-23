import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! How can I assist you today?',
      quickReplies: ['What is carpooling?', 'How does it work?', 'How do I register?']
    }
  ]);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || input.trim();
    if (!text) return;

    // Clear input
    if (!textToSend) {
      setInput('');
    }

    // Append user message
    setMessages((prev) => [...prev, { sender: 'user', text }]);

    try {
      // Fetch bot response from backend
      const response = await axios.post('http://localhost:5000/api/chatbot', { message: text });
      
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: response.data.text,
            quickReplies: response.data.quickReplies || []
          }
        ]);
      }, 500);

    } catch (err) {
      console.error(err);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: 'Sorry, I am facing an issue connecting to the engine server right now.'
          }
        ]);
      }, 500);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <>
      <button className="chatbot-toggle-button" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '×' : '💬'}
      </button>

      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <h3>AI Assistant</h3>
            <button onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <React.Fragment key={index}>
                <div className={`chatbot-message ${msg.sender}`}>
                  {msg.text}
                </div>
                {msg.sender === 'bot' && msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="quick-replies">
                    {msg.quickReplies.map((reply, rIndex) => (
                      <div
                        key={rIndex}
                        className="quick-reply"
                        onClick={() => handleSendMessage(reply)}
                      >
                        {reply}
                      </div>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input">
            <input
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button onClick={() => handleSendMessage()}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
