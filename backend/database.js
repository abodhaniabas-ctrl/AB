import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_FILE = join(__dirname, 'todos.json');

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// Helper to read data
const readData = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

// Helper to write data
const writeData = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

export const getAllTodos = () => {
  const todos = readData();
  // Sort by created_at DESC
  return todos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

export const getTodoById = (id) => {
  const todos = readData();
  return todos.find(t => t.id === parseInt(id));
};

export const createTodo = (title) => {
  const todos = readData();
  const newTodo = {
    id: Date.now(), // Simple unique ID using timestamp
    title,
    completed: 0,
    created_at: new Date().toISOString()
  };
  todos.push(newTodo);
  writeData(todos);
  return { lastInsertRowid: newTodo.id };
};

export const updateTodo = (completed, id) => {
  const todos = readData();
  const index = todos.findIndex(t => t.id === parseInt(id));

  if (index === -1) {
    return { changes: 0 };
  }

  todos[index].completed = completed ? 1 : 0;
  writeData(todos);
  return { changes: 1 };
};

export const deleteTodo = (id) => {
  let todos = readData();
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== parseInt(id));

  if (todos.length === initialLength) {
    return { changes: 0 };
  }

  writeData(todos);
  return { changes: 1 };
};
