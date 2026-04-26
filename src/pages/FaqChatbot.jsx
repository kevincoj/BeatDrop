import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getFaqResponse } from "../lib/faqChatbot";
import "./FaqChatbot.css";

const SUGGESTED_QUESTIONS = [
  "How does BeatDrop work?",
  "How many songs can I drop per day?",
  "How long do drops stay visible?",
  "Can I see what my friends are dropping?",
];

export default function FaqChatbot() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      content:
        "Hey! I'm the BeatDrop FAQ bot. Ask me anything about how BeatDrop works, dropping songs, following friends, and more.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(question) {
    const text = (question || input).trim();
    if (!text || isLoading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setIsLoading(true);

    const reply = await getFaqResponse(text);

    setMessages((prev) => [...prev, { role: "bot", content: reply }]);
    setIsLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const showSuggestions = messages.length <= 1;

  return (
    <div className="faq-chatbot">
      <div className="faq-header">
        <button className="faq-back-btn" onClick={() => navigate(-1)}>
          &larr;
        </button>
        <h1>FAQ Assistant</h1>
      </div>

      <div className="faq-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`faq-message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {isLoading && (
          <div className="faq-message bot loading">Thinking...</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showSuggestions && (
        <div className="faq-suggestions">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              className="faq-suggestion-btn"
              onClick={() => handleSend(q)}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <div className="faq-input-area">
        <input
          className="faq-input"
          placeholder="Ask a question about BeatDrop..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <button
          className="faq-send-btn"
          onClick={() => handleSend()}
          disabled={isLoading || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
