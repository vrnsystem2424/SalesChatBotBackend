// import { useState } from 'react';
// import { useTheme } from '../context/ThemeContext';

// export default function LoginPage({ onLogin }) {
//   const { theme, mode, toggleTheme } = useTheme();
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError]       = useState('');
//   const [showPass, setShowPass] = useState(false);

//   const handleLogin = () => {
//     if (username === 'admin' && password === 'admin123') {
//       localStorage.setItem('crm_auth', 'true');
//       onLogin();
//     } else {
//       setError('Invalid username or password');
//     }
//   };

//   const inputStyle = {
//     padding: '12px 14px', borderRadius: 10,
//     border: `1px solid ${theme.border}`,
//     background: theme.surface2, color: theme.text,
//     fontSize: 15, outline: 'none',
//     width: '100%', boxSizing: 'border-box',
//     transition: 'border 0.2s'
//   };

//   return (
//     <div style={{
//       minHeight: '100vh', display: 'flex',
//       alignItems: 'center', justifyContent: 'center',
//       background: theme.bg, fontFamily: 'Segoe UI, sans-serif',
//       padding: '16px'
//     }}>
//       {/* Theme toggle — top right */}
//       <button onClick={toggleTheme} style={{
//         position: 'fixed', top: 16, right: 16,
//         background: theme.surface, border: `1px solid ${theme.border}`,
//         borderRadius: 10, padding: '8px 14px',
//         color: theme.text, cursor: 'pointer', fontSize: 18
//       }}>
//         {mode === 'dark' ? '☀️' : '🌙'}
//       </button>

//       <div style={{
//         background: theme.surface, borderRadius: 20,
//         padding: '40px 36px', width: '100%', maxWidth: 380,
//         boxShadow: '0 8px 40px rgba(0,0,0,0.15)'
//       }}>
//         {/* Logo */}
//         <div style={{ textAlign: 'center', marginBottom: 32 }}>
//           <div style={{
//             width: 72, height: 72, borderRadius: '50%',
//             background: '#00a884', display: 'flex',
//             alignItems: 'center', justifyContent: 'center',
//             fontSize: 36, margin: '0 auto 14px'
//           }}>💬</div>
//           <div style={{ color: theme.text, fontSize: 22, fontWeight: 700 }}>
//             WhatsApp CRM
//           </div>
//           <div style={{ color: theme.textMuted, fontSize: 13, marginTop: 4 }}>
//             Signature Group
//           </div>
//         </div>

//         {/* Form */}
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
//           <input
//             placeholder="Username"
//             value={username}
//             onChange={e => { setUsername(e.target.value); setError(''); }}
//             onKeyDown={e => e.key === 'Enter' && handleLogin()}
//             style={inputStyle}
//           />

//           {/* Password field */}
//           <div style={{ position: 'relative' }}>
//             <input
//               placeholder="Password"
//               type={showPass ? 'text' : 'password'}
//               value={password}
//               onChange={e => { setPassword(e.target.value); setError(''); }}
//               onKeyDown={e => e.key === 'Enter' && handleLogin()}
//               style={{ ...inputStyle, paddingRight: 44 }}
//             />
//             <button
//               onClick={() => setShowPass(!showPass)}
//               style={{
//                 position: 'absolute', right: 12, top: '50%',
//                 transform: 'translateY(-50%)',
//                 background: 'none', border: 'none',
//                 cursor: 'pointer', fontSize: 16,
//                 color: theme.textMuted
//               }}
//             >
//               {showPass ? '🙈' : '👁️'}
//             </button>
//           </div>

//           {error && (
//             <div style={{
//               color: theme.danger, fontSize: 13,
//               textAlign: 'center', background: `${theme.danger}18`,
//               padding: '8px', borderRadius: 8
//             }}>
//               ❌ {error}
//             </div>
//           )}

//           <button onClick={handleLogin} style={{
//             padding: '13px', borderRadius: 10,
//             border: 'none', background: '#00a884',
//             color: '#fff', fontSize: 16, fontWeight: 600,
//             cursor: 'pointer', marginTop: 4,
//             transition: 'opacity 0.2s'
//           }}
//             onMouseEnter={e => e.target.style.opacity = '0.88'}
//             onMouseLeave={e => e.target.style.opacity = '1'}
//           >
//             Login →
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }



// ///////////////////




// src/components/LoginPage.jsx
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function LoginPage({ onLogin }) {
  const { theme, mode, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    // Simulate API call
    await new Promise(r => setTimeout(r, 800));
    
    if (username === 'admin' && password === 'admin123') {
      localStorage.setItem('crm_auth', 'true');
      onLogin();
    } else {
      setError('Invalid username or password');
      setLoading(false);
    }
  };

  const inputStyle = {
    padding: '14px 16px',
    borderRadius: 12,
    border: `1.5px solid ${theme.border}`,
    background: theme.surface2,
    color: theme.text,
    fontSize: 15,
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.25s ease',
    fontFamily: 'inherit',
    letterSpacing: '0.2px',
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: theme.bgGradient,
      fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: 0,
      margin: 0,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Animated background decoration */}
      <div style={{
        position: 'absolute',
        top: '-30%',
        right: '-10%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${theme.accent}15, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20%',
        left: '-10%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: `radial-gradient(circle, ${theme.primary}10, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        style={{
          position: 'fixed',
          top: 20,
          right: 20,
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: 12,
          padding: '10px 14px',
          color: theme.text,
          cursor: 'pointer',
          fontSize: 18,
          boxShadow: theme.shadow,
          transition: 'all 0.25s ease',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = theme.shadowMd;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = theme.shadow;
        }}
      >
        {mode === 'dark' ? '☀️' : '🌙'}
        <span style={{ fontSize: 12, color: theme.textMuted }}>
          {mode === 'dark' ? 'Light' : 'Dark'}
        </span>
      </button>

      <div style={{
        background: theme.surface,
        borderRadius: 24,
        padding: '48px 40px',
        width: '100%',
        maxWidth: 420,
        margin: '16px',
        boxShadow: theme.shadowXl,
        border: `1px solid ${theme.border}`,
        position: 'relative',
        zIndex: 1,
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        {/* Logo Section */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 40,
            margin: '0 auto 18px',
            boxShadow: `0 8px 24px ${theme.accent}40`,
            transition: 'transform 0.3s ease',
          }}>
            🏢
          </div>
          <div style={{
            color: theme.text,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '-0.5px',
            lineHeight: 1.2,
          }}>
            VRN.INC
          </div>
          <div style={{
            color: theme.textMuted,
            fontSize: 14,
            marginTop: 6,
            fontWeight: 500,
            letterSpacing: '0.5px',
          }}>
            WhatsApp Dashboard
          </div>
        </div>

        {/* Divider */}
        <div style={{
          height: 1,
          background: `linear-gradient(to right, transparent, ${theme.border}, transparent)`,
          marginBottom: 28,
        }} />

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Username */}
          <div>
            <label style={{
              color: theme.textSecondary,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 6,
              display: 'block',
              letterSpacing: '0.3px',
              textAlign: 'start',
            }}>
              Username
            </label>
            <input
              placeholder="Enter your username"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              onFocus={e => {
                e.target.style.borderColor = theme.primary;
                e.target.style.boxShadow = theme.inputFocus;
              }}
              onBlur={e => {
                e.target.style.borderColor = theme.border;
                e.target.style.boxShadow = 'none';
              }}
              style={inputStyle}
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div>
            <label style={{
              color: theme.textSecondary,
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 6,
              display: 'block',
              letterSpacing: '0.3px',
              textAlign: 'start',
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                placeholder="Enter your password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                onFocus={e => {
                  e.target.style.borderColor = theme.primary;
                  e.target.style.boxShadow = theme.inputFocus;
                }}
                onBlur={e => {
                  e.target.style.borderColor = theme.border;
                  e.target.style.boxShadow = 'none';
                }}
                style={{ ...inputStyle, paddingRight: 48 }}
                autoComplete="current-password"
              />
              <button
                onClick={() => setShowPass(!showPass)}
                type="button"
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 18,
                  color: theme.textMuted,
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = theme.text}
                onMouseLeave={e => e.currentTarget.style.color = theme.textMuted}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              color: theme.danger,
              fontSize: 13,
              fontWeight: 500,
              textAlign: 'center',
              background: theme.dangerLight,
              padding: '10px 14px',
              borderRadius: 10,
              border: `1px solid ${theme.danger}25`,
              animation: 'shake 0.4s ease',
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Login Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              padding: '14px',
              borderRadius: 12,
              border: 'none',
              background: loading
                ? theme.textMuted
                : `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
              color: '#fff',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 6,
              transition: 'all 0.3s ease',
              boxShadow: loading ? 'none' : `0 4px 16px ${theme.accent}40`,
              letterSpacing: '0.3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 8px 24px ${theme.accent}50`;
              }
            }}
            onMouseLeave={e => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = `0 4px 16px ${theme.accent}40`;
              }
            }}
          >
            {loading ? (
              <>
                <span style={{
                  width: 18,
                  height: 18,
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                  display: 'inline-block',
                }} />
                Signing in...
              </>
            ) : (
              <>Sign In</>
            )}
          </button>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: 28,
          paddingTop: 20,
          borderTop: `1px solid ${theme.border}`,
        }}>
          <div style={{
            color: theme.textLight,
            fontSize: 12,
            fontWeight: 500,
          }}>
            🔒 Secured by  VRN.INC
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body, #root { width: 100%; min-height: 100vh; margin: 0; padding: 0; }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
        
        input::placeholder {
          color: ${theme.textLight};
          font-weight: 400;
        }
      `}</style>
    </div>
  );
}