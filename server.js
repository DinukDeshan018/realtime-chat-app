const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Store online users: socket.id -> username
const users = {};

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle user joining
    socket.on('join', (username) => {
        users[socket.id] = username;
        
        // Notify everyone that user joined
        socket.broadcast.emit('chat message', {
            user: 'System',
            text: `${username} joined the chat.`,
            type: 'system'
        });

        // Send updated user list to ALL connected clients
        io.emit('users update', Object.values(users));
    });

    // Handle typing events
    socket.on('typing', (username) => {
        socket.broadcast.emit('typing', username);
    });

    socket.on('stop typing', () => {
        socket.broadcast.emit('stop typing');
    });

    // Handle incoming messages
    socket.on('chat message', (msg) => {
        io.emit('chat message', msg);
    });

    // Handle user disconnect
    socket.on('disconnect', () => {
        const username = users[socket.id];
        if (username) {
            delete users[socket.id];
            
            // Notify everyone user left
            io.emit('chat message', {
                user: 'System',
                text: `${username} left the chat.`,
                type: 'system'
            });

            // Update user list
            io.emit('users update', Object.values(users));
        }
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
