const socket = io();

const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const messagesList = document.getElementById('messages');
const sendBtn = document.getElementById('sendBtn');
const usernameInput = document.getElementById('usernameInput');
const joinBtn = document.getElementById('joinBtn');
const typingIndicator = document.getElementById('typingIndicator');
const usersList = document.getElementById('usersList');
const userCount = document.getElementById('userCount');

let currentUsername = '';
let typingTimer;

// Join chat
joinBtn.addEventListener('click', () => {
    const name = usernameInput.value.trim();
    if (name) {
        currentUsername = name;
        
        // Tell the server we joined
        socket.emit('join', currentUsername);

        usernameInput.disabled = true;
        joinBtn.disabled = true;
        messageInput.disabled = false;
        sendBtn.disabled = false;
        messageInput.focus();
    } else {
        alert("Please enter a name first.");
    }
});

// Send message
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (messageInput.value && currentUsername) {
        socket.emit('chat message', {
            user: currentUsername,
            text: messageInput.value,
            type: 'chat'
        });
        messageInput.value = '';
        
        // Stop typing immediately when sending
        socket.emit('stop typing');
    }
});

// Typing indicator logic
messageInput.addEventListener('input', () => {
    if (currentUsername) {
        socket.emit('typing', currentUsername);
        
        // Clear previous timer
        clearTimeout(typingTimer);
        
        // Set a timer to stop typing after 1.5 seconds of inactivity
        typingTimer = setTimeout(() => {
            socket.emit('stop typing');
        }, 1500);
    }
});

// Receive message
socket.on('chat message', (msg) => {
    const item = document.createElement('li');
    
    if (msg.type === 'system') {
        item.classList.add('message-system');
        item.textContent = msg.text;
    } else {
        if (msg.user === currentUsername) {
            item.classList.add('message-sent');
        } else {
            item.classList.add('message-received');
        }
        item.innerHTML = `<div class="username-tag">${msg.user}</div><div>${msg.text}</div>`;
    }

    messagesList.appendChild(item);
    messagesList.scrollTop = messagesList.scrollHeight;
});

// Handle typing events from server
socket.on('typing', (username) => {
    typingIndicator.textContent = `${username} is typing...`;
    typingIndicator.classList.remove('hidden');
});

socket.on('stop typing', () => {
    typingIndicator.classList.add('hidden');
});

// Handle users list update
socket.on('users update', (users) => {
    usersList.innerHTML = ''; // Clear current list
    userCount.textContent = users.length;
    
    users.forEach(user => {
        const li = document.createElement('li');
        li.innerHTML = `<div class="status-dot"></div> ${user}`;
        usersList.appendChild(li);
    });
});
