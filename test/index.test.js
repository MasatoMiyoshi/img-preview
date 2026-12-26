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
});
