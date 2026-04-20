require('dotenv').config();

const http = require('http');

const { connectDB } = require('./src/config/db');
const { initSocket } = require('./src/sockets');
const createApp = require('./src/app');

const app = createApp();
const server = http.createServer(app);
const io = initSocket(server, process.env.FRONTEND_ORIGIN || 'http://localhost:3000');
app.set('io', io);

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(port, () => {
      console.log(`Backend listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
