import React from 'react';
import { Search } from 'lucide-react';

const ChatList = ({ conversations = [], activePhone, search, onSearch, onSelect }) => {
  return (
    <div className="chat-list-container">
      {/* Search Bar */}
      <div className="chat-list-header">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search name or number..." 
            value={search || ''}
            onChange={(e) => onSearch && onSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Subhead Counter */}
      <div className="chat-list-subhead">
        <span>Conversations ({conversations.length})</span>
      </div>

      {/* Chat Items List */}
      <div className="chat-items-scroll">
        {conversations.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>
            No conversations found
          </div>
        ) : (
          conversations.map((chat, idx) => {
            // Priority Check for Phone and Name
            const phone = chat.phone || chat.customerPhone || chat.phoneNumber || chat.waId || chat.userPhone || chat.number || chat._id || chat.id;
            const name = chat.name || chat.customerName || chat.contactName || chat.pushName || chat.userName || chat.leadName || phone || 'Unknown';
            
            // Check if active
            const isSelected = activePhone && (
              activePhone === phone || 
              activePhone === chat._id || 
              activePhone === chat.id ||
              activePhone === chat.phone ||
              activePhone === chat.customerPhone
            );

            const rawMsg = chat.lastMessage || chat.lastMsg || chat.recentMessage || chat.message || 'No messages yet';
            const lastMsgText = typeof rawMsg === 'string' ? rawMsg : rawMsg?.text || rawMsg?.body || '';
            const unread = chat.unread || chat.unreadCount || 0;

            // Time Formatting
            let timeStr = '';
            if (chat.time) {
              timeStr = chat.time;
            } else if (chat.updatedAt || chat.timestamp || chat.createdAt) {
              timeStr = new Date(chat.updatedAt || chat.timestamp || chat.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }

            return (
              <div 
                key={chat._id || chat.id || phone || idx} 
                className={`chat-item ${isSelected ? 'active' : ''}`}
                onClick={() => onSelect && onSelect(phone)}
              >
                <div className="avatar-wrapper">
                  <div className="avatar-circle">
                    {String(name).charAt(0).toUpperCase()}
                  </div>
                </div>

                <div className="chat-info">
                  <div className="chat-info-top">
                    <span className="chat-name">{name}</span>
                    {timeStr && <span className="chat-time">{timeStr}</span>}
                  </div>
                  <div className="chat-info-bottom">
                    <p className="chat-last-msg">{lastMsgText}</p>
                    {unread > 0 && (
                      <span className="unread-badge">{unread}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatList;