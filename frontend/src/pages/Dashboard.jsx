
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import WhatsAppCRM from './WhatsAppCRM';
import useWhatsApp from '../hooks/useWhatsApp';

export default function Dashboard({ onLogout }) {
  const { theme, mode, toggleTheme } = useTheme();
  const [activePage, setActivePage] = useState(null);
  const { totalUnread, conversations } = useWhatsApp();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (activePage === 'whatsapp') {
    return <WhatsAppCRM onBack={() => setActivePage(null)} onLogout={onLogout} />;
  }

  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const stats = [
    {
      label: 'Total Conversations',
      value: conversations.length,
      icon: '💬',
      color: theme.accent,
      bg: theme.accentLight,
      change: '+12%',
      positive: true,
    },
    {
      label: 'Unread Messages',
      value: totalUnread,
      icon: '📩',
      color: theme.warning,
      bg: theme.warningLight,
      change: totalUnread > 0 ? 'Action needed' : 'All clear',
      positive: totalUnread === 0,
    },
    {
      label: 'Active Leads',
      value: 24,
      icon: '🎯',
      color: theme.primary,
      bg: theme.primaryLight,
      change: '+8%',
      positive: true,
    },
    {
      label: 'Closed Deals',
      value: 7,
      icon: '🏆',
      color: theme.success,
      bg: theme.successLight,
      change: '+3 this week',
      positive: true,
    },
  ];

  const modules = [
    {
      emoji: '💬',
      title: 'WhatsApp CRM',
      subtitle: `${conversations.length} active chats`,
      description: 'Manage all WhatsApp conversations',
      badge: totalUnread,
      color: '#00a884',
      gradient: 'linear-gradient(135deg, #00a884, #00c896)',
      onClick: () => setActivePage('whatsapp'),
    },
    {
      emoji: '📊',
      title: 'Analytics',
      subtitle: 'Reports & Insights',
      description: 'Track performance metrics',
      color: '#2196f3',
      gradient: 'linear-gradient(135deg, #2196f3, #42a5f5)',
      disabled: true,
    },
    {
      emoji: '👥',
      title: 'Lead Management',
      subtitle: '24 active leads',
      description: 'Track & nurture leads',
      color: '#9c27b0',
      gradient: 'linear-gradient(135deg, #9c27b0, #ba68c8)',
      disabled: true,
    },
    {
      emoji: '🏠',
      title: 'Property Inventory',
      subtitle: '156 properties',
      description: 'Manage all listings',
      color: '#ff9800',
      gradient: 'linear-gradient(135deg, #ff9800, #ffb74d)',
      disabled: true,
    },
    {
      emoji: '📅',
      title: 'Appointments',
      subtitle: '3 upcoming',
      description: 'Schedule site visits',
      color: '#e91e63',
      gradient: 'linear-gradient(135deg, #e91e63, #f06292)',
      disabled: true,
    },
    {
      emoji: '📋',
      title: 'Tasks',
      subtitle: '12 pending',
      description: 'Manage your tasks',
      color: '#607d8b',
      gradient: 'linear-gradient(135deg, #607d8b, #90a4ae)',
      disabled: true,
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: theme.bgGradient,
      fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
      display: 'flex',
      flexDirection: 'column',
      margin: 0,
      padding: 0,
    }}>
      {/* ---- Navbar ---- */}
      <nav style={{
        background: theme.navBg,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: `1px solid ${theme.navBorder}`,
        height: 64,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {/* Left - Brand */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            boxShadow: `0 2px 8px ${theme.accent}30`,
          }}>
            🏢
          </div>
          <div>
            <div style={{
              color: theme.text,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '-0.3px',
              lineHeight: 1.2,
            }}>
              VRN.INC
            </div>
            <div style={{
              color: theme.textLight,
              fontSize: 11,
              fontWeight: 500,
            }}>
              CRM Platform
            </div>
          </div>
        </div>

        {/* Right - Actions */}
        <div style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}>
          {/* Notification Bell */}
          <button style={{
            background: theme.surface2,
            border: `1px solid ${theme.border}`,
            borderRadius: 10,
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
            fontSize: 18,
            transition: 'all 0.2s ease',
          }}
            onMouseEnter={e => {
              e.currentTarget.style.background = theme.surfaceHover;
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = theme.surface2;
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🔔
            {totalUnread > 0 && (
              <span style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: theme.danger,
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `2px solid ${theme.surface}`,
              }}>
                {totalUnread > 9 ? '9+' : totalUnread}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            style={{
              background: theme.surface2,
              border: `1px solid ${theme.border}`,
              borderRadius: 10,
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: 18,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = theme.surfaceHover;
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = theme.surface2;
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {mode === 'dark' ? '☀️' : '🌙'}
          </button>

          {/* Profile */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              style={{
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
                border: 'none',
                borderRadius: 10,
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#fff',
                fontSize: 15,
                fontWeight: 800,
                transition: 'all 0.2s ease',
                boxShadow: `0 2px 8px ${theme.accent}30`,
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              A
            </button>

            {/* Profile Dropdown */}
            {profileOpen && (
              <>
                <div
                  onClick={() => setProfileOpen(false)}
                  style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 99,
                  }}
                />
                <div style={{
                  position: 'absolute',
                  top: 48,
                  right: 0,
                  background: theme.surface,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 14,
                  padding: '8px',
                  minWidth: 200,
                  boxShadow: theme.shadowLg,
                  zIndex: 100,
                  animation: 'fadeIn 0.2s ease',
                }}>
                  <div style={{
                    padding: '12px 14px',
                    borderBottom: `1px solid ${theme.border}`,
                    marginBottom: 4,
                  }}>
                    <div style={{
                      color: theme.text,
                      fontSize: 14,
                      fontWeight: 700,
                    }}>Admin User</div>
                    <div style={{
                      color: theme.textMuted,
                      fontSize: 12,
                    }}>admin@signaturegroup.com</div>
                  </div>
                  <button
                    onClick={onLogout}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'none',
                      border: 'none',
                      color: theme.danger,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      borderRadius: 8,
                      textAlign: 'left',
                      transition: 'background 0.2s',
                      fontFamily: 'inherit',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = theme.dangerLight}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    🚪 Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ---- Main Content ---- */}
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: 1400,
        margin: '0 auto',
        padding: '28px 24px 40px',
        boxSizing: 'border-box',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        {/* Welcome Section */}
        <div style={{
          marginBottom: 28,
        }}>
          <div style={{
            color: theme.text,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '-0.5px',
          }}>
            {greeting()}, Admin 👋
          </div>
          <div style={{
            color: theme.textMuted,
            fontSize: 15,
            marginTop: 4,
            fontWeight: 500,
          }}>
            Here's what's happening with your business today
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 32,
          width: '100%',
        }}>
          {stats.map((stat, i) => (
            <StatCard key={i} stat={stat} theme={theme} delay={i * 80} mounted={mounted} />
          ))}
        </div>

        {/* Modules Section */}
        <div style={{
          marginBottom: 20,
        }}>
          <div style={{
            color: theme.text,
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 4,
            letterSpacing: '-0.3px',
          }}>
            Modules
          </div>
          <div style={{
            color: theme.textMuted,
            fontSize: 14,
            marginBottom: 18,
          }}>
            Quick access to all CRM features
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 18,
          width: '100%',
        }}>
          {modules.map((mod, i) => (
            <ModuleCard key={i} mod={mod} theme={theme} delay={i * 60} mounted={mounted} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: '18px 24px',
        textAlign: 'center',
        borderTop: `1px solid ${theme.border}`,
        background: theme.surface,
      }}>
        <div style={{
          color: theme.textLight,
          fontSize: 12,
          fontWeight: 500,
        }}>
          © 2025 Signature Group CRM • v2.0.0
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body, #root { width: 100%; min-height: 100vh; margin: 0; padding: 0; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @media (max-width: 480px) {
          main { padding: 16px 12px 32px !important; }
        }
      `}</style>
    </div>
  );
}

/* ── Stat Card ── */
function StatCard({ stat, theme, delay, mounted }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: theme.cardGradient,
        borderRadius: 16,
        padding: '22px 20px',
        border: `1px solid ${hovered ? stat.color + '40' : theme.cardBorder}`,
        boxShadow: hovered ? theme.shadowMd : theme.shadow,
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: mounted ? 1 : 0,
        transitionDelay: `${delay}ms`,
        cursor: 'default',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 14,
      }}>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: stat.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
        }}>
          {stat.icon}
        </div>
        <div style={{
          fontSize: 11,
          fontWeight: 600,
          color: stat.positive ? theme.success : theme.warning,
          background: stat.positive ? theme.successLight : theme.warningLight,
          padding: '4px 10px',
          borderRadius: 20,
        }}>
          {stat.change}
        </div>
      </div>
      <div style={{
        color: theme.text,
        fontSize: 30,
        fontWeight: 800,
        letterSpacing: '-1px',
        lineHeight: 1,
        marginBottom: 4,
      }}>
        {stat.value}
      </div>
      <div style={{
        color: theme.textMuted,
        fontSize: 13,
        fontWeight: 500,
      }}>
        {stat.label}
      </div>
    </div>
  );
}

/* ── Module Card ── */
function ModuleCard({ mod, theme, delay, mounted }) {
  const [hovered, setHovered] = useState(false);
  const { disabled, onClick, emoji, title, subtitle, description, badge, color, gradient } = mod;

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      onMouseEnter={() => !disabled && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: theme.cardGradient,
        borderRadius: 18,
        padding: '26px 22px',
        border: `1.5px solid ${disabled ? theme.border : hovered ? color + '60' : theme.cardBorder}`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : (mounted ? 1 : 0),
        transform: hovered && !disabled ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transitionDelay: `${delay}ms`,
        boxShadow: hovered && !disabled ? theme.shadowLg : theme.shadow,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Gradient accent line at top */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        background: gradient,
        opacity: hovered || !disabled ? 1 : 0.3,
        transition: 'opacity 0.3s',
      }} />

      {/* Badge */}
      {badge > 0 && (
        <div style={{
          position: 'absolute',
          top: 16,
          right: 16,
          background: color,
          color: '#fff',
          borderRadius: 20,
          minWidth: 24,
          height: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          fontWeight: 700,
          padding: '0 8px',
          boxShadow: `0 2px 8px ${color}50`,
          animation: 'pulse 2s infinite',
        }}>
          {badge}
        </div>
      )}

      {/* Icon */}
      <div style={{
        width: 52,
        height: 52,
        borderRadius: 14,
        background: gradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 26,
        marginBottom: 16,
        boxShadow: `0 4px 12px ${color}30`,
        transition: 'transform 0.3s',
        transform: hovered ? 'scale(1.08)' : 'scale(1)',
      }}>
        {emoji}
      </div>

      {/* Content */}
      <div style={{
        color: theme.text,
        fontSize: 17,
        fontWeight: 700,
        marginBottom: 2,
        letterSpacing: '-0.2px',
      }}>
        {title}
      </div>
      <div style={{
        color: theme.textMuted,
        fontSize: 13,
        fontWeight: 500,
        marginBottom: 4,
      }}>
        {subtitle}
      </div>
      <div style={{
        color: theme.textLight,
        fontSize: 12,
        marginBottom: 16,
      }}>
        {description}
      </div>

      {/* Action */}
      {!disabled ? (
        <div style={{
          background: hovered ? gradient : theme.surface2,
          color: hovered ? '#fff' : color,
          padding: '9px 20px',
          borderRadius: 10,
          fontSize: 13,
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          transition: 'all 0.3s',
          border: `1px solid ${hovered ? 'transparent' : color + '30'}`,
        }}>
          Open Module
          <span style={{
            transform: hovered ? 'translateX(3px)' : 'translateX(0)',
            transition: 'transform 0.3s',
            display: 'inline-block',
          }}>→</span>
        </div>
      ) : (
        <div style={{
          background: theme.surface2,
          color: theme.textLight,
          padding: '9px 20px',
          borderRadius: 10,
          fontSize: 13,
          fontWeight: 600,
          display: 'inline-block',
          border: `1px solid ${theme.border}`,
        }}>
          🔒 Coming Soon
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}