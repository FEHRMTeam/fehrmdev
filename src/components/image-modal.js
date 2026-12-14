import React, { useEffect, useRef, useState } from 'react';

/*
  Opens linked images from rendered markdown in a modal so they can be seen at a larger size.

  In the markdown, wrap the image in a link to the image file itself:

    [![Alt text](../images/example.png "Modal title")](../images/example.png)

  The modal heading uses the image's title (the quoted text after the file name). Without a
  title, it falls back to the alt text.

  Clicking the image opens it in a modal. Without JavaScript, on small screens, or when the
  link is opened in a new tab (ctrl/cmd/middle-click), the link just opens the image file,
  so people can still zoom in on it.

  Pass a ref to the element that contains the rendered markdown, and the markdown HTML as
  `content` so the links are found again when the page content changes.
*/

const IMAGE_FILE = /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i;
const SMALL_SCREEN = '(max-width: 639px)';

const getImageLink = (target, container) => {
  const link = target.closest('a');
  if (!link || !container.contains(link)) return null;
  const img = link.querySelector('img');
  if (!img || !IMAGE_FILE.test(link.getAttribute('href') || '')) return null;
  return { link, img };
};

const ImageModal = ({ containerRef, content }) => {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const [image, setImage] = useState(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    container.querySelectorAll('a').forEach(link => {
      if (getImageLink(link, container)) {
        link.classList.add('image-modal__trigger');
        link.setAttribute('aria-haspopup', 'dialog');
      }
    });

    const handleClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (window.matchMedia(SMALL_SCREEN).matches) return;

      const match = getImageLink(event.target, container);
      if (!match) return;

      event.preventDefault();
      triggerRef.current = match.link;
      setImage({
        src: match.link.href,
        alt: match.img.alt,
        title: match.img.title || match.img.alt || 'Image',
      });
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [containerRef, content]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (image && dialog && !dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('image-modal-open');
    }
  }, [image]);

  const close = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) dialog.close();
  };

  // Runs for every way the dialog closes: Close button, backdrop click, or the Escape key.
  const handleClose = () => {
    document.documentElement.classList.remove('image-modal-open');
    setImage(null);
    if (triggerRef.current) triggerRef.current.focus();
  };

  // A click on the dialog element itself (not its contents) is a click on the backdrop.
  const handleDialogClick = (event) => {
    if (event.target === dialogRef.current) close();
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className="image-modal"
      aria-labelledby="image-modal-title"
      onClose={handleClose}
      onClick={handleDialogClick}>
      <div className="image-modal__content">
        <div className="image-modal__header">
          <p id="image-modal-title" className="image-modal__title">
            {image ? image.title : 'Image'}
          </p>
          <button
            type="button"
            className="usa-button image-modal__close"
            onClick={close}>
            Close
          </button>
        </div>
        <div className="image-modal__body">
          {image && <img src={image.src} alt={image.alt} />}
        </div>
      </div>
    </dialog>
  );
};

export default ImageModal;
