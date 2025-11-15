// projects/todo-app/script.js
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const itemsLeft = document.getElementById('items-left');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));

  // localStorage key
  const STORAGE_KEY = 'todo-app-v1';

  // In-memory store (will be initialized from localStorage)
  let todos = []; // { id: string, text: string, completed: boolean }
  let currentFilter = 'all'; // 'all' | 'active' | 'completed'

  // Utility: generate simple unique id
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Persist to localStorage
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (err) {
      console.error('Failed to save todos to localStorage', err);
    }
  }

  // Load from localStorage
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(p => ({
        id: p.id || uid(),
        text: (p.text || '').toString(),
        completed: !!p.completed
      }));
      return [];
    } catch (err) {
      console.error('Failed to load todos from localStorage', err);
      return [];
    }
  }

  // Initialize
  todos = load();

  // Filter helpers
  function matchesFilter(todo) {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return !!todo.completed;
    return true; // all
  }

  // Render function: draws todos to the DOM from `todos`
  function render() {
    // Clear list
    todoList.innerHTML = '';

    // Create DOM nodes for each todo that matches filter
    todos.filter(matchesFilter).forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');
      li.dataset.id = todo.id;

      // left: checkbox + text (text is editable on dblclick)
      const left = document.createElement('div');
      left.className = 'todo-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.completed;
      checkbox.setAttribute('aria-label', 'Mark todo complete');

      const text = document.createElement('span');
      text.className = 'text';
      text.textContent = todo.text;
      text.tabIndex = 0; // focusable for keyboard

      left.appendChild(checkbox);
      left.appendChild(text);

      // right: delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'todo-delete';
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.setAttribute('aria-label', 'Delete todo');

      li.appendChild(left);
      li.appendChild(delBtn);
      todoList.appendChild(li);

      // Event: toggle complete
      checkbox.addEventListener('change', () => {
        todo.completed = checkbox.checked;
        li.classList.toggle('completed', todo.completed);
        updateItemsLeft();
        save();
        // If filter hides this item now, re-render so it's removed from view
        if (!matchesFilter(todo)) render();
      });

      // Event: delete
      delBtn.addEventListener('click', () => {
        todos = todos.filter(t => t.id !== todo.id);
        render();
        save();
      });

      // Editing: double-click or Enter key on focused text to edit
      const startEdit = () => {
        // Prevent multiple inputs
        if (li.querySelector('.edit-input')) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'edit-input';
        input.value = todo.text;
        input.setAttribute('aria-label', 'Edit todo');
        // Replace text element with input
        left.replaceChild(input, text);
        input.focus();
        // Move caret to end
        input.setSelectionRange(input.value.length, input.value.length);

        const finishSave = () => {
          const newVal = (input.value || '').trim();
          if (!newVal) {
            // If empty, keep original text (or optionally delete)
            // We'll mark invalid briefly and refocus
            input.classList.add('invalid');
            setTimeout(() => input.classList.remove('invalid'), 600);
            input.focus();
            return;
          }
          todo.text = newVal;
          save();
          render(); // re-render to restore text element
        };

        const cancelEdit = () => {
          render(); // restore previous UI
        };

        // Save on blur
        input.addEventListener('blur', () => {
          finishSave();
        });

        // Key handling inside edit input
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            input.blur(); // triggers finishSave
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            cancelEdit();
          }
        });
      };

      // Mouse & keyboard triggers for edit
      text.addEventListener('dblclick', startEdit);
      text.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          startEdit();
        }
      });
    });

    updateItemsLeft();

    // Disable clear button when no completed items
    const hasCompleted = todos.some(t => t.completed);
    if (clearCompletedBtn) clearCompletedBtn.disabled = !hasCompleted;

    // Update filter button aria states
    filterButtons.forEach(btn => {
      const f = btn.dataset.filter;
      btn.setAttribute('aria-pressed', f === currentFilter ? 'true' : 'false');
    });
  }

  // Update the counter (items left)
  function updateItemsLeft() {
    const left = todos.filter(t => !t.completed).length;
    itemsLeft.textContent = left;
  }

  // Form submit: add new todo
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = (todoInput.value || '').trim();
    if (!value) {
      todoInput.focus();
      todoInput.classList.add('invalid');
      setTimeout(() => todoInput.classList.remove('invalid'), 700);
      return;
    }

    const newTodo = {
      id: uid(),
      text: value,
      completed: false
    };

    todos.unshift(newTodo); // newest on top
    todoInput.value = '';
    todoInput.focus();
    render();
    save();
  });

  // Clear completed button
  if (clearCompletedBtn) {
    clearCompletedBtn.addEventListener('click', () => {
      todos = todos.filter(t => !t.completed);
      render();
      save();
    });
  }

  // Filter button handlers
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      if (!f) return;
      currentFilter = f;
      // update aria and visual pressed state (render will do aria)
      render();
    });
  });

  // Initial render (from loaded todos)
  render();
});
