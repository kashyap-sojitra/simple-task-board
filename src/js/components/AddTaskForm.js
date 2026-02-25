import boardState from '../state/boardState.js';

export default class AddTaskForm {
 
  constructor(columnId) {
    this.columnId = columnId;
    this.element = null;
  }


  render() {
    const form = document.createElement('form');
    form.classList.add('add-task-form');
    form.setAttribute('autocomplete', 'off');

    const input = document.createElement('input');
    input.type = 'text';
    input.classList.add('add-task-input');
    input.placeholder = 'Add a new task…';
    input.setAttribute('aria-label', `Add task to ${this.columnId}`);
    input.maxLength = 200;

    const button = document.createElement('button');
    button.type = 'submit';
    button.classList.add('add-task-btn');
    button.textContent = '+';
    button.title = 'Add task';
    button.setAttribute('aria-label', 'Add task');

    form.appendChild(input);
    form.appendChild(button);

    this.element = form;
    this._bindEvents(form, input);

    return form;
  }

 
  _bindEvents(form, input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const title = input.value.trim();

      if (!title) {
        input.classList.add('add-task-input--error');
        input.focus();
        setTimeout(() => input.classList.remove('add-task-input--error'), 600);
        return;
      }

      boardState.addTask(this.columnId, title);
      input.value = '';
      input.focus();
    });
  }
}
