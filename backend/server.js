

// const express = require('express');
// const http = require('http');
// const { Server } = require('socket.io');
// const cors = require('cors');
// const { validateEnv } = require('./config/env');
// const connectDB = require('./config/db');

// // Import routers
// const leadsRouter = require('./Router/fatchNumber/leadRouter');
// const webhookRouter = require("./Router/webhookRouter");
// const chatRouter = require("./Router/chatRouter");

// const app = express();
// const server = http.createServer(app); // ← wrap karo

// // Socket.io init
// const io = new Server(server, {
//   cors: {
//     origin: process.env.CLIENT_URL || '*',
//     methods: ['GET', 'POST']
//   }
// });

// // io globally accessible (controllers me req.app.get('io') se milega)
// app.set('io', io);

// io.on('connection', (socket) => {
//   console.log('🟢 Dashboard connected:', socket.id);
//   socket.on('disconnect', () => {
//     console.log('🔴 Dashboard disconnected:', socket.id);
//   });
// });

// // 1. CORS
// app.use(cors({
//   origin: process.env.CLIENT_URL || '*',
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization'],
//   credentials: true
// }));

// // 2. Body Parsing
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // 3. OPTIONS Preflight
// app.use((req, res, next) => {
//   if (req.method === 'OPTIONS') {
//     res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_URL || '*');
//     res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
//     return res.status(200).end();
//   }
//   next();
// });

// // 4. Validate Environment + Connect DB
// validateEnv();
// connectDB();

// // 5. Routes
// app.use('/api/leads', leadsRouter);
// app.use("/api/chat", chatRouter); // ← Dashboard APIs
// app.use("/api", webhookRouter);

// // 7. Health Check
// app.get('/', (req, res) => {
//   res.json({ message: 'FMS Backend Running!', time: new Date().toISOString() });
// });

// // 8. Start Server — app.listen नहीं, server.listen
// const PORT = process.env.PORT || 5000;
// server.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
//   console.log(`CORS enabled for: ${process.env.CLIENT_URL || 'all origins'}`);
//   console.log(`Leads API available at: http://localhost:${PORT}/api/leads/fetch-numbers`);
// });







const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const { validateEnv } = require('./config/env');
const connectDB = require('./config/db');

// Import routers
const leadsRouter = require('./Router/fatchNumber/leadRouter');
const webhookRouter = require("./Router/webhookRouter");
const chatRouter = require("./Router/chatRouter");

const app = express();
const server = http.createServer(app); // ← wrap karo

// Socket.io init
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  }
});

// io globally accessible (controllers me req.app.get('io') se milega)
app.set('io', io);

io.on('connection', (socket) => {
  console.log('🟢 Dashboard connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('🔴 Dashboard disconnected:', socket.id);
  });
});

// 1. CORS
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// 2. Body Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2.5 Static file serving (brochures/PDFs for WhatsApp bot)
app.use('/files', express.static(path.join(__dirname, 'public')));

// 3. OPTIONS Preflight
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_URL || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(200).end();
  }
  next();
});

// 4. Validate Environment + Connect DB
validateEnv();
connectDB();

// 5. Routes
app.use('/api/leads', leadsRouter);
app.use("/api/chat", chatRouter); // ← Dashboard APIs
app.use("/api", webhookRouter);

// 7. Health Check
app.get('/', (req, res) => {
  res.json({ message: 'FMS Backend Running!', time: new Date().toISOString() });
});

// 8. Start Server — app.listen नहीं, server.listen
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`CORS enabled for: ${process.env.CLIENT_URL || 'all origins'}`);
  console.log(`Leads API available at: http://localhost:${PORT}/api/leads/fetch-numbers`);
  console.log(`Brochures served at: http://localhost:${PORT}/files/brochures/`);
});