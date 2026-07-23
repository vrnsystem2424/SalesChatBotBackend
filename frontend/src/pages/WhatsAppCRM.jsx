
import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import useWhatsApp from '../hooks/useWhatsApp';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';

export default function WhatsAppCRM({ onBack, onLogout }) {
  const { theme, mode, toggleTheme } = useTheme();
  const {
    filteredConvos,
    activePhone,
    activeConvo,
    messages,
    input,
    search,
    messagesEndRef,
    setInput,
    setSearch,
    openChat,
    sendMsg
  } = useWhatsApp();

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [showMobileChat, setShowMobileChat] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);

      if (!mobile) {
        setShowMobileChat(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSelectChat = (phone) => {
    openChat(phone);
    if (isMobile) setShowMobileChat(true);
  };

  const handleTopBack = () => {
    if (isMobile && showMobileChat) {
      setShowMobileChat(false);
      return;
    }
    onBack();
  };

  const showList = !isMobile || !showMobileChat;
  const showChat = !isMobile || showMobileChat;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        background: theme.bg,
        fontFamily: 'Segoe UI, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 999
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          background: theme.surface,
          padding: isMobile ? '10px 12px' : '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          borderBottom: `1px solid ${theme.border}`,
          flexShrink: 0,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
          boxSizing: 'border-box',
          width: '100%'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            minWidth: 0
          }}
        >
          <button
            onClick={handleTopBack}
            style={{
              background: theme.surface2,
              border: `1px solid ${theme.border}`,
              color: theme.text,
              cursor: 'pointer',
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 12px',
              borderRadius: 10,
              flexShrink: 0
            }}
          >
            ← {isMobile && showMobileChat ? 'Chats' : 'Back'}
          </button>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                color: theme.text,
                fontWeight: 700,
                fontSize: isMobile ? 15 : 16,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              💬 WhatsApp CRM
            </div>
            <div
              style={{
                color: theme.textMuted,
                fontSize: 12,
                marginTop: 2
              }}
            >
              {isMobile
                ? showMobileChat
                  ? 'Conversation view'
                  : 'All conversations'
                : 'Manage your customer chats'}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            width: isMobile ? '100%' : 'auto',
            justifyContent: isMobile ? 'flex-end' : 'flex-start'
          }}
        >
          <button
            onClick={toggleTheme}
            style={{
              background: theme.surface2,
              border: `1px solid ${theme.border}`,
              borderRadius: 10,
              padding: '8px 12px',
              color: theme.text,
              cursor: 'pointer',
              fontSize: 15
            }}
          >
            {mode === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            onClick={onLogout}
            style={{
              background: theme.surface2,
              border: `1px solid ${theme.border}`,
              color: theme.textMuted,
              cursor: 'pointer',
              padding: '8px 12px',
              borderRadius: 10,
              fontSize: 13
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Chat Layout */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          width: '100%'
        }}
      >
        {/* Chat List */}
        <div
          style={{
            display: showList ? 'flex' : 'none',
            flexDirection: 'column',
            width: isMobile ? '100%' : 360,
            minWidth: isMobile ? '100%' : 320,
            maxWidth: isMobile ? '100%' : 380,
            background: theme.surface,
            borderRight: !isMobile ? `1px solid ${theme.border}` : 'none',
            minHeight: 0,
            overflow: 'hidden'
          }}
        >
          <ChatList
            conversations={filteredConvos}
            activePhone={activePhone}
            search={search}
            onSearch={setSearch}
            onSelect={handleSelectChat}
          />
        </div>

        {/* Chat Window */}
        <div
          style={{
            display: showChat ? 'flex' : 'none',
            flexDirection: 'column',
            flex: 1,
            minWidth: 0,
            width: isMobile ? '100%' : 'auto',
            background: theme.bg,
            minHeight: 0,
            overflow: 'hidden'
          }}
        >
          {isMobile && showMobileChat && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderBottom: `1px solid ${theme.border}`,
                background: theme.surface,
                flexShrink: 0
              }}
            >
              <button
                onClick={() => setShowMobileChat(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: theme.text,
                  cursor: 'pointer',
                  fontSize: 14,
                  padding: 0
                }}
              >
                ← Chats
              </button>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    color: theme.text,
                    fontWeight: 600,
                    fontSize: 14,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {activeConvo?.name || activeConvo?.contactName || activePhone || 'Conversation'}
                </div>
                <div
                  style={{
                    color: theme.textMuted,
                    fontSize: 12
                  }}
                >
                  {activePhone || ''}
                </div>
              </div>
            </div>
          )}

          <ChatWindow
            activePhone={activePhone}
            activeConvo={activeConvo}
            messages={messages}
            input={input}
            onInput={setInput}
            onSend={sendMsg}
            messagesEndRef={messagesEndRef}
          />
        </div>
      </div>
    </div>
  );
}