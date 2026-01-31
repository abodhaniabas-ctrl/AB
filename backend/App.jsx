import { useState, useEffect } from 'react';
import './index.css';

const API_URL = 'http://localhost:3000/api/todos';

function App() {
    const [todos, setTodos] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    // Fetch todos from backend
    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();
            setTodos(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching todos:', error);
            setLoading(false);
        }
    };

    // Add new todo
    const addTodo = async (e) => {
        e.preventDefault();
        if (inputValue.trim() === '') return;

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: inputValue }),
            });
            const newTodo = await response.json();
            setTodos([newTodo, ...todos]);
            setInputValue('');
        } catch (error) {
            console.error('Error adding todo:', error);
        }
    };

    // Toggle todo completion
    const toggleTodo = async (id, completed) => {
        try {
            await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !completed }),
            });
            setTodos(
                todos.map((todo) =>
                    todo.id === id ? { ...todo, completed: !completed } : todo
                )
            );
        } catch (error) {
            console.error('Error toggling todo:', error);
        }
    };

    // Delete todo
    const deleteTodo = async (id) => {
        try {
            await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
            });
            setTodos(todos.filter((todo) => todo.id !== id));
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    };

    // Filter todos
    const filteredTodos = todos.filter((todo) => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
    });

    // Calculate stats
    const totalTodos = todos.length;
    const completedTodos = todos.filter((todo) => todo.completed).length;
    const activeTodos = totalTodos - completedTodos;

    return (
        <div className="app-container">
            <header className="app-header">
                <h1 className="app-title">TaskFlow</h1>
                <p className="app-subtitle">Organize your life, one task at a time</p>
            </header>

            <form className="todo-form" onSubmit={addTodo}>
                <div className="input-group">
                    <input
                        type="text"
                        className="todo-input"
                        placeholder="What needs to be done?"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        id="todo-input"
                    />
                    <button type="submit" className="btn btn-primary" id="add-todo-btn">
                        <span>Add Task</span>
                        <span>+</span>
                    </button>
                </div>
            </form>

            <div className="filters">
                <button
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                    id="filter-all"
                >
                    All ({totalTodos})
                </button>
                <button
                    className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                    onClick={() => setFilter('active')}
                    id="filter-active"
                >
                    Active ({activeTodos})
                </button>
                <button
                    className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                    id="filter-completed"
                >
                    Completed ({completedTodos})
                </button>
            </div>

            <div className="todo-list">
                {loading ? (
                    <div className="empty-state">
                        <div className="empty-icon">⏳</div>
                        <p className="empty-text">Loading your tasks...</p>
                    </div>
                ) : filteredTodos.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">
                            {filter === 'completed' ? '🎉' : filter === 'active' ? '✨' : '📝'}
                        </div>
                        <p className="empty-text">
                            {filter === 'completed'
                                ? 'No completed tasks yet'
                                : filter === 'active'
                                    ? 'No active tasks'
                                    : 'No tasks yet'}
                        </p>
                        <p className="empty-subtext">
                            {filter === 'all'
                                ? 'Add your first task to get started!'
                                : 'Try a different filter'}
                        </p>
                    </div>
                ) : (
                    filteredTodos.map((todo, index) => (
                        <div
                            key={todo.id}
                            className="todo-item"
                            style={{ animationDelay: `${index * 0.05}s` }}
                            id={`todo-item-${todo.id}`}
                        >
                            <div
                                className={`todo-checkbox ${todo.completed ? 'checked' : ''}`}
                                onClick={() => toggleTodo(todo.id, todo.completed)}
                                id={`todo-checkbox-${todo.id}`}
                            />
                            <div
                                className={`todo-text ${todo.completed ? 'completed' : ''}`}
                                onClick={() => toggleTodo(todo.id, todo.completed)}
                            >
                                {todo.title}
                            </div>
                            <button
                                className="delete-btn"
                                onClick={() => deleteTodo(todo.id)}
                                id={`delete-btn-${todo.id}`}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </div>

            {totalTodos > 0 && (
                <div className="stats">
                    <div className="stat-item">
                        <div className="stat-value">{totalTodos}</div>
                        <div className="stat-label">Total</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{activeTodos}</div>
                        <div className="stat-label">Active</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value">{completedTodos}</div>
                        <div className="stat-label">Completed</div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
