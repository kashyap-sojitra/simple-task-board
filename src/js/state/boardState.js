import { COLUMNS } from '../constants/columns.js';
import { saveState, loadState } from '../utils/storage.js';
import { generateUUID } from '../utils/uuid.js';

class BoardState {
  constructor() {
    this._state = {};
    this._listeners = [];

    this._initialize();
  }


  _initialize() {
    const saved = loadState();

    if (saved && this._isValidState(saved)) {
      this._state = saved;
    } else {
      // Build default empty state from column definitions
      this._state = {};
      COLUMNS.forEach((col) => {
        this._state[col.id] = [];
      });
    }
  }

  _isValidState(state) {
    if (typeof state !== 'object' || state === null) return false;
    return COLUMNS.every(
      (col) => Array.isArray(state[col.id])
    );
  }

  subscribe(listener) {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== listener);
    };
  }

  _notify() {
    saveState(this._state);
    this._listeners.forEach((fn) => fn(this.getState()));
  }

  getState() {
    return JSON.parse(JSON.stringify(this._state));
  }

  getTasksByColumn(columnId) {
    return [...(this._state[columnId] || [])];
  }

  findTask(taskId) {
    for (const columnId of Object.keys(this._state)) {
      const task = this._state[columnId].find((t) => t.id === taskId);
      if (task) return { task: { ...task }, columnId };
    }
    return null;
  }


  getTotalTaskCount() {
    return Object.values(this._state).reduce(
      (sum, tasks) => sum + tasks.length,
      0
    );
  }

  addTask(columnId, title) {
    const trimmed = title.trim();
    if (!trimmed) return null;

    const task = {
      id: generateUUID(),
      title: trimmed,
      columnId,
      createdAt: Date.now(),
    };

    this._state[columnId].push(task);
    this._notify();
    return { ...task };
  }

  updateTask(taskId, newTitle) {
    const trimmed = newTitle.trim();
    if (!trimmed) return false;

    const result = this.findTask(taskId);
    if (!result) return false;

    const task = this._state[result.columnId].find((t) => t.id === taskId);
    task.title = trimmed;
    this._notify();
    return true;
  }

  deleteTask(taskId) {
    const result = this.findTask(taskId);
    if (!result) return false;

    this._state[result.columnId] = this._state[result.columnId].filter(
      (t) => t.id !== taskId
    );
    this._notify();
    return true;
  }

  
  moveTask(taskId, targetColumnId, insertIndex = -1) {
    const result = this.findTask(taskId);
    if (!result) return false;

    this._state[result.columnId] = this._state[result.columnId].filter(
      (t) => t.id !== taskId
    );

    const task = { ...result.task, columnId: targetColumnId };

    if (insertIndex >= 0 && insertIndex <= this._state[targetColumnId].length) {
      this._state[targetColumnId].splice(insertIndex, 0, task);
    } else {
      this._state[targetColumnId].push(task);
    }

    this._notify();
    return true;
  }
}

const boardState = new BoardState();
export default boardState;
