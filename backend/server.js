import express from 'express';
import cors from 'cors';
import { getAllTodos, createTodo, updateTodo, deleteTodo } from './database.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// GET all todos
app.get('/api/todos', (req, res) => {
    try {
        const todos = getAllTodos(); // Changed from .all()
        res.json(todos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create new todo
app.post('/api/todos', (req, res) => {
    try {
        const { title } = req.body;

        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Title is required' });
        }

        // Changed result structure handling
        const result = createTodo(title.trim());
        const newTodo = {
            id: result.lastInsertRowid,
            title: title.trim(),
            completed: 0,
            created_at: new Date().toISOString()
        };

        res.status(201).json(newTodo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update todo (toggle completion)
app.put('/api/todos/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { completed } = req.body;

        // Changed parameter order to match new database.js
        const result = updateTodo(completed, id);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json({ id: parseInt(id), completed: completed ? 1 : 0 });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE todo
app.delete('/api/todos/:id', (req, res) => {
    try {
        const { id } = req.params;
        const result = deleteTodo(id);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json({ message: 'Todo deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
