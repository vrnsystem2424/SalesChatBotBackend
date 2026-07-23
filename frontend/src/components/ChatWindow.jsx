// import { useTheme } from '../context/ThemeContext';

// export default function ChatWindow({ activePhone, activeConvo, messages, input, onInput, onSend, messagesEndRef }) {
//   const { theme } = useTheme();

//   if (!activePhone) {
//     return (
//       <div style={{
//         flex: 1, display: 'flex', flexDirection: 'column',
//         alignItems: 'center', justifyContent: 'center',
//         background: theme.bg
//       }}>
//         <div style={{ fontSize: 56 }}>💬</div>
//         <div style={{ color: theme.text, fontSize: 20, marginTop: 16, fontWeight: 500 }}>
//           WhatsApp CRM
//         </div>
//         <div style={{ color: theme.textMuted, fontSize: 14, marginTop: 8 }}>
//           Select a conversation to start
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

//       {/* Header */}
//       <div style={{
//         padding: '10px 16px', background: theme.surface,
//         display: 'flex', alignItems: 'center', gap: 12,
//         borderBottom: `1px solid ${theme.border}`, flexShrink: 0
//       }}>
//         <div style={{
//           width: 38, height: 38, borderRadius: '50%',
//           background: '#00a884', display: 'flex',
//           alignItems: 'center', justifyContent: 'center',
//           color: '#fff', fontWeight: 700, fontSize: 15, flexShrink: 0
//         }}>
//           {(activeConvo?.contactName || activePhone)[0].toUpperCase()}
//         </div>
//         <div>
//           <div style={{ color: theme.text, fontWeight: 600, fontSize: 15 }}>
//             {activeConvo?.contactName || activePhone}
//           </div>
//           <div style={{ color: theme.textMuted, fontSize: 12 }}>{activePhone}</div>
//         </div>
//       </div>

//       {/* Messages */}
//       <div style={{
//         flex: 1, overflowY: 'auto',
//         padding: '16px 5%',
//         background: theme.mode === 'dark' ? '#0b141a' : '#efeae2',
//         display: 'flex', flexDirection: 'column', gap: 4
//       }}>
//         {messages.length === 0 && (
//           <div style={{ color: theme.textMuted, textAlign: 'center', marginTop: 40, fontSize: 14 }}>
//             No messages yet
//           </div>
//         )}
//         {messages.map(m => (
//           <div key={m._id} style={{
//             display: 'flex',
//             justifyContent: m.direction === 'outbound' ? 'flex-end' : 'flex-start'
//           }}>
//             <div style={{
//               maxWidth: '70%', padding: '8px 12px',
//               borderRadius: m.direction === 'outbound' ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
//               background: m.direction === 'outbound'
//                 ? (theme.mode === 'dark' ? '#005c4b' : '#d9fdd3')
//                 : theme.surface,
//               color: theme.text, fontSize: 14, lineHeight: 1.5,
//               boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
//             }}>
//               <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
//                 {m.content}
//               </div>
//               <div style={{
//                 color: theme.textMuted, fontSize: 11,
//                 textAlign: 'right', marginTop: 4,
//                 display: 'flex', justifyContent: 'flex-end', gap: 4, alignItems: 'center'
//               }}>
//                 {new Date(m.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
//                 {m.direction === 'outbound' && (
//                   <span style={{ color: '#00a884' }}>✓✓</span>
//                 )}
//               </div>
//             </div>
//           </div>
//         ))}
//         <div ref={messagesEndRef} />
//       </div>

//       {/* Input */}
//       <div style={{
//         padding: '10px 12px', background: theme.surface,
//         display: 'flex', gap: 8, alignItems: 'center',
//         borderTop: `1px solid ${theme.border}`, flexShrink: 0
//       }}>
//         <input
//           value={input}
//           onChange={e => onInput(e.target.value)}
//           onKeyDown={e => e.key === 'Enter' && onSend()}
//           placeholder="Type a message..."
//           style={{
//             flex: 1, padding: '10px 16px',
//             borderRadius: 24,
//             border: `1px solid ${theme.border}`,
//             background: theme.surface2, color: theme.text,
//             outline: 'none', fontSize: 15
//           }}
//         />
//         <button onClick={onSend} style={{
//           width: 42, height: 42, borderRadius: '50%',
//           border: 'none', background: '#00a884',
//           cursor: 'pointer', color: '#fff',
//           fontSize: 18, display: 'flex',
//           alignItems: 'center', justifyContent: 'center',
//           flexShrink: 0
//         }}>
//           ➤
//         </button>
//       </div>
//     </div>
//   );
// }






import { useTheme } from '../context/ThemeContext';

export default function ChatWindow({ activePhone, activeConvo, messages, input, onInput, onSend, messagesEndRef }) {
  const { theme, mode } = useTheme();

  if (!activePhone) {
    return (
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: mode === 'dark' ? '#0d1117' : '#f0ece4'
      }}>
        <div style={{ fontSize: 56 }}>💬</div>
        <div style={{ color: theme.text, fontSize: 20, marginTop: 16, fontWeight: 500 }}>
          WhatsApp CRM
        </div>
        <div style={{ color: theme.textMuted, fontSize: 14, marginTop: 8 }}>
          Select a conversation to start
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{
        padding: '10px 16px', background: theme.surface,
        display: 'flex', alignItems: 'center', gap: 12,
        borderBottom: `1px solid ${theme.border}`, flexShrink: 0
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: '#00a884', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 15, flexShrink: 0
        }}>
          {(activeConvo?.contactName || activePhone)[0].toUpperCase()}
        </div>
        <div>
          <div style={{ color: theme.text, fontWeight: 600, fontSize: 15 }}>
            {activeConvo?.contactName || activePhone}
          </div>
          <div style={{ color: theme.textMuted, fontSize: 12 }}>{activePhone}</div>
        </div>
      </div>

      {/* Messages — scrollable */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '16px 5%',
        background: mode === 'dark' ? '#0d1117' : '#f0ece4',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        // Custom scrollbar
        scrollbarWidth: 'thin',
        scrollbarColor: mode === 'dark' ? '#2a3744 transparent' : '#c0c8d0 transparent',
      }}>
        {messages.length === 0 && (
          <div style={{ color: theme.textMuted, textAlign: 'center', marginTop: 40, fontSize: 14 }}>
            No messages yet
          </div>
        )}
        {messages.map(m => (
          <div key={m._id} style={{
            display: 'flex',
            justifyContent: m.direction === 'outbound' ? 'flex-end' : 'flex-start'
          }}>
            <div style={{
              maxWidth: '68%',
              padding: '9px 13px',
              borderRadius: m.direction === 'outbound'
                ? '14px 3px 14px 14px'
                : '3px 14px 14px 14px',
              background: m.direction === 'outbound'
                ? (mode === 'dark' ? '#005c4b' : '#d9fdd3')
                : (mode === 'dark' ? '#1f2c38' : '#ffffff'),
              color: mode === 'dark' ? '#e8edf2' : '#0f1a2a',
              fontSize: 14, lineHeight: 1.6,
              boxShadow: mode === 'dark'
                ? '0 1px 4px rgba(0,0,0,0.4)'
                : '0 1px 3px rgba(0,0,0,0.1)',
            }}>
              <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {m.content}
              </div>
              <div style={{
                fontSize: 11, marginTop: 5,
                textAlign: 'right',
                color: mode === 'dark' ? '#8696a0' : '#667781',
                display: 'flex', justifyContent: 'flex-end',
                alignItems: 'center', gap: 4
              }}>
                {new Date(m.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                {m.direction === 'outbound' && (
                  <span style={{ color: '#53bdeb', fontSize: 13 }}>✓✓</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '10px 12px',
        background: mode === 'dark' ? '#1a2028' : '#f0f2f5',
        display: 'flex', gap: 8, alignItems: 'center',
        borderTop: `1px solid ${theme.border}`, flexShrink: 0
      }}>
        <input
          value={input}
          onChange={e => onInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onSend()}
          placeholder="Type a message..."
          style={{
            flex: 1, padding: '10px 16px',
            borderRadius: 24,
            border: `1px solid ${theme.border}`,
            background: mode === 'dark' ? '#2a3744' : '#ffffff',
            color: theme.text,
            outline: 'none', fontSize: 15
          }}
        />
        <button onClick={onSend} style={{
          width: 44, height: 44, borderRadius: '50%',
          border: 'none', background: '#00a884',
          cursor: 'pointer', color: '#fff',
          fontSize: 18, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: '0 2px 8px #00a88440'
        }}>
          ➤
        </button>
      </div>
    </div>
  );
}