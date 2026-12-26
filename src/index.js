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

    const self = this;
    function loadImage(event) {
      self.container.classList.remove(self.containerLoadingClass);
      self.img.style.display = '';
      self.onLoad(self.img);
      event.currentTarget.removeEventListener('load', this);
    }

    Array.prototype.forEach.call(targets, (target) => {
      target.addEventListener('mousemove', (event) => {
        this.container.style.top = event.pageY + this.options.distanceFromCursor.top + 'px';
        this.container.style.left = event.pageX + this.options.distanceFromCursor.left + 'px';
      });

      target.addEventListener('mouseover', (event) => {
        this.container.classList.add(this.containerLoadingClass);
        this.container.style.display = '';
        this.img.addEventListener('load', { handleEvent: loadImage });

        this.img.setAttribute('src', this.extractUrl(event.currentTarget));
        this.onShow(this.container, event.currentTarget);
      });

      target.addEventListener('mouseout', (event) => {
        this.container.style.display = 'none';
        this.img.setAttribute('src','');
        this.img.style.display = 'none';
        this.onHide(event.currentTarget);
      });
    });
  }

  filterElements(elements) {
    const extensions = this.resolveExtensions();
    const elementArray = [].map.call(elements, (element) => { return element; });
    const collection = elementArray.filter((element) => {
      let url = undefined;
      try {
        url = new URL(this.extractUrl(element), window.location);
      } catch(event) {}
      return !! (url && this.isAllowedUrl(url, extensions));
    });

    return collection;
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
    let url = undefined;

    if (element.tagName == 'A') {
      url = element.getAttribute('data-image');
    } else if (element.tagName == 'IMG') {
      url = element.getAttribute('src');
    }

    return url;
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
