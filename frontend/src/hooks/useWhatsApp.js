
// import { useEffect, useState, useRef } from 'react';
// import { io } from 'socket.io-client';
// import axios from 'axios';

// const socket = io('http://localhost:5000');
// const API = 'http://localhost:5000/api/chat';

// export default function useWhatsApp() {
//   const [conversations, setConversations] = useState([]);
//   const [activePhone, setActivePhone]     = useState(null);
//   const [messages, setMessages]           = useState([]);
//   const [input, setInput]                 = useState('');
//   const [search, setSearch]               = useState('');
//   const messagesEndRef                    = useRef(null);

//   useEffect(() => {
//     axios.get(`${API}/conversations`).then(r => setConversations(r.data));
//   }, []);

//   useEffect(() => {
//     socket.on('new_message', ({ conversation, message }) => {
//       setConversations(prev => {
//         const exists = prev.find(c => c.phoneNumber === conversation.phoneNumber);
//         if (exists) return [{ ...conversation }, ...prev.filter(c => c.phoneNumber !== conversation.phoneNumber)];
//         return [conversation, ...prev];
//       });
//       if (message.phoneNumber === activePhone) {
//         setMessages(prev => [...prev, message]);
//       }
//     });
//     return () => socket.off('new_message');
//   }, [activePhone]);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   const openChat = async (phone) => {
//     setActivePhone(phone);
//     const r = await axios.get(`${API}/messages/${phone}`);
//     setMessages(r.data);
//     setConversations(prev =>
//       prev.map(c => c.phoneNumber === phone ? { ...c, unreadCount: 0 } : c)
//     );
//   };

//   const sendMsg = async () => {
//     if (!input.trim() || !activePhone) return;
//     await axios.post(`${API}/send`, { phoneNumber: activePhone, message: input });
//     setInput('');
//   };

//   const filteredConvos = conversations.filter(c =>
//     c.phoneNumber.includes(search) ||
//     (c.contactName || '').toLowerCase().includes(search.toLowerCase())
//   );

//   const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
//   const activeConvo = conversations.find(c => c.phoneNumber === activePhone);

//   return {
//     conversations,
//     filteredConvos,
//     activePhone,
//     activeConvo,
//     messages,
//     input,
//     search,
//     messagesEndRef,
//     totalUnread,
//     setInput,
//     setSearch,
//     openChat,
//     sendMsg,
//   };
// }





import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

// ✅ Use environment variables (works in local + production)
const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const socket = io(SOCKET_URL);
const API = `${BACKEND_URL}/api/chat`;

export default function useWhatsApp() {
  const [conversations, setConversations] = useState([]);
  const [activePhone, setActivePhone]     = useState(null);
  const [messages, setMessages]           = useState([]);
  const [input, setInput]                 = useState('');
  const [search, setSearch]               = useState('');
  const messagesEndRef                    = useRef(null);

  useEffect(() => {
    axios.get(`${API}/conversations`).then(r => setConversations(r.data));
  }, []);

  useEffect(() => {
    socket.on('new_message', ({ conversation, message }) => {
      setConversations(prev => {
        const exists = prev.find(c => c.phoneNumber === conversation.phoneNumber);
        if (exists) return [{ ...conversation }, ...prev.filter(c => c.phoneNumber !== conversation.phoneNumber)];
        return [conversation, ...prev];
      });
      if (message.phoneNumber === activePhone) {
        setMessages(prev => [...prev, message]);
      }
    });
    return () => socket.off('new_message');
  }, [activePhone]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openChat = async (phone) => {
    setActivePhone(phone);
    const r = await axios.get(`${API}/messages/${phone}`);
    setMessages(r.data);
    setConversations(prev =>
      prev.map(c => c.phoneNumber === phone ? { ...c, unreadCount: 0 } : c)
    );
  };

  const sendMsg = async () => {
    if (!input.trim() || !activePhone) return;
    await axios.post(`${API}/send`, { phoneNumber: activePhone, message: input });
    setInput('');
  };

  const filteredConvos = conversations.filter(c =>
    c.phoneNumber.includes(search) ||
    (c.contactName || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const activeConvo = conversations.find(c => c.phoneNumber === activePhone);

  return {
    conversations,
    filteredConvos,
    activePhone,
    activeConvo,
    messages,
    input,
    search,
    messagesEndRef,
    totalUnread,
    setInput,
    setSearch,
    openChat,
    sendMsg,
  };
}