import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { nvidiaService } from '../services/nvidia';
import { Send, Bot, User, Sparkles, RefreshCw, Zap, Lightbulb, Compass } from 'lucide-react';

export default function Chat() {
  const { apiKey, transactions, incomeGoal, chatHistory, addChatMessage, setChatHistory, user } = useContext(AppContext);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isTyping]);

  const handleSend = async (messageText) => {
    if (!messageText.trim()) return;

    // Add user message
    addChatMessage('user', messageText);
    setInput('');
    setIsTyping(true);

    // Prepare an empty assistant response bubble in history
    setChatHistory(prev => [...prev, { sender: 'assistant', text: '' }]);

    let accumulatedText = '';
    
    try {
      const response = await nvidiaService.chatWithAssistant(
        apiKey,
        messageText,
        [...chatHistory, { sender: 'user', text: messageText }],
        transactions,
        incomeGoal,
        user?.name || 'User',
        (chunk) => {
          // Disable typing indicator on first chunk
          setIsTyping(false);
          accumulatedText += chunk;
          
          setChatHistory(prev => {
            const updated = [...prev];
            if (updated.length > 0 && updated[updated.length - 1].sender === 'assistant') {
              updated[updated.length - 1] = { ...updated[updated.length - 1], text: accumulatedText };
            }
            return updated;
          });
        }
      );

      // If the service returned a non-empty final string (e.g. an error message,
      // or if streaming was bypassed/fell back), we update the final text bubble.
      if (response && response !== accumulatedText) {
        setChatHistory(prev => {
          const updated = [...prev];
          if (updated.length > 0 && updated[updated.length - 1].sender === 'assistant') {
            updated[updated.length - 1] = { ...updated[updated.length - 1], text: response };
          }
          return updated;
        });
      }
    } catch (e) {
      console.error(e);
      setChatHistory(prev => {
        const updated = [...prev];
        if (updated.length > 0 && updated[updated.length - 1].sender === 'assistant') {
          updated[updated.length - 1] = { ...updated[updated.length - 1], text: 'Sorry, I encountered an issue while processing that request. Please try again.' };
        }
        return updated;
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend(input);
  };

  // Pre-configured suggestions
  const suggestions = [
    { label: 'Analyze recent activity', icon: Zap },
    { label: 'Suggest 3 ways to save', icon: Lightbulb },
    { label: 'Review my income goal', icon: Compass }
  ];

  // Helper to parse simple markdown formatting in chat bubbles
  const parseChatMarkdown = (text) => {
    let thinkingContent = '';
    let mainContent = text;
    
    if (text.includes('<think>')) {
      const parts = text.split('<think>');
      const beforeThink = parts[0];
      const afterThink = parts.slice(1).join('<think>');
      if (afterThink.includes('</think>')) {
        const afterThinkParts = afterThink.split('</think>');
        thinkingContent = afterThinkParts[0].trim();
        mainContent = (beforeThink + afterThinkParts.slice(1).join('</think>')).trim();
      } else {
        // Thinking is still streaming
        thinkingContent = afterThink.trim();
        mainContent = beforeThink.trim();
      }
    }
    
    thinkingContent = thinkingContent.replace(/<\/think>/gi, '').trim();
    mainContent = mainContent.replace(/<\/think>/gi, '').trim();

    const isStreamingThinking = text.includes('<think>') && !text.includes('</think>');

    const renderedThinking = thinkingContent ? (
      <details 
        open={isStreamingThinking} 
        key={isStreamingThinking ? 'streaming' : 'done'} 
        style={styles.thinkingDetails}
      >
        <summary style={styles.thinkingSummary}>
          <span>{isStreamingThinking ? 'Thinking Process...' : 'Thinking Process'}</span>
        </summary>
        <div style={styles.thinkingBody}>
          {thinkingContent.split('\n').map((line, i) => (
            <p key={i} style={{ marginBottom: 4 }}>{line}</p>
          ))}
        </div>
      </details>
    ) : null;

    const renderedMain = mainContent ? mainContent.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      
      // Bullets
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        return (
          <li key={idx} style={styles.bubbleLi}>
            {renderInline(trimmed.replace(/^[\*\-]\s*/, ''))}
          </li>
        );
      }
      
      // Standard line
      return (
        <p key={idx} style={styles.bubbleP}>
          {renderInline(trimmed)}
        </p>
      );
    }) : null;

    return (
      <>
        {renderedThinking}
        {renderedMain}
      </>
    );
  };

  const renderInline = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div style={styles.container}>
      {/* 1. Chat Header */}
      <div className="glass-panel" style={styles.chatHeader}>
        <div style={styles.headerLeft}>
          <div style={styles.botIconWrapper}>
            <Bot size={20} style={{ color: 'white' }} />
            <div style={{
              ...styles.activeIndicator,
              backgroundColor: apiKey ? 'var(--success)' : 'var(--danger)'
            }} />
          </div>
          <div>
            <h3 style={styles.headerTitle}>Finance Concierge</h3>
            <p style={styles.headerSubtitle}>
              {apiKey ? 'Powered by NVIDIA AI • Active' : 'API Key Missing • Locked'}
            </p>
          </div>
        </div>
        <div style={styles.headerRight}>
          <Sparkles size={16} style={{ color: 'var(--accent)' }} />
        </div>
      </div>

      {/* 2. Messages area */}
      <div className="scroller" style={styles.messagesContainer}>
        {chatHistory.map((msg, index) => {
          const isUser = msg.sender === 'user';
          return (
            <div 
              key={index} 
              style={{
                ...styles.messageRow,
                justifyContent: isUser ? 'flex-end' : 'flex-start'
              }}
            >
              {!isUser && (
                <div style={styles.avatarMini}>
                  <Bot size={14} style={{ color: 'var(--primary)' }} />
                </div>
              )}
              
              <div 
                className="glass-panel" 
                style={{
                  ...styles.bubble,
                  background: isUser ? 'var(--primary)' : 'var(--bg-tertiary)',
                  borderColor: isUser ? 'var(--primary-hover)' : 'var(--glass-border)',
                  color: isUser ? 'white' : 'var(--text-primary)',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                }}
              >
                {isUser ? <p style={styles.bubbleP}>{msg.text}</p> : parseChatMarkdown(msg.text)}
              </div>

              {isUser && (
                <div style={{ ...styles.avatarMini, background: 'var(--accent)' }}>
                  <User size={14} style={{ color: 'white' }} />
                </div>
              )}
            </div>
          );
        })}

        {/* Typing dot animations */}
        {isTyping && (
          <div style={styles.messageRow}>
            <div style={styles.avatarMini}>
              <Bot size={14} style={{ color: 'var(--primary)' }} />
            </div>
            <div className="glass-panel" style={{ ...styles.bubble, ...styles.typingBubble }}>
              <div style={styles.dotContainer}>
                <div style={{ ...styles.dot, animation: 'typing 1s infinite 0.1s' }} />
                <div style={{ ...styles.dot, animation: 'typing 1s infinite 0.2s' }} />
                <div style={{ ...styles.dot, animation: 'typing 1s infinite 0.3s' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Suggestion chips scrollbar */}
      {chatHistory.length === 1 && !isTyping && (
        <div style={styles.suggestionOuter}>
          <div style={styles.suggestionsWrapper}>
            {suggestions.map((s, idx) => {
              const Icon = s.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(s.label)}
                  className="glass-panel"
                  style={styles.suggestionChip}
                >
                  <Icon size={14} style={{ color: 'var(--primary)', marginRight: 6 }} />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Chat input form */}
      <form onSubmit={handleSubmit} style={styles.inputForm}>
        <div style={styles.inputContainer}>
          <input
            type="text"
            className="form-control"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={apiKey ? "Ask a budget question..." : "Enter NVIDIA Key in Settings to chat..."}
            disabled={!apiKey || isTyping}
            style={styles.input}
          />
          <button 
            type="submit" 
            className="btn btn-accent" 
            style={styles.sendBtn}
            disabled={!input.trim() || isTyping || !apiKey}
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: 'calc(100vh - 165px)', /* adjust for header & navigation heights */
    position: 'relative',
  },
  chatHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 18px',
    background: 'var(--gradient-card)',
    marginBottom: '15px',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  botIconWrapper: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: '-2px',
    right: '-2px',
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    border: '1.5px solid var(--bg-secondary)',
  },
  headerTitle: {
    fontSize: '0.95rem',
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
  },
  headerRight: {
    opacity: 0.8,
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 5px 15px 5px',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  messageRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  avatarMini: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--glass-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: {
    padding: '12px 16px',
    fontSize: '0.875rem',
    lineHeight: '1.45',
    maxWidth: '100%',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)',
  },
  bubbleP: {
    marginBottom: '8px',
  },
  bubbleLi: {
    marginLeft: '15px',
    marginBottom: '4px',
    listStyleType: 'circle',
  },
  typingBubble: {
    padding: '12px 20px',
    background: 'var(--bg-tertiary)',
    borderColor: 'var(--glass-border)',
  },
  dotContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    height: '10px',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--text-secondary)',
  },
  suggestionOuter: {
    overflowX: 'auto',
    whiteSpace: 'nowrap',
    marginBottom: '10px',
    padding: '5px 0',
    flexShrink: 0,
  },
  suggestionsWrapper: {
    display: 'flex',
    gap: '8px',
  },
  suggestionChip: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '8px 14px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
    cursor: 'pointer',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s',
  },
  inputForm: {
    flexShrink: 0,
    marginTop: '10px',
  },
  inputContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  input: {
    paddingRight: '60px',
  },
  sendBtn: {
    position: 'absolute',
    right: '4px',
    height: '40px',
    width: '40px',
    borderRadius: '8px',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thinkingDetails: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    padding: '8px 12px',
    marginBottom: '10px',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    textAlign: 'left',
  },
  thinkingSummary: {
    fontWeight: '600',
    cursor: 'pointer',
    outline: 'none',
    userSelect: 'none',
    color: 'var(--primary)',
  },
  thinkingBody: {
    marginTop: '6px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '6px',
    whiteSpace: 'pre-line',
    lineHeight: '1.4',
    color: 'var(--text-secondary)',
  }
};
