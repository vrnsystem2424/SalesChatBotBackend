import React from 'react';
import { Send, Phone, MoreVertical, Paperclip, Bot, Sparkles, ShieldCheck, FileText } from 'lucide-react';

const FILE_STATUS = { sent: 'Sent', delivered: 'Delivered', read: 'Read', failed: 'Not delivered' };

const ChatWindow = ({ 
  activePhone, 
  activeConvo, 
  messages = [], 
  input, 
  onInput, 
  onSend, 
  messagesEndRef 
}) => {

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSend) onSend(e);
  };

  // Jab koi chat select NA ho
  if (!activePhone) {
    return (
      <div className="empty-chat-state">
        <div className="empty-content">
          <div className="empty-icon-box">
            <Bot size={40} className="bot-glow" />
          </div>
          <h3>WhatsApp CRM Workspace</h3>
          <p>Select a conversation from the left sidebar to view messages, interact with leads, or manage AI responses.</p>
          
          <div className="quick-tips">
            <div className="tip-card">
              <Sparkles size={18} />
              <span>AI Auto-Reply active for instant brochure sharing</span>
            </div>
            <div className="tip-card">
              <ShieldCheck size={18} />
              <span>Verified WhatsApp Business API Connected</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Proper Name and Phone Extraction
  const displayName = activeConvo?.name || activeConvo?.customerName || activeConvo?.contactName || activeConvo?.pushName || activeConvo?.userName || activeConvo?.leadName || activePhone;
  const displayPhone = activeConvo?.phone || activeConvo?.customerPhone || activeConvo?.phoneNumber || activeConvo?.waId || activeConvo?.userPhone || activePhone;

  return (
    <div className="chat-window-container">
      {/* Top Header */}
      <div className="chat-window-header">
        <div className="chat-user-details">
          <div className="avatar-circle small">
            {String(displayName).charAt(0).toUpperCase()}
          </div>
          <div>
            <h4>{displayName}</h4>
            <span className="user-phone">{displayPhone}</span>
          </div>
        </div>

        <div className="chat-header-actions">
          <button className="icon-action-btn" title="Call Contact">
            <Phone size={18} />
          </button>
          <button className="icon-action-btn" title="More Options">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      {/* Message List */}
      <div className="messages-feed">
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px', fontSize: '13px' }}>
            No messages in this chat yet.
          </div>
        ) : (
          messages.map((msg, index) => {
            // Comprehensive Outgoing / AI Check
            const senderLower = String(msg.sender || '').toLowerCase();
            const roleLower = String(msg.role || '').toLowerCase();
            const typeLower = String(msg.type || '').toLowerCase();
            const dirLower = String(msg.direction || '').toLowerCase();

            const isOutgoing = 
              msg.fromMe === true ||
              msg.isOutgoing === true ||
              roleLower === 'assistant' ||
              roleLower === 'model' ||
              roleLower === 'system' ||
              senderLower === 'agent' ||
              senderLower === 'bot' ||
              senderLower === 'assistant' ||
              senderLower === 'me' ||
              senderLower === 'system' ||
              dirLower === 'outgoing' ||
              dirLower === 'outbound' ||
              typeLower === 'outbound' ||
              typeLower === 'sent' ||
              Boolean(msg.isAI) ||
              Boolean(msg.aiResponse);

            const isAI = Boolean(msg.isAI) || roleLower === 'assistant' || senderLower === 'bot' || roleLower === 'model';
            const text = msg.text || msg.body || msg.message || msg.content || '';
            
            let timeStr = '';
            if (msg.time) {
              timeStr = msg.time;
            } else if (msg.timestamp || msg.createdAt || msg.updatedAt) {
              timeStr = new Date(msg.timestamp || msg.createdAt || msg.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }

            return (
              <div 
                key={msg._id || msg.id || index} 
                className={`message-bubble-wrapper ${isOutgoing ? 'outgoing' : 'incoming'}`}
              >
                <div className="message-bubble">
                  {isAI && (
                    <div className="ai-tag">
                      <Sparkles size={12} /> AI Response
                    </div>
                  )}
                  {typeLower === 'document' ? (
                    <>
                      <a className="file-card" href={msg.mediaUrl} target="_blank" rel="noreferrer" title="Open file">
                        <FileText size={24} />
                        <span className="file-name">{text}</span>
                      </a>
                      <span className={`file-status ${msg.status === 'failed' ? 'failed' : ''}`}>
                        {FILE_STATUS[msg.status] || 'Sent'}
                        {msg.status === 'failed' && msg.errorReason ? `: ${msg.errorReason}` : ''}
                      </span>
                    </>
                  ) : (
                    <p>{text}</p>
                  )}
                  {timeStr && <span className="msg-time">{timeStr}</span>}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Message Input Box */}
      <div className="chat-input-container">
        <form onSubmit={handleFormSubmit} className="chat-input-bar">
          <button type="button" className="attach-btn" title="Attach Media">
            <Paperclip size={20} />
          </button>
          <input 
            type="text" 
            placeholder="Type a message..." 
            value={input || ''}
            onChange={(e) => onInput && onInput(e.target.value)}
          />
          <button type="submit" className="send-btn" title="Send Message">
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;