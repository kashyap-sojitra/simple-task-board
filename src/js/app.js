=

import { COLUMNS } from './constants/columns.js';
import Column from './components/Column.js';
import dragManager from './dragDrop/dragManager.js';

class TaskApp {
  constructor() {
    this.boardElement = null;
  }

  init() {
    this.boardElement = document.getElementById('board');

    if (!this.boardElement) {
      console.error('[TaskApp] #board element not found in DOM.');
      return;
    }

    this._renderColumns();

    dragManager.init(this.boardElement);

    console.info('[TaskApp] Board initialized successfully.');
  }

  
  _renderColumns() {
    const fragment = document.createDocumentFragment();

    COLUMNS.forEach((columnConfig) => {
      const column = new Column(columnConfig);
      fragment.appendChild(column.render());
    });

    this.boardElement.appendChild(fragment);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new TaskApp();
  app.init();
});
