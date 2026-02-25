import boardState from '../state/boardState.js';

class DragManager {
  constructor() {
    this.draggedTaskId = null;
    this.sourceColumnId = null;
    this.ghostElement = null;
    this.boardElement = null;
  }


  init(boardElement) {
    this.boardElement = boardElement;

    // Delegated drag events on the board
    boardElement.addEventListener('dragstart', (e) => this._onDragStart(e));
    boardElement.addEventListener('dragend', (e) => this._onDragEnd(e));
    boardElement.addEventListener('dragover', (e) => this._onDragOver(e));
    boardElement.addEventListener('dragenter', (e) => this._onDragEnter(e));
    boardElement.addEventListener('dragleave', (e) => this._onDragLeave(e));
    boardElement.addEventListener('drop', (e) => this._onDrop(e));
  }

  _onDragStart(e) {
    const card = e.target.closest('.task-card');
    if (!card) return;

    this.draggedTaskId = card.dataset.taskId;
    this.sourceColumnId = card.dataset.columnId;

    this._createGhost(card);

    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.draggedTaskId);

    if (this.ghostElement) {
      e.dataTransfer.setDragImage(this.ghostElement, 20, 20);
    }

    requestAnimationFrame(() => {
      card.classList.add('task-card--dragging');
    });
  }

  _createGhost(card) {
    const ghost = card.cloneNode(true);
    ghost.classList.add('task-card-ghost');
    ghost.style.position = 'absolute';
    ghost.style.top = '-1000px';
    ghost.style.left = '-1000px';
    ghost.style.width = `${card.offsetWidth}px`;
    ghost.style.pointerEvents = 'none';
    document.body.appendChild(ghost);
    this.ghostElement = ghost;
  }

  _onDragEnd(e) {
    this.boardElement.querySelectorAll('.task-card--dragging').forEach((el) => {
      el.classList.remove('task-card--dragging');
    });

    this.boardElement.querySelectorAll('.task-container--drag-over').forEach((el) => {
      el.classList.remove('task-container--drag-over');
    });

    this.boardElement.querySelectorAll('.drop-indicator').forEach((el) => {
      el.remove();
    });

    if (this.ghostElement) {
      this.ghostElement.remove();
      this.ghostElement = null;
    }

    this.draggedTaskId = null;
    this.sourceColumnId = null;
  }

  _onDragOver(e) {
    const container = e.target.closest('.task-container');
    if (!container) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    this._updateDropIndicator(container, e.clientY);
  }


  _onDragEnter(e) {
    const container = e.target.closest('.task-container');
    if (!container) return;

    e.preventDefault();
    container.classList.add('task-container--drag-over');
  }


  _onDragLeave(e) {
    const container = e.target.closest('.task-container');
    if (!container) return;

    const relatedTarget = e.relatedTarget;
    if (relatedTarget && container.contains(relatedTarget)) return;

    container.classList.remove('task-container--drag-over');

    container.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
  }


  _onDrop(e) {
    e.preventDefault();

    const container = e.target.closest('.task-container');
    if (!container || !this.draggedTaskId) return;

    const targetColumnId = container.dataset.columnId;
    const insertIndex = this._calculateInsertIndex(container, e.clientY);

    boardState.moveTask(this.draggedTaskId, targetColumnId, insertIndex);

    container.classList.remove('task-container--drag-over');
    container.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
  }



  _calculateInsertIndex(container, clientY) {
    const cards = [...container.querySelectorAll('.task-card:not(.task-card--dragging)')];

    if (cards.length === 0) return 0;

    for (let i = 0; i < cards.length; i++) {
      const rect = cards[i].getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      if (clientY < midY) return i;
    }

    return cards.length;
  }


  _updateDropIndicator(container, clientY) {
    container.querySelectorAll('.drop-indicator').forEach((el) => el.remove());

    const cards = [...container.querySelectorAll('.task-card:not(.task-card--dragging)')];
    const indicator = document.createElement('div');
    indicator.classList.add('drop-indicator');

    if (cards.length === 0) {
      container.appendChild(indicator);
      return;
    }

    let inserted = false;
    for (let i = 0; i < cards.length; i++) {
      const rect = cards[i].getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      if (clientY < midY) {
        container.insertBefore(indicator, cards[i]);
        inserted = true;
        break;
      }
    }

    if (!inserted) {
      container.appendChild(indicator);
    }
  }
}

const dragManager = new DragManager();
export default dragManager;
