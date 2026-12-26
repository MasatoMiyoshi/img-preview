import ImgPreview from 'index';

jest.mock('animejs', () => ({
  animate: jest.fn(),
  utils: { remove: jest.fn() }
}));

describe('index', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div>
        <ul>
          <li>
            <a href="/examples/images/sample.bmp" data-image="/examples/images/sample.bmp">
              <img src="/examples/images/sample.bmp" alt="BMPリンク">
            </a>
          </li>
          <li>
            <a href="/examples/images/sample.jpg" title="JPEGリンク" data-image="/examples/images/sample.jpg">
              <img src="/examples/images/sample.jpg" alt="">
            </a>
          </li>
          <li>
            <a href="/examples/images/sample.gif" title="GIFリンク" data-image="/examples/images/sample.gif">
              <img src="/examples/images/sample.gif">
            </a>
          </li>
          <li>
            <a href="/examples/images/sample.png" data-image="/examples/images/sample.png">
              <img src="/examples/images/sample.png" alt="PNGリンク">
            </a>
          </li>
        </ul>
        <ul>
          <li>
            <img src="/examples/images/sample.bmp" alt="BMP画像">
          </li>
          <li>
            <img src="/examples/images/sample.jpg" title="JPEG画像" alt="">
          </li>
          <li>
            <img src="/examples/images/sample.gif" title="GIF画像">
          </li>
          <li>
            <img src="/examples/images/sample.png" alt="PNG画像">
          </li>
        </ul>
      </div>
    `;
  });

  it.each([
    ['anchor', 'ul li > a', 'data-image'],
    ['inline image', 'ul li > img', 'src']
  ])('previews each %s on mouseover', (_, selector, attribute) => {
    const preview = new ImgPreview();
    const targets = document.querySelectorAll(selector);
    preview.init();
    preview.run(targets);

    expect(targets).toHaveLength(4);
    for (const target of targets) {
      target.dispatchEvent(new MouseEvent('mouseover'));
      expect(preview.img.getAttribute('src')).toBe(target.getAttribute(attribute));
      target.dispatchEvent(new MouseEvent('mouseout'));
    }
  });

  it('uses the default preview options', () => {
    expect(new ImgPreview().options).toEqual({
      containerID: 'img_preview-container',
      distanceFromCursor: { top: 10, left: 10 },
      extensions: ['gif', 'jpg', 'jpeg', 'png', 'bmp', 'webp']
    });
  });

  it('keeps defaults for unspecified options', () => {
    const preview = new ImgPreview({ containerID: 'custom', extensions: null });
    expect(preview.containerID).toBe('custom');
    expect(preview.options.extensions).toBeNull();
    expect(preview.options.distanceFromCursor).toEqual({ top: 10, left: 10 });
  });

  it('creates a hidden, absolutely positioned container with an image', () => {
    const preview = new ImgPreview({ containerID: 'custom' });
    preview.init();

    const container = document.body.querySelector('div#custom');
    expect(container).toBe(preview.container);
    expect(container.classList.contains('img_preview-container')).toBe(true);
    expect(container.style.display).toBe('none');
    expect(container.style.position).toBe('absolute');
    expect(container.querySelector('img')).toBe(preview.img);
  });

  it('reads data-image independently of the link destination', () => {
    const link = document.createElement('a');
    link.href = '/article';
    link.dataset.image = '/preview.jpg';
    expect(new ImgPreview().extractUrl(link)).toBe('/preview.jpg');
  });

  it('distinguishes missing image attributes from unsupported elements', () => {
    const preview = new ImgPreview();
    expect(preview.extractUrl(document.createElement('a'))).toBeNull();
    expect(preview.extractUrl(document.createElement('img'))).toBeNull();
    expect(preview.extractUrl(document.createElement('div'))).toBeUndefined();
  });

  it.each([
    ['/photo.large.JPG', 'jpg'],
    ['/folder.jpg/photo', null],
    ['/photo.', null],
    ['/photo', null]
  ])('extracts the final extension from %s', (path, expected) => {
    expect(new ImgPreview().extractExtension(path)).toBe(expected);
  });

  it('normalizes extensions and skips empty or non-string entries', () => {
    const extensions = [' .SVG ', 'AVIF', '', '.', 42, null];
    expect(new ImgPreview({ extensions }).resolveExtensions()).toEqual(['svg', 'avif']);
  });

  it('falls back to defaults for invalid options and preserves null', () => {
    const preview = new ImgPreview({ extensions: 'png' });
    expect(preview.resolveExtensions()).toEqual(preview.defaultOptions.extensions);
    expect(new ImgPreview({ extensions: null }).resolveExtensions()).toBeNull();
  });

  it('filters URLs by pathname while keeping the original element order', () => {
    const images = ['/a.JPG?v=1#top', '/b.svg', 'http://[', '/c.png', '/d'].map((src) => {
      const image = document.createElement('img');
      image.src = src;
      return image;
    });

    expect(new ImgPreview().filterElements(images)).toEqual([images[0], images[3]]);
    const custom = new ImgPreview({ extensions: ['.SVG'] });
    expect(custom.filterElements(images)).toEqual([images[1]]);
    const unrestricted = new ImgPreview({ extensions: null });
    expect(unrestricted.filterElements(images)).toEqual([
      images[0], images[1], images[3], images[4]
    ]);
  });

  it.each([
    [undefined, '30px', '50px'],
    [{ top: 3, left: 7 }, '23px', '47px']
  ])('offsets the preview using distanceFromCursor %j', (offset, top, left) => {
    const preview = new ImgPreview(offset && { distanceFromCursor: offset });
    const target = document.querySelector('li > img');
    preview.init();
    preview.run([target]);

    target.dispatchEvent(new MouseEvent('mousemove', { clientX: 40, clientY: 20 }));
    expect(preview.container.style.top).toBe(top);
    expect(preview.container.style.left).toBe(left);
  });

  it('shows the loading container and hides it on mouseout', () => {
    const preview = new ImgPreview();
    const link = document.querySelector('a');
    const onShow = jest.spyOn(preview, 'onShow');
    const onHide = jest.spyOn(preview, 'onHide');
    preview.init();
    preview.run([link]);

    link.querySelector('img').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    expect(preview.container.style.display).toBe('');
    expect(preview.container.classList.contains(preview.containerLoadingClass)).toBe(true);
    expect(onShow).toHaveBeenCalledWith(preview.container, link);

    link.dispatchEvent(new MouseEvent('mouseout'));
    expect(preview.container.style.display).toBe('none');
    expect(preview.img.style.display).toBe('none');
    expect(preview.img.getAttribute('src')).toBe('');
    expect(onHide).toHaveBeenCalledWith(link);
  });

  it('reveals the loaded image and handles load once per hover', () => {
    const preview = new ImgPreview();
    const target = document.querySelector('li > img');
    const onLoad = jest.spyOn(preview, 'onLoad');
    preview.init();
    preview.run([target]);

    for (let count = 1; count <= 2; count++) {
      target.dispatchEvent(new MouseEvent('mouseover'));
      preview.img.dispatchEvent(new Event('load'));
      expect(preview.container.classList.contains(preview.containerLoadingClass)).toBe(false);
      expect(preview.img.style.display).toBe('');
      expect(onLoad).toHaveBeenCalledWith(preview.img);

      preview.img.dispatchEvent(new Event('load'));
      expect(onLoad).toHaveBeenCalledTimes(count);
      target.dispatchEvent(new MouseEvent('mouseout'));
    }
  });
});
