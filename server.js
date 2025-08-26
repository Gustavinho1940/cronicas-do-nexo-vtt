// =================================================================
// 1. IMPORTAÇÕES E CONFIGURAÇÕES INICIAIS
// =================================================================
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const http = require('http');
const { Server } = require("socket.io");
const { body, validationResult } = require('express-validator');
require('dotenv').config();
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const JWT_SECRET = 'q9A$Z_Cr0n1cas-N3x0-VTT@2o25!#Jorn4da-S3cr3ta';

// =================================================================
// 2. CONEXÃO COM O BANCO DE DADOS
// =================================================================
const MONGO_URI = "mongodb+srv://nexus:oZhA5ws1xsToczbv@nexus.nslcjkt.mongodb.net/?retryWrites=true&w=majority&appName=Nexus";

mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado ao MongoDB com sucesso!'))
    .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

// =================================================================
// 3. SCHEMAS E MODELS DO MONGOOSE
// =================================================================

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
const User = mongoose.model('User', UserSchema);

const CharacterSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    nex: { type: String, default: "5%" },
    class: { type: String, default: "Não Definida" },
    origin: { type: String, default: "Não Definida" },
    attributes: {
        AGI: { type: Number, default: 1 }, FOR: { type: Number, default: 1 },
        INT: { type: Number, default: 1 }, PRE: { type: Number, default: 1 },
        VIG: { type: Number, default: 1 },
    },
    stats: {
        life: { current: { type: Number, default: 10 }, max: { type: Number, default: 10 } },
        sanity: { current: { type: Number, default: 10 }, max: { type: Number, default: 10 } },
        effort: { current: { type: Number, default: 2 }, max: { type: Number, default: 2 } },
    },
    // Adicionar futuramente: skills: [], inventory: []
}, { timestamps: true });
const Character = mongoose.model('Character', CharacterSchema);

const GameSessionSchema = new mongoose.Schema({
    name: { type: String, required: true },
    gameMaster: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
});
const GameSession = mongoose.model('GameSession', GameSessionSchema);


// =================================================================
// 4. MIDDLEWARES
// =================================================================
app.use(cors()); 
app.use(express.json());
app.use(express.static('.')); 

const authMiddleware = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Acesso negado. Nenhum token fornecido.' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({ message: 'Token inválido.' });
    }
};

// =================================================================
// 5. ROTAS DA API
// =================================================================

// --- Rotas de Autenticação ---
app.post('/api/auth/register',
    body('email').isEmail().withMessage('Por favor, insira um e-mail válido.'),
    body('password').isLength({ min: 6 }).withMessage('A senha deve ter no mínimo 6 caracteres.'),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
        
        try { /* ...lógica de registro... */ } catch (error) { /* ...tratamento de erro... */ }
    }
);

app.post('/api/auth/login',
    body('email').isEmail().withMessage('Por favor, insira um e-mail válido.'),
    body('password').notEmpty().withMessage('A senha é obrigatória.'),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
        
        try { /* ...lógica de login... */ } catch (error) { /* ...tratamento de erro... */ }
    }
);


// --- Rotas de Personagens (CRUD Completo) ---
app.post('/api/characters', authMiddleware, 
    body('name').trim().notEmpty().withMessage('O nome do personagem é obrigatório.'),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
        
        try {
            const { name, nex, origin, class: characterClass } = req.body;
            const newCharacter = new Character({ userId: req.user.id, name, nex, origin, class: characterClass });
            await newCharacter.save();
            res.status(201).json(newCharacter);
        } catch (error) { res.status(500).json({ message: 'Erro ao criar personagem.' }); }
    }
);

app.get('/api/characters', authMiddleware, async (req, res) => {
    try {
        const characters = await Character.find({ userId: req.user.id });
        res.json(characters);
    } catch (error) { res.status(500).json({ message: 'Erro ao buscar personagens.' }); }
});

app.put('/api/characters/:id', authMiddleware, async (req, res) => {
    try {
        const updatedCharacter = await Character.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id }, // Garante que o usuário só pode editar seu próprio personagem
            req.body,
            { new: true } // Retorna o documento atualizado
        );
        if (!updatedCharacter) return res.status(404).json({ message: 'Personagem não encontrado ou acesso não autorizado.' });
        res.json(updatedCharacter);
    } catch (error) { res.status(500).json({ message: 'Erro ao atualizar personagem.' }); }
});

// --- Rotas de Mesas de Jogo ---
app.post('/api/sessions', authMiddleware,
    body('name').trim().notEmpty().withMessage('O nome da mesa é obrigatório.'),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

        try {
            const newSession = new GameSession({
                name: req.body.name,
                gameMaster: req.user.id,
                players: [req.user.id] // O mestre também é um jogador na lista
            });
            await newSession.save();
            res.status(201).json(newSession);
        } catch (error) { res.status(500).json({ message: 'Erro ao criar a mesa.' }); }
    }
);

app.get('/api/sessions', authMiddleware, async (req, res) => {
    try {
        // Encontra todas as mesas onde o ID do usuário está na lista de 'players' ou 'gameMaster'
        const sessions = await GameSession.find({ $or: [{ gameMaster: req.user.id }, { players: req.user.id }] });
        res.json(sessions);
    } catch (error) { res.status(500).json({ message: 'Erro ao buscar as mesas.' }); }
});

// =================================================================
// 6. LÓGICA DE TEMPO REAL (SOCKET.IO)
// =================================================================
io.on('connection', (socket) => {
    console.log('Um usuário se conectou via WebSocket:', socket.id);

    socket.on('join-session', (sessionId) => {
        socket.join(sessionId);
        console.log(`Usuário ${socket.id} entrou na sala da sessão ${sessionId}`);
    });

    socket.on('token-move', (data) => {
        socket.to(data.sessionId).emit('token-moved', data);
    });

    socket.on('send-chat-message', (data) => {
        // data = { sessionId, senderName, message }
        io.to(data.sessionId).emit('new-chat-message', {
            senderName: data.senderName,
            message: data.message,
            timestamp: new Date()
        });
    });

    socket.on('disconnect', () => {
        console.log('Um usuário se desconectou:', socket.id);
    });
});

// =================================================================
// 7. INICIAR O SERVIDOR
// =================================================================
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta http://localhost:${PORT}`);
});