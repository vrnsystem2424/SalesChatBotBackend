import React from 'react';
import { MessageCircle, Bell, Users, Home, BarChart3, Target, Trophy, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './Dashboard.css';

const Dashboard = ({ onNavigate, setActiveTab, setCurrentPage, onSelectModule }) => {
  const { mode, toggleTheme } = useTheme();

  // Unified click handler jo kisi bhi prop name ke sath kaam karega
  const handleCardClick = (targetView) => {
    console.log("Navigating to:", targetView);
    if (typeof onNavigate === 'function') onNavigate(targetView);
    if (typeof setActiveTab === 'function') setActiveTab(targetView);
    if (typeof setCurrentPage === 'function') setCurrentPage(targetView);
    if (typeof onSelectModule === 'function') onSelectModule(targetView);
  };

  const stats = [
    { title: "Total Conversations", value: "21", icon: <MessageCircle size={24} />, color: "#10b981", trend: "+12%" },
    { title: "Unread Messages", value: "10", icon: <Bell size={24} />, color: "#f59e0b", action: "Action needed" },
    { title: "Active Leads", value: "24", icon: <Target size={24} />, color: "#3b82f6", trend: "+8%" },
    { title: "Closed Deals", value: "7", icon: <Trophy size={24} />, color: "#8b5cf6", trend: "+3 this wk" }
  ];

  const modules = [
    { id: "whatsapp", title: "WhatsApp CRM", desc: "Manage all customer chats", icon: <MessageCircle size={28} />, active: true, count: 10 },
    { id: "analytics", title: "Analytics", desc: "Reports & performance metrics", icon: <BarChart3 size={28} /> },
    { id: "leads", title: "Lead Management", desc: "Track & nurture leads", icon: <Users size={28} /> },
    { id: "inventory", title: "Property Inventory", desc: "Manage 156 listings", icon: <Home size={28} /> }
  ];

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="brand">
          <div className="brand-logo">VRN</div>
          <span>CRM Platform</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
            {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="icon-btn"><Bell size={20} /><span className="badge">9+</span></button>
          <div className="avatar">A</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="welcome-section">
          <h1>Good Evening, Admin</h1>
          <p>Here's what's happening with your business today.</p>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <div className="stat-icon" style={{ color: stat.color, backgroundColor: `${stat.color}15` }}>
                  {stat.icon}
                </div>
                {stat.trend && <span className="trend positive">{stat.trend}</span>}
                {stat.action && <span className="action-badge">{stat.action}</span>}
              </div>
              <div className="stat-info">
                <h2>{stat.value}</h2>
                <p>{stat.title}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Modules Section */}
        <div className="modules-section">
          <h3>CRM Modules</h3>
          <p>Quick access to all tools</p>
          
          <div className="modules-grid">
            {modules.map((mod) => (
              <div 
                key={mod.id} 
                className={`module-card ${mod.active ? 'active-module' : ''}`}
                onClick={() => handleCardClick(mod.id)}
                style={{ cursor: 'pointer', zIndex: 10, position: 'relative' }}
              >
                <div className="module-icon">
                  {mod.icon}
                  {mod.count && <span className="module-count">{mod.count}</span>}
                </div>
                <h4>{mod.title}</h4>
                <p>{mod.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;