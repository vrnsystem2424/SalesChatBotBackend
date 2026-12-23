import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import useWhatsApp from '../hooks/useWhatsApp';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import { ArrowLeft, MessageSquare, Sun, Moon, LogOut } from 'lucide-react';
import './WhatsAppCRM.css'; // Make sure this CSS file is created as per previous step

export default function WhatsAppCRM({ onBack, onLogout }) {
  const { mode, toggleTheme } = useTheme(); // theme object ki jagah CSS variables use honge ab
  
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

  // Handle Mobile Resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setShowMobileChat(false);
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
    <div className="crm-container">
      {/* Top Header Navigation */}
      <header className="crm-header">
        <div className="crm-header-left">
          <button className="back-btn" onClick={handleTopBack}>
            <ArrowLeft size={18} />
            <span>{isMobile && showMobileChat ? 'Chats' : 'Back'}</span>
          </button>
          
          <div className="divider" style={{ display: isMobile ? 'none' : 'block' }}></div>
          
          <div className="header-title" style={{ display: (isMobile && showMobileChat) ? 'none' : 'flex' }}>
            <MessageSquare size={20} className="icon-green" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <h2>WhatsApp CRM</h2>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {isMobile ? 'Mobile Workspace' : 'Manage your customer chats'}
              </span>
            </div>
          </div>
        </div>

        <div className="crm-header-right" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* THEME TOGGLE BUTTON */}
          <button 
            className="icon-action-btn" 
            onClick={toggleTheme} 
            title="Toggle Theme"
          >
            {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* LOGOUT BUTTON */}
          <button 
            className="icon-action-btn" 
            onClick={onLogout} 
            title="Logout"
            style={{ display: 'flex', gap: '6px', alignItems: 'center', color: '#ef4444' }}
          >
            <LogOut size={18} />
            {!isMobile && <span style={{ fontSize: '13px', fontWeight: '500' }}>Logout</span>}
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="crm-body">
        
        {/* Left Sidebar - Chat List */}
        <aside 
          className="crm-sidebar" 
          style={{ 
            display: showList ? 'flex' : 'none',
            width: isMobile ? '100%' : '360px',
            borderRight: isMobile ? 'none' : '1px solid var(--border-color)'
          }}
        >
          <ChatList
            conversations={filteredConvos}
            activePhone={activePhone}
            search={search}
            onSearch={setSearch}
            onSelect={handleSelectChat}
          />
        </aside>

        {/* Right Area - Chat Window */}
        <main 
          className="crm-chat-area" 
          style={{ 
            display: showChat ? 'flex' : 'none',
            width: isMobile ? '100%' : 'calc(100% - 360px)' 
          }}
        >
          <ChatWindow
            activePhone={activePhone}
            activeConvo={activeConvo}
            messages={messages}
            input={input}
            onInput={setInput}
            onSend={sendMsg}
            messagesEndRef={messagesEndRef}
            isMobile={isMobile}
            onMobileBack={() => setShowMobileChat(false)}
          />
        </main>

      </div>
    </div>
  );
}