import { animate, utils } from 'animejs';
import './index.scss';

const DEFAULT_EXTENSIONS = ['gif', 'jpg', 'jpeg', 'png', 'bmp', 'webp'];

export default class ImgPreview {
  constructor(options) {
    this.options = Object.assign(this.defaultOptions, options);
  }

  get defaultOptions() {
    return {
      containerID: 'img_preview-container',
      distanceFromCursor: { top: 10, left: 10 },
      extensions: DEFAULT_EXTENSIONS.slice()
    };
  }

  get containerID() {
    return this.options.containerID;
  }

  get containerClass() {
    return 'img_preview-container';
  }

  get containerLoadingClass() {
    return 'img_preview-container__loading';
  }

  init() {
    const node = document.createElement('div');
    node.setAttribute('id', this.containerID);
    node.classList.add(this.containerClass);
    node.append(document.createElement('img'));
    node.style.display = 'none';
    node.style.position = 'absolute';
    document.querySelector('body').append(node);
    this.container = document.querySelector(`#${this.containerID}`);
    this.img = this.container.querySelector('img');
  }

  run(elements) {
    const targets = this.filterElements(elements);

    const updatePosition = (event) => {
      const offset = this.options.distanceFromCursor;
      this.container.style.top = event.pageY + offset.top + 'px';
      this.container.style.left = event.pageX + offset.left + 'px';
    };

    const showPreview = (target) => {
      const handleLoad = (event) => {
        this.container.classList.remove(this.containerLoadingClass);
        this.img.style.display = '';
        this.onLoad(this.img);
        event.currentTarget.removeEventListener('load', handleLoad);
      };

      this.container.classList.add(this.containerLoadingClass);
      this.container.style.display = '';
      this.img.addEventListener('load', handleLoad);
      this.img.setAttribute('src', this.extractUrl(target));
      this.onShow(this.container, target);
    };

    const hidePreview = (target) => {
      this.container.style.display = 'none';
      this.img.setAttribute('src', '');
      this.img.style.display = 'none';
      this.onHide(target);
    };

    targets.forEach((target) => {
      target.addEventListener('mousemove', (event) => updatePosition(event));
      target.addEventListener('mouseover', (event) => showPreview(event.currentTarget));
      target.addEventListener('mouseout', (event) => hidePreview(event.currentTarget));
    });
  }

  filterElements(elements) {
    const extensions = this.resolveExtensions();
    const elementArray = Array.prototype.slice.call(elements);

    return elementArray.filter((element) => {
      let url;
      try {
        url = new URL(this.extractUrl(element), window.location);
      } catch {
        return false;
      }

      return this.isAllowedUrl(url, extensions);
    });
  }

  resolveExtensions() {
    if (this.options.extensions === null) {
      return null;
    }

    if (!Array.isArray(this.options.extensions)) {
      return DEFAULT_EXTENSIONS.slice();
    }

    return this.options.extensions
      .filter((extension) => typeof extension === 'string')
      .map((extension) => extension.trim().replace(/^\./, '').toLowerCase())
      .filter((extension) => extension.length > 0);
  }

  isAllowedUrl(url, extensions) {
    if (extensions === null) {
      return true;
    }

    const extension = this.extractExtension(url.pathname);
    return !! (extension && extensions.includes(extension));
  }

  extractExtension(pathname) {
    const match = pathname.match(/\.([^./]+)$/);
    return match ? match[1].toLowerCase() : null;
  }

  extractUrl(element) {
    if (element.tagName == 'A') {
      return element.getAttribute('data-image');
    }

    if (element.tagName == 'IMG') {
      return element.getAttribute('src');
    }

    return undefined;
  }

  onShow(container, target) {
    utils.remove(target);
    animate(target, {
      opacity: 0.4,
      duration: 400,
      ease: 'linear'
    });
    utils.remove(container.querySelector('img'));
    container.querySelector('img').style.opacity = 0;
  }

  onLoad(img) {
    utils.remove(img);
    animate(img, {
      opacity: 1,
      duration: 300,
      ease: 'linear'
    });
  }

  onHide(target) {
    utils.remove(target);
    animate(target, {
      opacity: 1,
      duration: 300,
      ease: 'linear'
    });
  }
}
