

import boardState from '../state/boardState.js';
import TaskCard from './TaskCard.js';
import AddTaskForm from './AddTaskForm.js';

export default class Column {

  constructor(config) {
    this.id = config.id;
    this.title = config.title;
    this.icon = config.icon;
    this.color = config.color;
    this.element = null;
    this.taskContainer = null;
    this.countBadge = null;
  }


  render() {
    const column = document.createElement('div');
    column.classList.add('column');
    column.dataset.columnId = this.id;
    column.style.setProperty('--column-color', this.color);

    const header = document.createElement('div');
    header.classList.add('column-header');

    const headerLeft = document.createElement('div');
    headerLeft.classList.add('column-header-left');

    const iconSpan = document.createElement('span');
    iconSpan.classList.add('column-icon');
    iconSpan.textContent = this.icon;

    const titleSpan = document.createElement('h2');
    titleSpan.classList.add('column-title');
    titleSpan.textContent = this.title;

    headerLeft.appendChild(iconSpan);
    headerLeft.appendChild(titleSpan);

    const countBadge = document.createElement('span');
    countBadge.classList.add('column-count');
    countBadge.textContent = '0';
    this.countBadge = countBadge;

    header.appendChild(headerLeft);
    header.appendChild(countBadge);

    const taskContainer = document.createElement('div');
    taskContainer.classList.add('task-container');
    taskContainer.dataset.columnId = this.id;
    this.taskContainer = taskContainer;

    const addForm = new AddTaskForm(this.id);

    column.appendChild(header);
    column.appendChild(taskContainer);
    column.appendChild(addForm.render());

    this.element = column;

    this._renderTasks();

    boardState.subscribe(() => this._renderTasks());

    return column;
  }


  _renderTasks() {
    const tasks = boardState.getTasksByColumn(this.id);

    this.countBadge.textContent = tasks.length;

    this.taskContainer.innerHTML = '';

    if (tasks.length === 0) {
      const empty = document.createElement('div');
      empty.classList.add('task-container-empty');
      empty.textContent = 'No tasks yet';
      this.taskContainer.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();

    tasks.forEach((task) => {
      const card = new TaskCard(task);
      fragment.appendChild(card.render());
    });

    this.taskContainer.appendChild(fragment);
  }
}
