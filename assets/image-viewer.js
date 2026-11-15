// Usage: <image-viewer><img src="image.png" alt="Description"
//         data-full-src="optional-high-resolution-image.png"></image-viewer>
// Load image-viewer.css and this script once per page. No dependencies.
class ImageViewer extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;
    const original = this.querySelector('img');
    if (!original) return;
    this.initialized = true;

    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'image-expand';
    expand.setAttribute('aria-label', 'View full screen');
    expand.title = 'View full screen';
    expand.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />
    </svg>`;
    expand.setAttribute('aria-haspopup', 'dialog');

    const dialog = document.createElement('dialog');
    dialog.className = 'image-dialog';
    dialog.setAttribute('aria-label', original.alt || 'Expanded project image');
    dialog.innerHTML = `
      <div class="image-toolbar" role="group" aria-label="Image controls">
        <button type="button" data-action="out" aria-label="Zoom out">−</button>
        <output class="image-zoom-value" aria-live="polite">100%</output>
        <button type="button" data-action="in" aria-label="Zoom in">+</button>
        <button type="button" data-action="reset">Reset</button>
        <button type="button" class="image-close" aria-label="Close image" autofocus>×</button>
      </div>
      <div class="image-stage" tabindex="0" aria-label="Image; scroll to pan when zoomed">
        <div class="image-canvas"><img alt=""></div>
      </div>`;
    this.append(expand, dialog);

    const image = dialog.querySelector('img');
    const stage = dialog.querySelector('.image-stage');
    const output = dialog.querySelector('output');
    const zoomIn = dialog.querySelector('[data-action="in"]');
    const zoomOut = dialog.querySelector('[data-action="out"]');
    let zoom = 1;
    let previousOverflow;
    let scrollPanel;

    const render = () => {
      if (!dialog.open || !image.naturalWidth) return;
      const fit = Math.min(stage.clientWidth / image.naturalWidth,
        stage.clientHeight / image.naturalHeight, 1);
      image.style.width = `${image.naturalWidth * fit * zoom}px`;
      image.style.height = `${image.naturalHeight * fit * zoom}px`;
      image.toggleAttribute('data-zoomed', zoom > 1);
      output.value = `${Math.round(zoom * 100)}%`;
      zoomOut.disabled = zoom <= 1;
      zoomIn.disabled = zoom >= 4;
    };
    const setZoom = value => {
      const centerX = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
      const centerY = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
      zoom = Math.min(4, Math.max(1, value));
      render();
      stage.scrollLeft = centerX * stage.scrollWidth - stage.clientWidth / 2;
      stage.scrollTop = centerY * stage.scrollHeight - stage.clientHeight / 2;
    };

    expand.addEventListener('click', () => {
      zoom = 1;
      image.alt = original.alt;
      image.src = original.dataset.fullSrc || original.currentSrc || original.src;
      scrollPanel = this.closest('.page-content');
      if (scrollPanel) {
        previousOverflow = scrollPanel.style.overflowY;
        scrollPanel.style.overflowY = 'hidden';
      }
      dialog.showModal();
      render();
      stage.scrollTo(0, 0);
    });
    image.addEventListener('load', render);
    image.addEventListener('click', () => setZoom(zoom === 1 ? 2 : 1));
    zoomIn.addEventListener('click', () => setZoom(zoom + 0.5));
    zoomOut.addEventListener('click', () => setZoom(zoom - 0.5));
    dialog.querySelector('[data-action="reset"]').addEventListener('click', () => setZoom(1));
    dialog.querySelector('.image-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (scrollPanel) scrollPanel.style.overflowY = previousOverflow;
      expand.focus({ preventScroll: true });
    });
    dialog.addEventListener('keydown', event => {
      if (['+', '=', '-', '0'].includes(event.key)) {
        event.preventDefault();
        setZoom(event.key === '0' ? 1 : zoom + (event.key === '-' ? -0.5 : 0.5));
      }
    });
    this.resizeObserver = new ResizeObserver(render);
    this.resizeObserver.observe(stage);
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
  }
}

customElements.define('image-viewer', ImageViewer);
