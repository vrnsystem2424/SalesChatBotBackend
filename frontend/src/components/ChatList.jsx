// import { useTheme } from '../context/ThemeContext';

// export default function ChatList({ conversations, activePhone, search, onSearch, onSelect }) {
//   const { theme } = useTheme();

//   return (
//     <div style={{
//       width: '100%', maxWidth: 340,
//       background: theme.surface,
//       borderRight: `1px solid ${theme.border}`,
//       display: 'flex', flexDirection: 'column',
//       // Mobile: hide when chat is open (handled via CSS class)
//       flexShrink: 0
//     }}>
//       {/* Header */}
//       <div style={{
//         padding: '14px 16px', background: theme.surface,
//         borderBottom: `1px solid ${theme.border}`,
//         display: 'flex', alignItems: 'center', justifyContent: 'space-between'
//       }}>
//         <span style={{ color: theme.text, fontSize: 17, fontWeight: 600 }}>
//           Chats
//         </span>
//         <span style={{
//           background: theme.surface2, color: theme.textMuted,
//           borderRadius: 20, padding: '2px 10px', fontSize: 12
//         }}>
//           {conversations.length}
//         </span>
//       </div>

//       {/* Search */}
//       <div style={{ padding: '8px 12px', background: theme.bg }}>
//         <input
//           placeholder="🔍  Search..."
//           value={search}
//           onChange={e => onSearch(e.target.value)}
//           style={{
//             width: '100%', padding: '8px 14px',
//             borderRadius: 8, border: `1px solid ${theme.border}`,
//             background: theme.surface2, color: theme.text,
//             outline: 'none', fontSize: 14, boxSizing: 'border-box'
//           }}
//         />
//       </div>

//       {/* List */}
//       <div style={{ overflowY: 'auto', flex: 1 }}>
//         {conversations.length === 0 && (
//           <div style={{ color: theme.textMuted, textAlign: 'center', marginTop: 40, fontSize: 14 }}>
//             No conversations yet
//           </div>
//         )}
//         {conversations.map(c => (
//           <div
//             key={c.phoneNumber}
//             onClick={() => onSelect(c.phoneNumber)}
//             style={{
//               display: 'flex', alignItems: 'center',
//               padding: '12px 16px', cursor: 'pointer',
//               background: activePhone === c.phoneNumber ? theme.surface2 : 'transparent',
//               borderBottom: `1px solid ${theme.border}`,
//               transition: 'background 0.15s'
//             }}
//           >
//             <div style={{
//               width: 44, height: 44, borderRadius: '50%',
//               background: stringToColor(c.contactName || c.phoneNumber),
//               display: 'flex', alignItems: 'center', justifyContent: 'center',
//               color: '#fff', fontWeight: 700, fontSize: 17,
//               marginRight: 12, flexShrink: 0
//             }}>
//               {(c.contactName || c.phoneNumber)[0].toUpperCase()}
//             </div>

//             <div style={{ flex: 1, minWidth: 0 }}>
//               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
//                 <span style={{ color: theme.text, fontWeight: 500, fontSize: 14 }}>
//                   {c.contactName || c.phoneNumber}
//                 </span>
//                 <span style={{ color: theme.textMuted, fontSize: 11 }}>
//                   {formatTime(c.lastMessageTime)}
//                 </span>
//               </div>
//               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//                 <span style={{
//                   color: theme.textMuted, fontSize: 13,
//                   overflow: 'hidden', textOverflow: 'ellipsis',
//                   whiteSpace: 'nowrap', maxWidth: 180
//                 }}>
//                   {c.lastMessage}
//                 </span>
//                 {c.unreadCount > 0 && (
//                   <span style={{
//                     background: '#00a884', color: '#fff',
//                     borderRadius: '50%', minWidth: 20, height: 20,
//                     display: 'flex', alignItems: 'center', justifyContent: 'center',
//                     fontSize: 11, fontWeight: 700, padding: '0 5px', flexShrink: 0
//                   }}>
//                     {c.unreadCount}
//                   </span>
//                 )}
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function formatTime(dateStr) {
//   if (!dateStr) return '';
//   const date = new Date(dateStr);
//   const now = new Date();
//   if (date.toDateString() === now.toDateString()) {
//     return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
//   }
//   return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit' });
// }

// function stringToColor(str) {
//   const colors = ['#00a884', '#0063cb', '#7b2d8b', '#d4282d', '#e67e22', '#27ae60', '#2980b9'];
//   let hash = 0;
//   for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
//   return colors[Math.abs(hash) % colors.length];
// }







import { useTheme } from '../context/ThemeContext';

export default function ChatList({ conversations, activePhone, search, onSearch, onSelect }) {
  const { theme, mode } = useTheme();

  return (
    <div style={{
      width: '100%',
      background: theme.surface,
      borderRight: `1px solid ${theme.border}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      flexShrink: 0
    }}>

      {/* Header */}
      <div style={{
        padding: '14px 16px',
        background: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0
      }}>
        <span style={{ color: theme.text, fontSize: 17, fontWeight: 700 }}>
          Chats
        </span>
        <span style={{
          background: theme.accent + '22',
          color: theme.accent,
          borderRadius: 20,
          padding: '2px 10px',
          fontSize: 12,
          fontWeight: 600
        }}>
          {conversations.length}
        </span>
      </div>

      {/* Search */}
      <div style={{
        padding: '10px 12px',
        background: mode === 'dark' ? '#0d1117' : '#f0f2f5',
        flexShrink: 0
      }}>
        <div style={{ position: 'relative' }}>
          <span style={{
            position: 'absolute', left: 11, top: '50%',
            transform: 'translateY(-50%)',
            fontSize: 14, color: theme.textMuted,
            pointerEvents: 'none'
          }}>🔍</span>
          <input
            placeholder="Search name or number..."
            value={search}
            onChange={e => onSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px 9px 34px',
              borderRadius: 10,
              border: `1px solid ${theme.border}`,
              background: mode === 'dark' ? '#1a2028' : '#ffffff',
              color: theme.text,
              outline: 'none',
              fontSize: 13,
              boxSizing: 'border-box',
              transition: 'border 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = theme.accent}
            onBlur={e => e.target.style.borderColor = theme.border}
          />
        </div>
      </div>

      {/* List — scrollable */}
      <div style={{
        overflowY: 'auto',
        overflowX: 'hidden',
        flex: 1,
        scrollbarWidth: 'thin',
        scrollbarColor: mode === 'dark'
          ? '#2a3744 transparent'
          : '#c8d0da transparent',
      }}>
        {conversations.length === 0 && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            marginTop: 60, gap: 10
          }}>
            <div style={{ fontSize: 36 }}>💬</div>
            <div style={{ color: theme.textMuted, fontSize: 14 }}>
              No conversations yet
            </div>
          </div>
        )}

        {conversations.map(c => {
          const isActive = activePhone === c.phoneNumber;
          const name = c.contactName || c.phoneNumber;

          return (
            <div
              key={c.phoneNumber}
              onClick={() => onSelect(c.phoneNumber)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '11px 14px',
                cursor: 'pointer',
                background: isActive
                  ? (mode === 'dark' ? '#1f2e3d' : '#e8f5f1')
                  : 'transparent',
                borderBottom: `1px solid ${mode === 'dark' ? '#1a2535' : '#f0f0f0'}`,
                borderLeft: isActive
                  ? `3px solid ${theme.accent}`
                  : '3px solid transparent',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => {
                if (!isActive) e.currentTarget.style.background =
                  mode === 'dark' ? '#161f28' : '#f5f7fa';
              }}
              onMouseLeave={e => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              {/* Avatar */}
              <div style={{
                width: 46, height: 46, borderRadius: '50%',
                background: stringToColor(name),
                display: 'flex', alignItems: 'center',
                justifyContent: 'center',
                color: '#fff', fontWeight: 700, fontSize: 18,
                marginRight: 12, flexShrink: 0,
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
              }}>
                {name[0].toUpperCase()}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 4
                }}>
                  <span style={{
                    color: theme.text,
                    fontWeight: c.unreadCount > 0 ? 700 : 500,
                    fontSize: 14,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 160
                  }}>
                    {name}
                  </span>
                  <span style={{
                    color: c.unreadCount > 0 ? theme.accent : theme.textMuted,
                    fontSize: 11,
                    flexShrink: 0,
                    marginLeft: 6,
                    fontWeight: c.unreadCount > 0 ? 600 : 400
                  }}>
                    {formatTime(c.lastMessageTime)}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{
                    color: c.unreadCount > 0 ? theme.text : theme.textMuted,
                    fontSize: 13,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 185,
                    fontWeight: c.unreadCount > 0 ? 500 : 400
                  }}>
                    {c.lastMessage}
                  </span>

                  {c.unreadCount > 0 && (
                    <span style={{
                      background: theme.accent,
                      color: '#fff',
                      borderRadius: '50%',
                      minWidth: 20, height: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                      padding: '0 5px',
                      flexShrink: 0,
                      marginLeft: 6
                    }}>
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Helpers ──
function formatTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }
  const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit' });
}

function stringToColor(str) {
  const colors = [
    '#00a884', '#0063cb', '#7b2d8b',
    '#d4282d', '#e67e22', '#27ae60',
    '#2980b9', '#8e44ad', '#16a085'
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++)
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}