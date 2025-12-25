import { Server } from 'socket.io';
import express from 'express';
import http from 'http';
import dbConnect from './config/db.js';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import messageRoutes from './routes/message.routes.js';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import Message from './models/Message.js';


dotenv.config();
const app = express();
const server = http.createServer(app);
const PORT = 5000;
const onlineUsers = new Map();

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

dbConnect();


const io = new Server(server, {
    cors:{
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});


io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Unauthorized"));

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = user;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on('connection', (socket) => {
    console.log('User connected', socket.id);

    onlineUsers.set(socket.user.id, socket.id);

    socket.on("privateMessage", async({receiverId, text}) => {
        const message = await Message.create({
            sender: socket.user.id,
            receiver: receiverId,
            text
        });

        const receiverSocket = onlineUsers.get(receiverId);

        if (receiverSocket) {
            io.to(receiverSocket).emit("receiverPrivateMessage", message);
        }

        socket.emit("receivePrivateMessage", message);

        socket.on('disconnect', () => {
            onlineUsers.delete(socket.user.id);
        });
    });
    //received msg from client
    // socket.on('sendMessage', (data) => {
    //     console.log('message received', data);

    //     //send msgs to all clients
    //     io.emit('receiveMessage', {
    //         id: socket.id,
    //         text: data.text
    //     });
    // });

    // socket.on('disconnect', () => {
    //     console.log('User disconnected', socket.id);
    // });
});



server.listen(PORT, () => {
    console.log('Server running on', PORT);
});