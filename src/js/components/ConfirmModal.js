
export default class ConfirmModal {
  constructor() {
    this.overlay = null;
    this.resolvePromise = null;
  }

  show({ title = 'Are you sure?', message = '', confirmText = 'Delete', cancelText = 'Cancel', type = 'danger' } = {}) {
    return new Promise((resolve) => {
      this.resolvePromise = resolve;
      this._build(title, message, confirmText, cancelText, type);
    });
  }


  _build(title, message, confirmText, cancelText, type) {
    const overlay = document.createElement('div');
    overlay.classList.add('modal-overlay');

    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modal-title');

    const iconMap = { danger: '🗑️', warning: '⚠️', info: 'ℹ️' };

    const header = document.createElement('div');
    header.classList.add('modal-header');

    const iconCircle = document.createElement('div');
    iconCircle.classList.add('modal-icon', `modal-icon--${type}`);
    iconCircle.textContent = iconMap[type] || iconMap.danger;

    header.appendChild(iconCircle);

    const titleEl = document.createElement('h3');
    titleEl.classList.add('modal-title');
    titleEl.id = 'modal-title';
    titleEl.textContent = title;

    const messageEl = document.createElement('p');
    messageEl.classList.add('modal-message');
    messageEl.textContent = message;

    const actions = document.createElement('div');
    actions.classList.add('modal-actions');

    const cancelBtn = document.createElement('button');
    cancelBtn.classList.add('modal-btn', 'modal-btn--cancel');
    cancelBtn.textContent = cancelText;

    const confirmBtn = document.createElement('button');
    confirmBtn.classList.add('modal-btn', `modal-btn--${type}`);
    confirmBtn.textContent = confirmText;

    actions.appendChild(cancelBtn);
    actions.appendChild(confirmBtn);

    modal.appendChild(header);
    modal.appendChild(titleEl);
    modal.appendChild(messageEl);
    modal.appendChild(actions);
    overlay.appendChild(modal);

    document.body.appendChild(overlay);
    this.overlay = overlay;

    requestAnimationFrame(() => {
      overlay.classList.add('modal-overlay--visible');
      modal.classList.add('modal--visible');
    });

    cancelBtn.focus();

    cancelBtn.addEventListener('click', () => this._close(false));
    confirmBtn.addEventListener('click', () => this._close(true));

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this._close(false);
    });

    this._keyHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this._close(false);
      }
    };
    document.addEventListener('keydown', this._keyHandler);
  }


  _close(result) {
    if (!this.overlay) return;

    const modal = this.overlay.querySelector('.modal');

    this.overlay.classList.remove('modal-overlay--visible');
    modal.classList.remove('modal--visible');
    modal.classList.add('modal--closing');

    modal.addEventListener('animationend', () => {
      this.overlay.remove();
      this.overlay = null;
      document.removeEventListener('keydown', this._keyHandler);
      if (this.resolvePromise) this.resolvePromise(result);
    }, { once: true });
  }
}

export const confirmModal = new ConfirmModal();
