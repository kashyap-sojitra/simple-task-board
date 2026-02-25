
import boardState from '../state/boardState.js';
import { confirmModal } from './ConfirmModal.js';

export default class TaskCard {

  constructor(task) {
    this.task = task;
    this.element = null;
    this.isEditing = false;
  }


  render() {
    const card = document.createElement('div');
    card.classList.add('task-card');
    card.setAttribute('draggable', 'true');
    card.dataset.taskId = this.task.id;
    card.dataset.columnId = this.task.columnId;

    const dragHandle = document.createElement('span');
    dragHandle.classList.add('task-drag-handle');
    dragHandle.textContent = '⠿';
    dragHandle.title = 'Drag to move';

    const titleEl = document.createElement('span');
    titleEl.classList.add('task-title');
    titleEl.textContent = this.task.title;

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('task-delete-btn');
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', 'Delete task');

    card.appendChild(dragHandle);
    card.appendChild(titleEl);
    card.appendChild(deleteBtn);

    this.element = card;

    this._bindEvents(card, titleEl, deleteBtn);

    return card;
  }


  _bindEvents(card, titleEl, deleteBtn) {
    titleEl.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      this._startEditing(titleEl);
    });

    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const confirmed = await confirmModal.show({
        title: 'Delete Task',
        message: `Are you sure you want to delete "${this.task.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        type: 'danger',
      });
      if (confirmed) {
        card.classList.add('task-card--deleting');
        card.addEventListener('animationend', () => {
          boardState.deleteTask(this.task.id);
        }, { once: true });
      }
    });
  }


  _startEditing(titleEl) {
    if (this.isEditing) return;
    this.isEditing = true;

    const currentTitle = this.task.title;

    const input = document.createElement('input');
    input.type = 'text';
    input.classList.add('task-edit-input');
    input.value = currentTitle;
    input.setAttribute('aria-label', 'Edit task title');

    titleEl.textContent = '';
    titleEl.appendChild(input);
    input.focus();
    input.select();

    this.element.setAttribute('draggable', 'false');

    const save = () => {
      const newTitle = input.value.trim();
      if (newTitle && newTitle !== currentTitle) {
        boardState.updateTask(this.task.id, newTitle);
      } else {
        titleEl.textContent = currentTitle;
      }
      this.isEditing = false;
      this.element.setAttribute('draggable', 'true');
    };

    const cancel = () => {
      titleEl.textContent = currentTitle;
      this.isEditing = false;
      this.element.setAttribute('draggable', 'true');
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        save();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    });

    input.addEventListener('blur', save, { once: true });
  }
}
