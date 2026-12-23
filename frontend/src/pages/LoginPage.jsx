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
// src/components/LoginPage.jsx
// import { useState, useEffect } from 'react';
// import { useTheme } from '../context/ThemeContext';

// export default function LoginPage({ onLogin }) {
//   const { theme, mode, toggleTheme } = useTheme();
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [showPass, setShowPass] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setTimeout(() => setMounted(true), 50);
//   }, []);

//   // Browser ko batao ki page apna theme khud sambhalta hai (auto dark-mode se button/inputs ke rang na bigdein)
//   useEffect(() => {
//     let meta = document.querySelector('meta[name="color-scheme"]');
//     if (!meta) {
//       meta = document.createElement('meta');
//       meta.name = 'color-scheme';
//       document.head.appendChild(meta);
//     }
//     meta.content = 'light dark';
//     document.documentElement.style.colorScheme = mode;
//   }, [mode]);

//   // Agar theme me koi rang na mile to bhi button dikhe
//   const accent = theme.accent || '#00a884';
//   const accentDark = theme.accentDark || '#008f6f';

//   const handleLogin = async () => {
//     if (!username.trim() || !password.trim()) {
//       setError('Please fill in all fields');
//       return;
//     }
//     setLoading(true);
//     setError('');
    
//     // Simulate API call
//     await new Promise(r => setTimeout(r, 800));
    
//     if (username === 'admin' && password === 'admin123') {
//       localStorage.setItem('crm_auth', 'true');
//       onLogin();
//     } else {
//       setError('Invalid username or password');
//       setLoading(false);
//     }
//   };

//   const inputStyle = {
//     padding: '14px 16px',
//     borderRadius: 12,
//     border: `1.5px solid ${theme.border}`,
//     background: theme.surface2,
//     color: theme.text,
//     fontSize: 15,
//     outline: 'none',
//     width: '100%',
//     boxSizing: 'border-box',
//     transition: 'all 0.25s ease',
//     fontFamily: 'inherit',
//     letterSpacing: '0.2px',
//   };

//   return (
//     <div style={{
//       minHeight: '100vh',
//       width: '100%',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       background: theme.bgGradient,
//       fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
//       padding: 0,
//       margin: 0,
//       position: 'relative',
//       overflow: 'hidden',
//     }}>
//       {/* Animated background decoration */}
//       <div style={{
//         position: 'absolute',
//         top: '-30%',
//         right: '-10%',
//         width: '500px',
//         height: '500px',
//         borderRadius: '50%',
//         background: `radial-gradient(circle, ${theme.accent}15, transparent 70%)`,
//         pointerEvents: 'none',
//       }} />
//       <div style={{
//         position: 'absolute',
//         bottom: '-20%',
//         left: '-10%',
//         width: '400px',
//         height: '400px',
//         borderRadius: '50%',
//         background: `radial-gradient(circle, ${theme.primary}10, transparent 70%)`,
//         pointerEvents: 'none',
//       }} />

//       {/* Theme toggle */}
//       <button
//         onClick={toggleTheme}
//         style={{
//           position: 'fixed',
//           top: 14,
//           right: 14,
//           background: theme.surface,
//           border: `1px solid ${theme.border}`,
//           borderRadius: 10,
//           padding: '5px 10px',
//           color: theme.text,
//           cursor: 'pointer',
//           fontSize: 14,
//           boxShadow: theme.shadow,
//           transition: 'all 0.25s ease',
//           zIndex: 100,
//           display: 'flex',
//           alignItems: 'center',
//           gap: 5,
//         }}
//         onMouseEnter={e => {
//           e.currentTarget.style.transform = 'scale(1.05)';
//           e.currentTarget.style.boxShadow = theme.shadowMd;
//         }}
//         onMouseLeave={e => {
//           e.currentTarget.style.transform = 'scale(1)';
//           e.currentTarget.style.boxShadow = theme.shadow;
//         }}
//       >
//         {mode === 'dark' ? '☀️' : '🌙'}
//         <span style={{ fontSize: 11, color: theme.textMuted }}>
//           {mode === 'dark' ? 'Light' : 'Dark'}
//         </span>
//       </button>

//       <div style={{
//         background: theme.surface,
//         borderRadius: 24,
//         padding: '48px 40px',
//         width: '100%',
//         maxWidth: 420,
//         margin: '16px',
//         boxShadow: theme.shadowXl,
//         border: `1px solid ${theme.border}`,
//         position: 'relative',
//         zIndex: 1,
//         opacity: mounted ? 1 : 0,
//         transform: mounted ? 'translateY(0)' : 'translateY(20px)',
//         transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
//       }}>
//         {/* Logo Section */}
//         <div style={{ textAlign: 'center', marginBottom: 36 }}>
//           <div style={{
//             width: 80,
//             height: 80,
//             borderRadius: 20,
//             background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDark})`,
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             fontSize: 40,
//             margin: '0 auto 18px',
//             boxShadow: `0 8px 24px ${theme.accent}40`,
//             transition: 'transform 0.3s ease',
//           }}>
//             🏢
//           </div>
//           <div style={{
//             color: theme.text,
//             fontSize: 26,
//             fontWeight: 800,
//             letterSpacing: '-0.5px',
//             lineHeight: 1.2,
//           }}>
//             VRN.INC
//           </div>
//           <div style={{
//             color: theme.textMuted,
//             fontSize: 14,
//             marginTop: 6,
//             fontWeight: 500,
//             letterSpacing: '0.5px',
//           }}>
//             WhatsApp Dashboard
//           </div>
//         </div>

//         {/* Divider */}
//         <div style={{
//           height: 1,
//           background: `linear-gradient(to right, transparent, ${theme.border}, transparent)`,
//           marginBottom: 28,
//         }} />

//         {/* Form */}
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
//           {/* Username */}
//           <div>
//             <label style={{
//               color: theme.textSecondary,
//               fontSize: 13,
//               fontWeight: 600,
//               marginBottom: 6,
//               display: 'block',
//               letterSpacing: '0.3px',
//               textAlign: 'start',
//             }}>
//               Username
//             </label>
//             <input
//               placeholder="Enter your username"
//               value={username}
//               onChange={e => { setUsername(e.target.value); setError(''); }}
//               onKeyDown={e => e.key === 'Enter' && handleLogin()}
//               onFocus={e => {
//                 e.target.style.borderColor = theme.primary;
//                 e.target.style.boxShadow = theme.inputFocus;
//               }}
//               onBlur={e => {
//                 e.target.style.borderColor = theme.border;
//                 e.target.style.boxShadow = 'none';
//               }}
//               style={inputStyle}
//               autoComplete="username"
//             />
//           </div>

//           {/* Password */}
//           <div>
//             <label style={{
//               color: theme.textSecondary,
//               fontSize: 13,
//               fontWeight: 600,
//               marginBottom: 6,
//               display: 'block',
//               letterSpacing: '0.3px',
//               textAlign: 'start',
//             }}>
//               Password
//             </label>
//             <div style={{ position: 'relative' }}>
//               <input
//                 placeholder="Enter your password"
//                 type={showPass ? 'text' : 'password'}
//                 value={password}
//                 onChange={e => { setPassword(e.target.value); setError(''); }}
//                 onKeyDown={e => e.key === 'Enter' && handleLogin()}
//                 onFocus={e => {
//                   e.target.style.borderColor = theme.primary;
//                   e.target.style.boxShadow = theme.inputFocus;
//                 }}
//                 onBlur={e => {
//                   e.target.style.borderColor = theme.border;
//                   e.target.style.boxShadow = 'none';
//                 }}
//                 style={{ ...inputStyle, paddingRight: 48 }}
//                 autoComplete="current-password"
//               />
//               <button
//                 onClick={() => setShowPass(!showPass)}
//                 type="button"
//                 style={{
//                   position: 'absolute',
//                   right: 14,
//                   top: '50%',
//                   transform: 'translateY(-50%)',
//                   background: 'none',
//                   border: 'none',
//                   cursor: 'pointer',
//                   fontSize: 18,
//                   color: theme.textMuted,
//                   padding: 4,
//                   display: 'flex',
//                   alignItems: 'center',
//                   transition: 'color 0.2s',
//                 }}
//                 onMouseEnter={e => e.currentTarget.style.color = theme.text}
//                 onMouseLeave={e => e.currentTarget.style.color = theme.textMuted}
//               >
//                 {showPass ? '🙈' : '👁️'}
//               </button>
//             </div>
//           </div>

//           {/* Error */}
//           {error && (
//             <div style={{
//               color: theme.danger,
//               fontSize: 13,
//               fontWeight: 500,
//               textAlign: 'center',
//               background: theme.dangerLight,
//               padding: '10px 14px',
//               borderRadius: 10,
//               border: `1px solid ${theme.danger}25`,
//               animation: 'shake 0.4s ease',
//             }}>
//               ⚠️ {error}
//             </div>
//           )}

//           {/* Login Button */}
//           <button
//             type="button"
//             onClick={handleLogin}
//             disabled={loading}
//             style={{
//               width: '100%',
//               minHeight: 50,
//               padding: '14px',
//               borderRadius: 12,
//               border: 'none',
//               outline: 'none',
//               WebkitAppearance: 'none',
//               appearance: 'none',
//               // solid rang pehle (gradient na chale to bhi button dikhe), uske upar gradient
//               backgroundColor: loading ? '#6b7c85' : accent,
//               backgroundImage: loading ? 'none' : `linear-gradient(135deg, ${accent}, ${accentDark})`,
//               color: '#ffffff',
//               WebkitTextFillColor: '#ffffff',
//               fontSize: 16,
//               fontWeight: 700,
//               cursor: loading ? 'not-allowed' : 'pointer',
//               marginTop: 6,
//               transition: 'all 0.3s ease',
//               boxShadow: loading ? 'none' : '0 4px 16px rgba(0,168,132,0.35)',
//               letterSpacing: '0.3px',
//               display: 'flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               gap: 8,
//               fontFamily: 'inherit',
//             }}
//             onMouseEnter={e => {
//               if (!loading) {
//                 e.currentTarget.style.transform = 'translateY(-2px)';
//                 e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,168,132,0.45)';
//               }
//             }}
//             onMouseLeave={e => {
//               if (!loading) {
//                 e.currentTarget.style.transform = 'translateY(0)';
//                 e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,168,132,0.35)';
//               }
//             }}
//           >
//             {loading ? (
//               <>
//                 <span style={{
//                   width: 18,
//                   height: 18,
//                   border: '2px solid rgba(255,255,255,0.3)',
//                   borderTopColor: '#fff',
//                   borderRadius: '50%',
//                   animation: 'spin 0.8s linear infinite',
//                   display: 'inline-block',
//                 }} />
//                 Signing in...
//               </>
//             ) : (
//               <>Sign In</>
//             )}
//           </button>
//         </div>

//         {/* Footer */}
//         <div style={{
//           textAlign: 'center',
//           marginTop: 28,
//           paddingTop: 20,
//           borderTop: `1px solid ${theme.border}`,
//         }}>
//           <div style={{
//             color: theme.textLight,
//             fontSize: 12,
//             fontWeight: 500,
//           }}>
//             🔒 Secured by  VRN.INC
//           </div>
//         </div>
//       </div>

//       {/* CSS Animations */}
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         html, body, #root { width: 100%; min-height: 100vh; margin: 0; padding: 0; }
        
//         @keyframes spin {
//           to { transform: rotate(360deg); }
//         }
//         @keyframes shake {
//           0%, 100% { transform: translateX(0); }
//           25% { transform: translateX(-6px); }
//           75% { transform: translateX(6px); }
//         }
        
//         input::placeholder {
//           color: ${theme.textLight};
//           font-weight: 400;
//         }
//       `}</style>
//     </div>
//   );
// }




// src/components/LoginPage.jsx
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const LOGIN_THEMES = {
  light: {
    bg: '#f0f2f5',
    bgGradient: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
    surface: '#ffffff',
    surface2: '#f8f9fa',
    surface3: '#f0f2f5',
    surfaceHover: '#f5f6f8',
    text: '#1a1d21',
    textSecondary: '#3d4248',
    textMuted: '#8696a0',
    textLight: '#a0aab4',
    border: '#e9edef',
    cardBorder: '#e0e4e8',
    primary: '#0066ff',
    primaryLight: '#e8f0fe',
    primaryDark: '#0052cc',
    accent: '#00a884',
    accentLight: '#e7f8f2',
    accentDark: '#008f6f',
    danger: '#dc3545',
    dangerLight: '#fde8ea',
    warning: '#ff9800',
    warningLight: '#fff3e0',
    success: '#00c853',
    successLight: '#e8f5e9',
    info: '#2196f3',
    infoLight: '#e3f2fd',
    shadow: '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)',
    shadowMd: '0 4px 16px rgba(0,0,0,0.08), 0 8px 32px rgba(0,0,0,0.04)',
    shadowLg: '0 8px 32px rgba(0,0,0,0.1), 0 16px 48px rgba(0,0,0,0.06)',
    shadowXl: '0 12px 48px rgba(0,0,0,0.12), 0 24px 64px rgba(0,0,0,0.08)',
    navBg: 'rgba(255,255,255,0.85)',
    navBorder: 'rgba(0,0,0,0.06)',
    cardGradient: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
    overlayBg: 'rgba(0,0,0,0.3)',
    inputFocus: '0 0 0 3px rgba(0,102,255,0.15)',
    skeleton: '#e9edef',
  },
  dark: {
    bg: '#0b141a',
    bgGradient: 'linear-gradient(135deg, #0b141a 0%, #111b21 100%)',
    surface: '#1f2c34',
    surface2: '#233138',
    surface3: '#182229',
    surfaceHover: '#2a3942',
    text: '#e9edef',
    textSecondary: '#c5ccd2',
    textMuted: '#8696a0',
    textLight: '#667781',
    border: '#2a3942',
    cardBorder: '#2f3d47',
    primary: '#4d9bf0',
    primaryLight: '#1a2e42',
    primaryDark: '#6eb0f5',
    accent: '#00a884',
    accentLight: '#0c2e25',
    accentDark: '#06cf9c',
    danger: '#f15c6d',
    dangerLight: '#2d1619',
    warning: '#ffb74d',
    warningLight: '#2d2010',
    success: '#4caf50',
    successLight: '#0d2810',
    info: '#64b5f6',
    infoLight: '#0d1f30',
    shadow: '0 1px 3px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.2)',
    shadowMd: '0 4px 16px rgba(0,0,0,0.3), 0 8px 32px rgba(0,0,0,0.2)',
    shadowLg: '0 8px 32px rgba(0,0,0,0.35), 0 16px 48px rgba(0,0,0,0.25)',
    shadowXl: '0 12px 48px rgba(0,0,0,0.4), 0 24px 64px rgba(0,0,0,0.3)',
    navBg: 'rgba(31,44,52,0.9)',
    navBorder: 'rgba(255,255,255,0.06)',
    cardGradient: 'linear-gradient(145deg, #1f2c34 0%, #233138 100%)',
    overlayBg: 'rgba(0,0,0,0.5)',
    inputFocus: '0 0 0 3px rgba(77,155,240,0.2)',
    skeleton: '#2a3942',
  }
};

export default function LoginPage({ onLogin }) {
  // ThemeContext kaisa bhi ho (string 'dark'/'light' ya poora theme object) -> yahan sahi mode aur rang bante hain
  const ctx = useTheme() || {};
  const rawMode = ctx.mode || (typeof ctx.theme === 'string' ? ctx.theme : 'dark');
  const mode = rawMode === 'light' ? 'light' : 'dark';
  const theme = (ctx.theme && typeof ctx.theme === 'object') ? ctx.theme : LOGIN_THEMES[mode];
  const toggleTheme = ctx.toggleTheme || (() => {});
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  // Browser ko batao ki page apna theme khud sambhalta hai (auto dark-mode se button/inputs ke rang na bigdein)
  useEffect(() => {
    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      document.head.appendChild(meta);
    }
    meta.content = 'light dark';
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  // Agar theme me koi rang na mile to bhi button dikhe
  const accent = theme.accent || '#00a884';
  const accentDark = theme.accentDark || '#008f6f';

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
          top: 14,
          right: 14,
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: 10,
          padding: '5px 10px',
          color: theme.text,
          cursor: 'pointer',
          fontSize: 14,
          boxShadow: theme.shadow,
          transition: 'all 0.25s ease',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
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
        <span style={{ fontSize: 11, color: theme.textMuted }}>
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
            type="button"
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: '100%',
              minHeight: 50,
              padding: '14px',
              borderRadius: 12,
              border: 'none',
              outline: 'none',
              WebkitAppearance: 'none',
              appearance: 'none',
              // solid rang pehle (gradient na chale to bhi button dikhe), uske upar gradient
              backgroundColor: loading ? '#6b7c85' : accent,
              backgroundImage: loading ? 'none' : `linear-gradient(135deg, ${accent}, ${accentDark})`,
              color: '#ffffff',
              WebkitTextFillColor: '#ffffff',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 6,
              transition: 'all 0.3s ease',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(0,168,132,0.35)',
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
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,168,132,0.45)';
              }
            }}
            onMouseLeave={e => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,168,132,0.35)';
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