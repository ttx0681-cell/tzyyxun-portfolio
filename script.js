// Chapter 02 image preview.
{
  const preview = document.querySelector('#buddhist-preview');
  const previewImage = preview.querySelector('img');
  const previews = document.querySelectorAll('#experience-buddhist-description .buddhist-photo');
  let trigger;
  let pressedOutside = false;

  previews.forEach(button => {
    button.addEventListener('click', () => {
      const thumbnail = button.querySelector('img');
      trigger = button;
      previewImage.alt = thumbnail.alt;
      previewImage.src = thumbnail.src;
      preview.showModal();
    });
  });

  preview.querySelector('.artwork-gallery-close').addEventListener('click', () => preview.close());
  preview.addEventListener('pointerdown', event => {
    pressedOutside = event.target !== previewImage;
  });
  preview.addEventListener('pointercancel', () => {
    pressedOutside = false;
  });
  preview.addEventListener('click', event => {
    if (pressedOutside && event.target !== previewImage && !event.target.closest('button')) {
      preview.close();
    }
    pressedOutside = false;
  });
  preview.addEventListener('close', () => {
    if (!preview.open) trigger?.focus({preventScroll: true});
  });
}

// Mobile navigation: keep the button's accessible state in sync with the menu.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const navLinks = [...navigation.querySelectorAll('a')];

function closeMenu() {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
navLinks.forEach(link => link.addEventListener('click', () => {
  setActiveSection(link.hash);
  closeMenu();
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 641px)').addEventListener('change', closeMenu);

// Track section positions, including short sections at the bottom of the page.
const sections = [...document.querySelectorAll('main > section')];
const header = document.querySelector('.site-header');
function setActiveSection(hash) {
  navLinks.forEach(link => {
    if (link.hash === hash) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}
function updateActiveSection() {
  const readingLine = header.getBoundingClientRect().height + 80;
  let currentSection = sections[0];
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= readingLine) currentSection = section;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    currentSection = sections[sections.length - 1];
  }
  setActiveSection(`#${currentSection.id}`);
}
// Limit scroll measurements to one per animation frame.
let navigationFramePending = false;
function scheduleNavigationUpdate() {
  if (navigationFramePending) return;
  navigationFramePending = true;
  window.requestAnimationFrame(() => {
    updateActiveSection();
    navigationFramePending = false;
  });
}
window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate);
window.addEventListener('hashchange', scheduleNavigationUpdate);
window.addEventListener('load', scheduleNavigationUpdate);
updateActiveSection();

// Selected Projects: a separate native dialog, independent of the artwork album.
const projects = [
  { title: 'Pawfect Match', category: 'UI/UX Design', image: 'Artwork-UIUX Design.png', imageAlt: 'Pawfect Match app screens with watercolor cat illustrations' },
  { title: 'My Hero', category: 'Documentary Film', image: 'Artwork-MyHero.png', imageAlt: 'My Hero documentary film cover' },
  { title: 'Core Decay & Regeneration', category: 'Projection Mapping', image: 'Artwork-Projection Mapping.png', imageAlt: 'Illuminated projection mapping cube displaying food waste visuals' },
  { title: 'Character Design', category: 'Digital Illustration', image: 'Artwork-Character Design.jpg', imageAlt: 'Character design illustration exploring dynamic poses' },
  { title: 'Typography Design', category: 'Graphic Design', image: 'Artwork-Typography.png', imageAlt: 'Bodoni typeface study and typography composition' }
];
const projectDialog = document.querySelector('#project-dialog');
const projectClose = projectDialog.querySelector('.dialog-close');
let projectTrigger = null;
let projectScrollState = null;
document.querySelectorAll('#projects [data-project]').forEach(card => {
  card.addEventListener('click', () => {
    if (projectDialog.open) return;
    const index = Number(card.dataset.project);
    if (index === 0) { openPawfectStudy(card); return; }
    const project = projects[index];
    projectDialog.classList.toggle('hero-journal', index === 1);
    projectDialog.classList.toggle('mapping-journal', index === 2);
    projectDialog.classList.toggle('character-journal', index === 3);
    projectDialog.classList.toggle('typography-journal', index === 4);
    projectDialog.setAttribute('aria-labelledby', index === 1 ? 'hero-title' : index === 2 ? 'mapping-title' : index === 3 ? 'character-title' : index === 4 ? 'typography-title' : 'dialog-title');
    projectDialog.querySelector('.project-dialog-label').textContent = index === 1 ? 'PROJECT JOURNAL / 02' : index === 2 ? 'PROJECT JOURNAL / 03' : index === 3 ? 'PROJECT JOURNAL / 04' : index === 4 ? 'PROJECT JOURNAL / 05' : 'PROJECT JOURNAL';
    projectTrigger = card;
    projectDialog.querySelector('#dialog-title').textContent = project.title;
    projectDialog.querySelector('#dialog-number').textContent = String(index + 1).padStart(2, '0');
    projectDialog.querySelector('#dialog-category').textContent = project.category;
    const cover = projectDialog.querySelector('#dialog-cover');
    cover.src = project.image;
    cover.alt = project.imageAlt;
    projectScrollState = {
      x: window.scrollX, y: window.scrollY,
      position: document.body.style.position, top: document.body.style.top,
      width: document.body.style.width, overflow: document.documentElement.style.overflow
    };
    projectDialog.showModal();
    document.body.style.position = 'fixed';
    document.body.style.top = `-${projectScrollState.y}px`;
    document.body.style.width = '100%';
    document.documentElement.style.overflow = 'hidden';
    projectDialog.scrollTop = 0;
    projectClose.focus({ preventScroll: true });
  });
});
function restoreProjectPage() {
  if (!projectScrollState) return;
  document.body.style.position = projectScrollState.position;
  document.body.style.top = projectScrollState.top;
  document.body.style.width = projectScrollState.width;
  document.documentElement.style.overflow = projectScrollState.overflow;
  window.scrollTo({ left: projectScrollState.x, top: projectScrollState.y, behavior: 'instant' });
  projectTrigger?.focus({ preventScroll: true });
  projectScrollState = null;
}
function closeProjectDialog() {
  projectDialog.querySelector('.hero-video')?.pause();
  projectDialog.close();
  restoreProjectPage();
}
projectClose.addEventListener('click', closeProjectDialog);
projectDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeProjectDialog();
});
// The native dialog makes the rest of the page inert.
// Explicitly wrap Tab, including when future case study links are added.
projectDialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = [...projectDialog.querySelectorAll('button, a[href], input, select, textarea, video[controls], [tabindex]')]
    .filter(element => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === projectDialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === projectDialog)) {
    event.preventDefault();
    first.focus();
  }
});
function isOutsideProjectDialog(event) {
  const bounds = projectDialog.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom;
}
let projectBackdropPress = false;
projectDialog.addEventListener('pointerdown', event => {
  projectBackdropPress = event.target === projectDialog && isOutsideProjectDialog(event);
});
projectDialog.addEventListener('pointercancel', () => { projectBackdropPress = false; });
projectDialog.addEventListener('click', event => {
  if (projectBackdropPress && event.target === projectDialog && isOutsideProjectDialog(event)) closeProjectDialog();
  projectBackdropPress = false;
});
projectDialog.addEventListener('close', () => {
  // Ignore a queued close event if another project has already opened.
  if (!projectDialog.open) restoreProjectPage();
});
document.querySelector('#year').textContent = new Date().getFullYear();

// About scrapbook: independent disclosure buttons, with at most one page open.
const scrapbookCards = [...document.querySelectorAll('#about .scrapbook-card')];
scrapbookCards.forEach(card => {
  card.addEventListener('click', () => {
    const shouldOpen = card.getAttribute('aria-expanded') !== 'true';
    scrapbookCards.forEach(otherCard => {
      const isOpen = otherCard === card && shouldOpen;
      const panel = document.getElementById(otherCard.getAttribute('aria-controls'));
      otherCard.setAttribute('aria-expanded', String(isOpen));
      panel.classList.toggle('is-open', isOpen);
      panel.inert = !isOpen;
      otherCard.querySelector('.scrapbook-card-action').firstChild.textContent = isOpen ? 'Close page ' : 'Open page ';
    });
  });
});
// About Polaroids: native buttons support pointer, touch, Enter, and Space.
const scrapbookCollage = document.querySelector('#about .scrapbook-collage');
const scrapbookPhotoButtons = [...document.querySelectorAll('#about .scrapbook-photo-button')];
scrapbookPhotoButtons.forEach(button => {
  button.addEventListener('click', () => {
    scrapbookCollage.classList.toggle('artwork-in-front', button.closest('.scrapbook-artwork') !== null);
    scrapbookPhotoButtons.forEach(photoButton => {
      photoButton.setAttribute('aria-pressed', String(photoButton === button));
    });
    if (button.closest('.scrapbook-artwork')) openArtworkGallery();
  });
});

// Original artwork files, relative to index.html, in the album's display order.
const artworks = [
  { image: 'Artwork-MyHero.png', title: 'My Hero', category: 'Short Film · Visual Storytelling' },
  { image: 'Artwork-Character Design.jpg', title: 'Dynamic Poses', category: 'Character Design · Digital Illustration' },
  { image: 'Artwork-Typography.png', title: 'Bodoni — Typeface Study', category: 'Typography · Graphic Design' },
  { image: 'Artwork-UIUX Design.png', title: 'Pawfect Match', category: 'UI/UX Design · Mobile App' },
  { image: 'Artwork-Projection Mapping.png', title: 'Core Decay & Regeneration', category: 'Projection Mapping · Motion Graphics' }
];
const artworkGallery = document.querySelector('#artwork-gallery');
const artworkTrigger = document.querySelector('.scrapbook-artwork .scrapbook-photo-button');
const artworkStage = document.querySelector('.artwork-gallery-stage');
const artworkTrack = document.querySelector('.artwork-gallery-track');
const artworkDots = document.querySelector('.artwork-gallery-dots');
const reducedArtworkMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const artworkClose = document.querySelector('.artwork-gallery-close');
let artworkIndex = 0;
let galleryScrollState;
let artworkAnimation = null;
let artworkDrag = null;

const artworkCaption = document.querySelector('.artwork-gallery-caption');
const artworkCaptionStage = document.createElement('div');
artworkCaptionStage.className = 'artwork-gallery-caption-stage';
const artworkCaptionTrack = document.createElement('div');
artworkCaptionTrack.className = 'artwork-gallery-caption-track';
artworkCaptionStage.append(artworkCaptionTrack);
const captionFields = ['title', 'category', 'counter', 'year', 'description'];
const captionTemplate = captionFields.map(field => document.querySelector(`#artwork-gallery-${field}`));
const artworkCaptionSlides = artworks.map((artwork, index) => {
  const slide = document.createElement('div');
  slide.className = 'artwork-gallery-caption-slide';
  captionTemplate.forEach(template => {
    const element = template.cloneNode(true);
    const field = element.id.replace('artwork-gallery-', '');
    element.className = element.id;
    element.removeAttribute('id');
    const value = field === 'counter'
      ? `${String(index + 1).padStart(2, '0')} / ${String(artworks.length).padStart(2, '0')}`
      : String(artwork[field] ?? '').trim();
    element.textContent = value;
    element.hidden = !value;
    slide.append(element);
  });
  return slide;
});
captionTemplate.forEach(element => element.remove());
artworkCaption.prepend(artworkCaptionStage);

// Decode once and retain the exact image nodes throughout navigation.
const artworkSlides = artworks.map(artwork => {
  const slide = document.createElement('div');
  slide.className = 'artwork-gallery-slide';
  const image = new Image();
  image.alt = artwork.title;
  image.draggable = false;
  image.src = artwork.image;
  slide.append(image);
  return slide;
});
let artworkReady = false;
let artworkOpening = false;
let artworkNavigationBusy = false;
let artworkSession = 0;
let artworkCaptionAnimation = null;
let artworkPreparation = null;
function prepareArtwork() {
  if (!artworkPreparation) {
    artworkPreparation = Promise.all(artworkSlides.map(async slide => {
      const image = slide.firstElementChild;
      await image.decode();
      if (!image.naturalWidth) throw new Error(`Unable to load ${image.getAttribute('src')}`);
    })).then(() => { artworkReady = true; }).catch(error => {
      artworkPreparation = null;
      throw error;
    });
  }
  return artworkPreparation;
}
// Warm the cache before the first open, without unhandled load failures.
prepareArtwork().catch(error => console.error('Artwork gallery:', error));

function renderArtwork(incomingIndex = null, direction = 0) {
  const previous = (artworkIndex - 1 + artworks.length) % artworks.length;
  const next = (artworkIndex + 1) % artworks.length;
  const order = [previous, artworkIndex, next];
  if (incomingIndex !== null && direction) order[direction < 0 ? 0 : 2] = incomingIndex;
  if (order[0] === order[2]) {
    order[direction < 0 ? 2 : 0] = artworks.findIndex((_, index) => !order.includes(index));
  }
  // All five caption notes stay in the sizing grid, so even the longest title
  // reserves its space at every viewport width. Only three slots can be reached.
  artworks.forEach((_, index) => { if (!order.includes(index)) order.push(index); });
  order.forEach((index, slot) => {
    artworkSlides[index].setAttribute('aria-hidden', String(slot !== 1));
    artworkCaptionSlides[index].setAttribute('aria-hidden', String(slot !== 1));
  });
  artworkTrack.replaceChildren(...order.map(index => artworkSlides[index]));
  artworkCaptionTrack.replaceChildren(...order.map(index => artworkCaptionSlides[index]));
  artworkTrack.style.transform = 'translateX(-100%)';
  artworkCaptionTrack.style.transform = 'translateX(-100%)';
  [...artworkDots.children].forEach((dot, index) => {
    dot.setAttribute('aria-pressed', String(index === artworkIndex));
  });
}
async function openArtworkGallery() {
  if (artworkGallery.open || artworkOpening || !artworks.length) return;
  artworkOpening = true;
  try {
    await prepareArtwork();
    artworkIndex = 0;
    artworkDots.replaceChildren(...artworks.map((artwork, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `View artwork ${index + 1}: ${artwork.title}`);
      dot.addEventListener('click', () => navigateArtwork(index - artworkIndex));
      return dot;
    }));
    renderArtwork();
    galleryScrollState = {
      x: window.scrollX, y: window.scrollY,
      position: document.body.style.position, top: document.body.style.top,
      width: document.body.style.width, overflow: document.documentElement.style.overflow
    };
    document.body.style.position = 'fixed';
    document.body.style.top = `-${galleryScrollState.y}px`;
    document.body.style.width = '100%';
    document.documentElement.style.overflow = 'hidden';
    artworkSession++;
    artworkGallery.showModal();
    artworkClose.focus();
  } catch (error) {
    console.error('Artwork gallery could not open:', error);
  } finally {
    artworkOpening = false;
  }
}
function navigateArtwork(direction, dragOffset = 0) {
  if (!artworkGallery.open || !artworkReady || artworkNavigationBusy || artworkDrag || artworks.length < 2) return;
  if (!direction && !dragOffset) return;
  artworkNavigationBusy = true;
  const session = artworkSession;
  const nextIndex = (artworkIndex + direction + artworks.length) % artworks.length;
  const sign = Math.sign(direction);
  // A direct dot jump reuses the decoded destination in the adjacent slot.
  // Leave an in-progress drag's transform intact while arranging those nodes.
  renderArtwork(nextIndex, sign);
  artworkTrack.style.transform = `translateX(calc(-100% + ${dragOffset}px))`;
  const captionOffset = artworkStage.clientWidth
    ? dragOffset / artworkStage.clientWidth * artworkCaptionStage.clientWidth : 0;
  artworkCaptionTrack.style.transform = `translateX(calc(-100% + ${captionOffset}px))`;
  const finish = () => {
    if (session !== artworkSession || !artworkGallery.open) return;
    artworkIndex = nextIndex;
    // Recenter the same decoded nodes and remove animation overrides in one task.
    renderArtwork();
    if (artworkAnimation) artworkAnimation.cancel();
    if (artworkCaptionAnimation) artworkCaptionAnimation.cancel();
    artworkAnimation = null;
    artworkCaptionAnimation = null;
    artworkNavigationBusy = false;
  };
  if (reducedArtworkMotion.matches) { finish(); return; }
  const timing = { duration: 300, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'forwards' };
  const frames = offset => [
    { transform: `translateX(calc(-100% + ${offset}px))` },
    { transform: `translateX(${-100 - sign * 100}%)` }
  ];
  artworkAnimation = artworkTrack.animate(frames(dragOffset), timing);
  artworkCaptionAnimation = artworkCaptionTrack.animate(frames(captionOffset), timing);
  const startTime = document.timeline.currentTime;
  artworkAnimation.startTime = startTime;
  artworkCaptionAnimation.startTime = startTime;
  Promise.all([artworkAnimation.finished, artworkCaptionAnimation.finished]).then(finish).catch(() => {
    // Closing the modal cancels both animations and invalidates this session.
  });
}

artworkStage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || !artworkReady || artworkNavigationBusy || artworks.length < 2) return;
  artworkDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: 0, horizontal: false };
  artworkStage.setPointerCapture(event.pointerId);
});
artworkStage.addEventListener('pointermove', event => {
  if (!artworkDrag || event.pointerId !== artworkDrag.id) return;
  const dx = event.clientX - artworkDrag.x;
  const dy = event.clientY - artworkDrag.y;
  if (!artworkDrag.horizontal) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { endArtworkDrag(true); return; }
    if (Math.abs(dx) < 10 || Math.abs(dx) <= Math.abs(dy)) return;
    artworkDrag.horizontal = true;
    artworkStage.classList.add('is-dragging');
  }
  artworkDrag.offset = Math.max(-artworkStage.clientWidth, Math.min(artworkStage.clientWidth, dx));
  artworkTrack.style.transform = `translateX(calc(-100% + ${artworkDrag.offset}px))`;
  const captionOffset = artworkDrag.offset / artworkStage.clientWidth * artworkCaptionStage.clientWidth;
  artworkCaptionTrack.style.transform = `translateX(calc(-100% + ${captionOffset}px))`;
});
function endArtworkDrag(cancelled = false) {
  if (!artworkDrag) return;
  const drag = artworkDrag;
  artworkDrag = null;
  artworkStage.classList.remove('is-dragging');
  if (artworkStage.hasPointerCapture(drag.id)) artworkStage.releasePointerCapture(drag.id);
  const threshold = Math.max(40, Math.min(90, artworkStage.clientWidth * .16));
  const direction = !cancelled && drag.horizontal && Math.abs(drag.offset) >= threshold ? (drag.offset < 0 ? 1 : -1) : 0;
  if (drag.horizontal) navigateArtwork(direction, drag.offset);
}
artworkStage.addEventListener('pointerup', () => endArtworkDrag());
artworkStage.addEventListener('pointercancel', () => endArtworkDrag(true));
artworkStage.addEventListener('lostpointercapture', () => endArtworkDrag(true));
artworkStage.addEventListener('dragstart', event => event.preventDefault());
document.querySelector('#artwork-gallery-prev').addEventListener('click', () => navigateArtwork(-1));
document.querySelector('#artwork-gallery-next').addEventListener('click', () => navigateArtwork(1));
artworkClose.addEventListener('click', () => artworkGallery.close());
artworkGallery.addEventListener('cancel', event => {
  event.preventDefault();
  artworkGallery.close();
});
artworkGallery.addEventListener('close', () => {
  artworkSession++;
  artworkNavigationBusy = false;
  if (artworkCaptionAnimation) artworkCaptionAnimation.cancel();
  artworkCaptionAnimation = null;
  artworkDrag = null;
  artworkStage.classList.remove('is-dragging');
  if (artworkAnimation) artworkAnimation.cancel();
  artworkAnimation = null;
  document.body.style.position = galleryScrollState.position;
  document.body.style.top = galleryScrollState.top;
  document.body.style.width = galleryScrollState.width;
  document.documentElement.style.overflow = galleryScrollState.overflow;
  window.scrollTo({ left: galleryScrollState.x, top: galleryScrollState.y, behavior: 'instant' });
  artworkTrigger.focus({ preventScroll: true });
});
// Require both ends of the pointer gesture to be on the backdrop.
let artworkBackdropPressed = false;
artworkGallery.addEventListener('pointerdown', event => {
  artworkBackdropPressed = event.target === artworkGallery;
});
artworkGallery.addEventListener('click', event => {
  if (artworkBackdropPressed && event.target === artworkGallery) artworkGallery.close();
  artworkBackdropPressed = false;
});
artworkGallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    navigateArtwork(event.key === 'ArrowLeft' ? -1 : 1);
  }
  if (event.key === 'Tab') {
    const controls = [...artworkGallery.querySelectorAll('button:not(:disabled)')];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }
});

// Nested experience timeline: independent from the main About disclosures.
const experienceToggles = [...document.querySelectorAll('#experience-panel .experience-toggle')];
experienceToggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    const shouldExpand = toggle.getAttribute('aria-expanded') !== 'true';
    experienceToggles.forEach(otherToggle => {
      const expanded = otherToggle === toggle && shouldExpand;
      const detail = document.getElementById(otherToggle.getAttribute('aria-controls'));
      otherToggle.setAttribute('aria-expanded', String(expanded));
      otherToggle.closest('.experience-entry').classList.toggle('is-expanded', expanded);
      detail.inert = !expanded;
    });
  });
});


// Share zoom and panning across both journal image viewers.
function setupJournalViewerZoom(viewer) {
  const stage = viewer.querySelector('.journal-viewer-stage');
  const canvas = stage.querySelector('.journal-viewer-canvas');
  const image = canvas.querySelector('img');
  const toggle = viewer.querySelector('.journal-viewer-zoom');
  const minus = viewer.querySelector('.journal-viewer-minus');
  const plus = viewer.querySelector('.journal-viewer-plus');
  const percentage = viewer.querySelector('.journal-viewer-steps output');
  const pointers = new Map();
  const zoomStep = 0.25;
  const maxScale = 4;
  let scale = 1;

  function stageCenter() {
    const bounds = stage.getBoundingClientRect();
    return {x: bounds.left + stage.clientWidth / 2, y: bounds.top + stage.clientHeight / 2};
  }

  function displayedImageBounds() {
    const {x, y, width, height} = image.getBoundingClientRect();
    if (scale > 1) return {x, y, width, height};

    // At fit size the image uses object-fit inside a box that may be letterboxed.
    const fit = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const fittedWidth = image.naturalWidth * fit;
    const fittedHeight = image.naturalHeight * fit;
    return {
      x: x + (width - fittedWidth) / 2,
      y: y + (height - fittedHeight) / 2,
      width: fittedWidth,
      height: fittedHeight
    };
  }

  function updateZoomControls() {
    const zoomed = scale > 1;
    toggle.setAttribute('aria-pressed', String(zoomed));
    toggle.textContent = zoomed ? 'Fit page' : 'Zoom in';
    minus.setAttribute('aria-disabled', String(!zoomed));
    plus.setAttribute('aria-disabled', String(scale === maxScale));
    percentage.value = Math.round(scale * 100) + '%';
    stage.classList.toggle('is-panning', zoomed && pointers.size === 1);
  }

  function setScale(requestedScale, anchor = stageCenter(), destination = anchor) {
    const nextScale = Math.min(maxScale, Math.max(1, requestedScale));
    if (nextScale === 1) {
      scale = 1;
      stage.classList.remove('is-zoomed');
      canvas.style.removeProperty('--image-width');
      canvas.style.removeProperty('--image-height');
      stage.scrollTo({left: 0, top: 0, behavior: 'instant'});
      updateZoomControls();
      return;
    }
    if (!image.naturalWidth || !stage.offsetWidth || !stage.offsetHeight) return;

    const before = displayedImageBounds();
    const imageX = Math.min(1, Math.max(0, (anchor.x - before.x) / before.width));
    const imageY = Math.min(1, Math.max(0, (anchor.y - before.y) / before.height));
    const inset = parseFloat(getComputedStyle(stage).getPropertyValue('--viewer-fit-inset'));
    const fit = Math.min(
      (stage.offsetWidth - inset * 2) / image.naturalWidth,
      (stage.offsetHeight - inset * 2) / image.naturalHeight
    );
    if (fit <= 0) return;

    scale = nextScale;
    stage.classList.add('is-zoomed');
    canvas.style.setProperty('--image-width', image.naturalWidth * fit * scale + 'px');
    canvas.style.setProperty('--image-height', image.naturalHeight * fit * scale + 'px');
    const after = displayedImageBounds();
    stage.scrollBy({
      left: after.x + imageX * after.width - destination.x,
      top: after.y + imageY * after.height - destination.y,
      behavior: 'instant'
    });
    updateZoomControls();
  }

  function resetZoom() {
    const captured = [...pointers.keys()];
    pointers.clear();
    captured.forEach(id => {
      if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    });
    setScale(1);
  }

  function pinchBetween(first, second) {
    return {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y)
    };
  }

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2 ||
        (event.pointerType !== 'touch' && (scale === 1 || pointers.size || event.target !== image))) return;

    event.preventDefault();
    stage.focus({preventScroll: true});
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
    updateZoomControls();
  });

  stage.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const current = {x: event.clientX, y: event.clientY};
    const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
    pointers.set(event.pointerId, current);

    if (other) {
      const before = pinchBetween(previous, other);
      const after = pinchBetween(current, other);
      if (before.distance > 0) {
        setScale(scale * after.distance / before.distance, before, after);
      }
    } else if (scale > 1) {
      stage.scrollBy({left: previous.x - current.x, top: previous.y - current.y, behavior: 'instant'});
    }
  });

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
    stage.addEventListener(type, event => {
      if (pointers.delete(event.pointerId)) updateZoomControls();
    });
  });

  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
    const factor = Math.exp(-event.deltaY * unit * 0.002);
    setScale(scale * factor, {x: event.clientX, y: event.clientY});
  }, {passive: false});

  minus.addEventListener('click', () => setScale(scale - zoomStep));
  plus.addEventListener('click', () => setScale(scale + zoomStep));
  toggle.addEventListener('click', () => {
    if (scale > 1) resetZoom();
    else setScale(2);
  });

  new ResizeObserver(() => {
    if (scale > 1) setScale(scale);
  }).observe(stage, {box: 'border-box'});

  viewer.addEventListener('close', () => {
    if (!viewer.open) resetZoom();
  });
  return resetZoom;
}

// Isolated Pawfect Match journal and nested image viewer.
const pawfectDialog = document.querySelector('#pawfect-dialog');
const pawfectViewer = document.querySelector('#pawfect-viewer');
const resetPawfectZoom = setupJournalViewerZoom(pawfectViewer);
let pawfectPageState = null;
let pawfectImageTrigger = null;
let pawfectImages = [];
let pawfectImageIndex = 0;
let mappingViewerState = null;
function openPawfectStudy(trigger) {
  if (pawfectDialog.open) return;
  pawfectPageState = { trigger, x:window.scrollX, y:window.scrollY, position:document.body.style.position, top:document.body.style.top, width:document.body.style.width, overflow:document.documentElement.style.overflow };
  pawfectDialog.showModal();
  document.body.style.position = 'fixed';
  document.body.style.top = `-${pawfectPageState.y}px`;
  document.body.style.width = '100%';
  document.documentElement.style.overflow = 'hidden';
  pawfectDialog.scrollTop = 0;
  pawfectDialog.querySelector('.pawfect-close').focus({preventScroll:true});
}
function closePawfectStudy() {
  if (pawfectViewer.open) pawfectViewer.close();
  pawfectDialog.close();
}
pawfectDialog.addEventListener('close', () => {
  if (pawfectDialog.open || !pawfectPageState) return;
  const state = pawfectPageState;
  pawfectPageState = null;
  document.body.style.position = state.position;
  document.body.style.top = state.top;
  document.body.style.width = state.width;
  document.documentElement.style.overflow = state.overflow;
  window.scrollTo({left:state.x, top:state.y, behavior:'instant'});
  state.trigger.focus({preventScroll:true});
});
pawfectDialog.querySelector('.pawfect-close').addEventListener('click', closePawfectStudy);
pawfectDialog.addEventListener('cancel', event => { event.preventDefault(); closePawfectStudy(); });
function renderPawfectImage() {
  resetPawfectZoom();
  const source = pawfectImages[pawfectImageIndex];
  const image = pawfectViewer.querySelector('.journal-viewer-stage img');
  image.src = source.dataset.pawfectImage || source.getAttribute('href');
  image.alt = source.querySelector('img')?.alt || source.dataset.caption;
  const caption = source.dataset.caption || source.closest('figure').querySelector('figcaption').textContent;
  pawfectViewer.querySelector('#pawfect-viewer-caption').textContent = `${caption} · ${pawfectImageIndex + 1} / ${pawfectImages.length}`;
  pawfectViewer.querySelectorAll('[data-direction]').forEach(button => { button.disabled = pawfectImages.length < 2; });
}
pawfectDialog.addEventListener('click', event => {
  const trigger = event.target.closest('[data-pawfect-image]');
  if (!trigger) return;
  pawfectImages = [...pawfectDialog.querySelectorAll('[data-pawfect-image]')];
  pawfectImageIndex = pawfectImages.indexOf(trigger);
  pawfectImageTrigger = trigger;
  renderPawfectImage();
  pawfectViewer.showModal();
  pawfectViewer.querySelector('.journal-viewer-close').focus({preventScroll:true});
});
function movePawfectImage(direction) {
  if (pawfectImages.length < 2) return;
  pawfectImageIndex = (pawfectImageIndex + direction + pawfectImages.length) % pawfectImages.length;
  renderPawfectImage();
}
pawfectViewer.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => movePawfectImage(Number(button.dataset.direction))));
pawfectViewer.querySelector('.journal-viewer-close').addEventListener('click', () => pawfectViewer.close());
pawfectViewer.addEventListener('cancel', event => { event.preventDefault(); event.stopPropagation(); pawfectViewer.close(); });
pawfectViewer.addEventListener('close', () => {
  if (pawfectViewer.open) return;
  if (mappingViewerState) {
    const state = mappingViewerState;
    mappingViewerState = null;
    pawfectViewer.querySelector('.pawfect-viewer-toolbar > span').textContent = state.label;
    projectDialog.style.overflow = state.overflow;
    if (projectDialog.open) {
      pawfectImageTrigger?.focus({preventScroll:true});
      projectDialog.scrollTo({left:state.x, top:state.y, behavior:'instant'});
    }
  } else if (pawfectDialog.open) {
    pawfectImageTrigger?.focus({preventScroll:true});
  }
});
pawfectViewer.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mappingViewerState) {
    event.preventDefault();
    event.stopPropagation();
    pawfectViewer.close();
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (event.target.matches('.journal-viewer-stage.is-zoomed')) return;
    event.preventDefault(); movePawfectImage(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
[pawfectDialog, pawfectViewer].forEach(dialog => {
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button, a[href], [tabindex]')].filter(element => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
      event.preventDefault(); first?.focus();
    }
  });
  let backdropPress = false;
  const outside = event => {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  const onBackdrop = event => event.target === dialog &&
    outside(event);
  dialog.addEventListener('pointerdown', event => { backdropPress = onBackdrop(event); });
  dialog.addEventListener('pointercancel', () => { backdropPress = false; });
  dialog.addEventListener('click', event => {
    if (backdropPress && onBackdrop(event)) {
      if (dialog === pawfectViewer) pawfectViewer.close(); else closePawfectStudy();
    }
    backdropPress = false;
  });
});
// Project 2 uses the existing project modal; the default content remains for Projects 3–5.
projectDialog.append(document.querySelector('#hero-template').content.cloneNode(true));
const heroViewer = document.querySelector('#hero-viewer');
const heroPages = [...projectDialog.querySelectorAll('[data-storyboard]')];
const heroStage = heroViewer.querySelector('.journal-viewer-stage');
const resetHeroZoom = setupJournalViewerZoom(heroViewer);
let heroPageIndex = 0;
let heroPageTrigger = null;
function renderHeroPage() {
  const page = heroPages[heroPageIndex];
  const image = heroStage.querySelector('img');
  image.src = page.dataset.storyboard;
  image.alt = page.querySelector('img').alt;
  heroViewer.querySelector('#hero-viewer-caption').textContent = `Storyboard / Page ${page.dataset.page} of 05`;
  resetHeroZoom();
}
projectDialog.addEventListener('click', event => {
  const page = event.target.closest('[data-storyboard]');
  if (!page) return;
  heroPageIndex = heroPages.indexOf(page);
  heroPageTrigger = page;
  renderHeroPage();
  heroViewer.showModal();
  heroViewer.querySelector('.journal-viewer-close').focus({preventScroll:true});
});
function moveHeroPage(direction) {
  heroPageIndex = (heroPageIndex + direction + heroPages.length) % heroPages.length;
  renderHeroPage();
}
heroViewer.querySelectorAll('[data-hero-direction]').forEach(button => button.addEventListener('click', () => moveHeroPage(Number(button.dataset.heroDirection))));
heroViewer.querySelector('.journal-viewer-close').addEventListener('click', () => heroViewer.close());
heroViewer.addEventListener('cancel', event => { event.preventDefault(); event.stopPropagation(); heroViewer.close(); });
heroViewer.addEventListener('close', () => { if (!heroViewer.open && projectDialog.open) heroPageTrigger?.focus({preventScroll:true}); });
heroViewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (heroStage.classList.contains('is-zoomed') && document.activeElement === heroStage) return;
    event.preventDefault(); moveHeroPage(event.key === 'ArrowLeft' ? -1 : 1);
  }
  if (event.key !== 'Tab') return;
  const controls = [...heroViewer.querySelectorAll('button, [tabindex]')].filter(el => !el.disabled && el.tabIndex >= 0);
  const first = controls[0], last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
let heroBackdropPress = false;
function outsideHeroViewer(event) {
  const b = heroViewer.getBoundingClientRect();
  return event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom;
}
heroViewer.addEventListener('pointerdown', event => { heroBackdropPress = event.target === heroViewer && outsideHeroViewer(event); });
heroViewer.addEventListener('pointercancel', () => { heroBackdropPress = false; });
heroViewer.addEventListener('click', event => {
  if (heroBackdropPress && event.target === heroViewer && outsideHeroViewer(event)) heroViewer.close();
  heroBackdropPress = false;
});
projectDialog.addEventListener('close', () => {
  if (projectDialog.open) return;
  projectDialog.querySelector('.hero-video').pause();
  if (heroViewer.open) heroViewer.close();
});
// Project 3 reuses the shared journal's open, close, Escape, backdrop and focus behavior.
projectDialog.append(document.querySelector('#mapping-template').content.cloneNode(true));
projectDialog.addEventListener('close', () => {
  if (!projectDialog.open) projectDialog.querySelector('.mapping-video').pause();
});
// Projects 3, 4 and 5 share the existing image dialog, controls and keyboard handling.
projectDialog.addEventListener('click', event => {
  const selector = projectDialog.classList.contains('typography-journal') ? '.typography-image-link' : projectDialog.classList.contains('character-journal') ? '.character-image-link' : '.mapping-image-link';
  const trigger = event.target.closest(selector);
  if (!trigger || !(projectDialog.classList.contains('mapping-journal') || projectDialog.classList.contains('character-journal') || projectDialog.classList.contains('typography-journal'))) return;
  event.preventDefault();
  if (pawfectViewer.open) return;
  mappingViewerState = {
    x:projectDialog.scrollLeft, y:projectDialog.scrollTop,
    overflow:projectDialog.style.overflow,
    label:pawfectViewer.querySelector('.pawfect-viewer-toolbar > span').textContent
  };
  pawfectImageTrigger = trigger;
  pawfectImages = [...projectDialog.querySelectorAll(selector)];
  pawfectImageIndex = pawfectImages.indexOf(trigger);
  renderPawfectImage();
  pawfectViewer.querySelector('.pawfect-viewer-toolbar > span').textContent = projectDialog.classList.contains('typography-journal') ? 'TYPOGRAPHY DETAIL' : projectDialog.classList.contains('character-journal') ? 'CHARACTER DETAIL' : 'PROCESS DETAIL';
  projectDialog.style.overflow = 'hidden';
  // showModal places this viewer above the journal in the browser's top layer.
  pawfectViewer.showModal();
  pawfectViewer.querySelector('.journal-viewer-close').focus({preventScroll:true});
});
projectDialog.addEventListener('close', () => {
  if (!projectDialog.open && mappingViewerState && pawfectViewer.open) pawfectViewer.close();
});
// Project 4 uses the shared journal and its existing focus and scroll handling.
projectDialog.append(document.querySelector('#character-template').content.cloneNode(true));

// Project 5 uses the existing project journal and cream image viewer.
projectDialog.append(document.querySelector('#typography-template').content.cloneNode(true));


// Refit artwork and compact row heights after a width or font change.
const previewCards = document.querySelectorAll('#projects .project-card');
const previewCardWidths = new WeakMap();
const projectPreviewObserver = new ResizeObserver(entries => {
  let resized = false;
  for (const { target: card, contentRect } of entries) {
    if (previewCardWidths.get(card) === contentRect.width) continue;
    previewCardWidths.set(card, contentRect.width);
    fitProjectPreview(card);
    resized = true;
  }
  if (resized) {
    layoutProjectScrapbook();
    if (scrapbookGrid?.classList.contains('scrapbook-entered')) positionScrapbookCluster();
  }
});
previewCards.forEach(card => projectPreviewObserver.observe(card));
document.fonts.ready.then(() => {
  previewCards.forEach(fitProjectPreview);
  layoutProjectScrapbook();
});

function layoutProjectScrapbook() {
  alignCompactProjectRows();
  const projection = previewCards[2];
  for (const card of previewCards) {
    if (card !== projection) fitProjectDoodle(card);
  }
  const artist = previewCards[3].querySelector('.project-idle-doodle');
  fitProjectDoodle(projection, artist);
}

function fitProjectDoodle(card, reference) {
  const doodle = card.querySelector('.project-idle-doodle');
  const bounds = card.getBoundingClientRect();
  const footer = card.querySelector('.project-explore').getBoundingClientRect();
  const stage = card.querySelector('.project-preview');
  const expansion = getComputedStyle(stage).getPropertyValue('--preview-stacked') === '1' ? stage.getBoundingClientRect().height : 0;
  const text = document.createRange();
  const projectionTitle = card.querySelector('.projection-title-preview');
  text.selectNodeContents(projectionTitle || card.querySelector('.project-title'));
  const obstacles = [
    ...text.getClientRects(),
    ...[...card.querySelectorAll('.project-doodle, .project-meta > span')].map(node => node.getBoundingClientRect())
  ];
  const ratio = 1.5;
  const gap = 7;
  const top = bounds.top + 11;
  const right = bounds.right - 15;
  const limit = footer.top - expansion - gap;
  const referenceWidth = parseFloat(reference?.style.getPropertyValue('--scrapbook-width'));
  const target = Math.min(165, bounds.width * .32, referenceWidth || Infinity);
  const edges = [limit, ...obstacles.map(box => box.top - gap)];
  let bestWidth = 0;
  let bestBottom = limit;

  for (const bottom of edges) {
    if (bottom > limit || bottom <= top) continue;
    let width = Math.min(target, (bottom - top) * ratio);
    for (const box of obstacles) {
      if (bottom + gap <= box.top) continue;
      const beside = right - box.right - gap;
      const below = (bottom - box.bottom - gap) * ratio;
      width = Math.min(width, Math.max(beside, below));
    }
    if (width > bestWidth) {
      bestWidth = width;
      bestBottom = bottom;
    }
  }

  if (reference) {
    const referenceTop = parseFloat(reference.style.getPropertyValue('--scrapbook-top'));
    const anchors = [bounds.top + card.clientTop + referenceTop, top];

    for (const anchor of anchors) {
      let width = Math.min(target, (limit - anchor) * ratio);
      for (const box of obstacles) {
        if (box.bottom + gap <= anchor) continue;
        const beside = right - box.right - gap;
        const above = (box.top - anchor - gap) * ratio;
        width = Math.min(width, Math.max(beside, above));
      }
      if (width >= 38) {
        bestWidth = width;
        bestBottom = anchor + width / ratio;
        break;
      }
    }
  }

  const visible = bestWidth >= 38;
  card.classList.toggle('has-idle-doodle', visible);
  doodle.style.setProperty('--scrapbook-width', (visible ? bestWidth : 0) + 'px');
  doodle.style.setProperty('--scrapbook-top', (bestBottom - bounds.top - bestWidth / ratio - card.clientTop) + 'px');
}

const scrapbookGrid = document.querySelector('#projects .project-grid');
if (scrapbookGrid && 'IntersectionObserver' in window) {
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    scrapbookGrid.classList.toggle('scrapbook-in-view', entry.isIntersecting);
  });
  visibilityObserver.observe(scrapbookGrid);

  const entranceThreshold = .12;
  const singleColumn = matchMedia('(max-width: 640px)');
  const entranceObserver = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    if (!entry.isIntersecting || (!singleColumn.matches && entry.intersectionRatio < entranceThreshold)) return;
    entranceObserver.disconnect();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scrapbookGrid.classList.toggle('scrapbook-vertical', singleColumn.matches);
      positionScrapbookCluster();
      scrapbookGrid.classList.add('scrapbook-entered');
    }
  }, {threshold:[0, entranceThreshold]});
  entranceObserver.observe(scrapbookGrid);

  scrapbookGrid.addEventListener('animationend', event => {
    if (event.animationName !== 'scrapbook-settle' && event.animationName !== 'scrapbook-settle-vertical') return;
    if (event.target !== scrapbookGrid.lastElementChild) return;
    scrapbookGrid.classList.remove('scrapbook-entered', 'scrapbook-vertical');
    previewCards.forEach(fitProjectPreview);
    layoutProjectScrapbook();
  });
}

function positionScrapbookCluster() {
  const wrappers = [...scrapbookGrid.querySelectorAll('.project-entrance')];
  const slots = wrappers.map(wrapper => ({
    x:wrapper.offsetLeft + wrapper.offsetWidth / 2,
    y:wrapper.offsetTop + wrapper.offsetHeight / 2,
    top:wrapper.offsetTop,
    width:wrapper.offsetWidth,
    height:wrapper.offsetHeight
  }));
  if (scrapbookGrid.classList.contains('scrapbook-vertical')) {
    // Leave each grid slot in flow and draw the cards over the top of the board.
    let top = slots[0].top - 4;
    wrappers.forEach((wrapper, index) => {
      const slot = slots[index];
      const direction = index % 2 === 0 ? -1 : 1;
      wrapper.style.setProperty('--scrapbook-x', direction * 5 + 'px');
      wrapper.style.setProperty('--scrapbook-y', (top - slot.top) + 'px');
      wrapper.style.setProperty('--scrapbook-angle', direction * 2 + 'deg');
      wrapper.style.setProperty('--scrapbook-delay', index * 60 + 'ms');
      top += Math.min(24, slot.height * .12);
    });
    return;
  }

  const centre = (slots[0].x + slots[1].x) / 2;
  const twoColumns = slots[0].top === slots[1].top;
  const angles = [-7,6,5,-6,5];
  const horizontal = [-.42,.39,-.37,.42,0];
  let top = slots[0].top + 8;

  wrappers.forEach((wrapper,index) => {
    const slot = slots[index];
    if (index && (!twoColumns || index % 2 === 0)) {
      top += slots[index - 1].height * (twoColumns ? .76 : .86);
    }
    const spread = twoColumns ? slot.width : Math.min(42,slot.width * .12);
    const targetX = centre + horizontal[index] * spread;
    const targetY = top + slot.height / 2 + (index % 2 ? 7 : 0);

    wrapper.style.setProperty('--scrapbook-x', (targetX - slot.x) + 'px');
    wrapper.style.setProperty('--scrapbook-y', (targetY - slot.y) + 'px');
    wrapper.style.setProperty('--scrapbook-angle', angles[index] + 'deg');
    wrapper.style.setProperty('--scrapbook-delay', index * 60 + 'ms');
  });
}

function alignCompactProjectRows() {
  if (!scrapbookGrid?.classList.contains('project-grid-expandable')) return;

  const rowHeights = new Map();
  const cards = [...previewCards].map(card => {
    const row = card.parentElement.offsetTop;
    const preview = card.querySelector('.project-preview');
    const gap = parseFloat(card.style.getPropertyValue('--compact-row-gap')) || 0;
    // Measure the compact height even if the preview is currently animating.
    const height = card.getBoundingClientRect().height - preview.getBoundingClientRect().height - gap;
    rowHeights.set(row, Math.max(rowHeights.get(row) || 0, height));
    return {card, row, height};
  });

  for (const {card, row, height} of cards) {
    card.style.setProperty('--compact-row-gap', (rowHeights.get(row) - height) + 'px');
  }
}

function fitProjectPreview(card) {
  const preview = card.querySelector('.project-preview');
  const stacked = getComputedStyle(preview).getPropertyValue('--preview-stacked') === '1';
  if (card === previewCards[0]) scrapbookGrid.classList.toggle('project-grid-expandable', stacked);
  if (stacked) return;
  const art = preview.firstElementChild;
  const styles = getComputedStyle(art);
  const ratio = Number(styles.getPropertyValue('--preview-ratio'));
  const share = Number(styles.getPropertyValue('--preview-share'));
  const angle = Math.abs(parseFloat(styles.getPropertyValue('--preview-angle'))) * Math.PI / 180;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const area = preview.getBoundingClientRect();
  const cardBounds = card.getBoundingClientRect();
  const title = document.createRange();
  title.selectNodeContents(card.querySelector('.project-title'));
  if (art.classList.contains('project-preview-photo')) {
    const splitTitle = card.querySelector('.projection-title-preview').getBoundingClientRect();
    const label = card.querySelector('.project-meta > span:last-child').getBoundingClientRect();
    let top = cardBounds.top + 12;
    const bottom = area.bottom - 7;
    const right = area.right - parseFloat(styles.getPropertyValue('--projection-preview-right'));
    const left = Math.max(splitTitle.right, label.right) + 10;
    const heightPerWidth = cos / ratio + sin;
    const rotatedWidth = cos + sin / ratio;
    const targetWidth = cardBounds.width * share;
    let width = Math.min(targetWidth, (bottom - top) / heightPerWidth, (right - left) / rotatedWidth);
    const belowTitle = splitTitle.bottom + 8;
    const belowWidth = Math.min(targetWidth, (bottom - belowTitle) / heightPerWidth);

    if (belowWidth > width) {
      top = belowTitle;
      width = belowWidth;
    }

    const originalWidth = Math.max(0, width);
    width = originalWidth * .78;
    const desiredShift = (originalWidth - width) / 2 + 5;
    const shift = top === belowTitle ? desiredShift : Math.max(0, Math.min(desiredShift, right - left - width * rotatedWidth));
    preview.style.setProperty('--projection-preview-shift', shift + 'px');
    const height = width * heightPerWidth;
    const centre = top === belowTitle ? (top + bottom) / 2 : (splitTitle.top + splitTitle.bottom) / 2;
    const baseline = Math.max(top + height, Math.min(bottom, centre + height / 2));

    preview.style.setProperty('--preview-clip-top', (top - area.top) + 'px');
    preview.style.setProperty('--preview-bottom', (area.bottom - baseline) + 'px');
    preview.style.setProperty('--preview-width', width + 'px');
    return;
  }

  const obstacles = [
    ...title.getClientRects(),
    ...[...card.querySelectorAll('.project-doodle, .project-meta > span')].map(node => node.getBoundingClientRect())
  ];
  const clearance = 10;
  const right = area.right - 6;
  const top = cardBounds.top + 12;
  const targetWidth = cardBounds.width * share;
  const widthPerHeight = 1 / (cos / ratio + sin);
  const rotatedWidth = cos + sin / ratio;
  const bottomLimit = area.bottom - 8 - targetWidth * sin;
  const lowerEdges = [bottomLimit, ...obstacles.map(box => box.top - clearance - targetWidth * sin)];
  let bestWidth = 0;
  let bestEdge = bottomLimit;

  for (const edge of lowerEdges) {
    if (edge > bottomLimit) continue;
    let width = Math.min(targetWidth, (edge - top) * widthPerHeight);
    for (const box of obstacles) {
      if (edge + targetWidth * sin + clearance <= box.top) continue;
      const beside = (right - box.right - clearance) / rotatedWidth;
      const below = (edge - box.bottom - clearance) * widthPerHeight;
      width = Math.min(width, Math.max(beside, below));
    }
    if (width > bestWidth) {
      bestWidth = width;
      bestEdge = edge;
    }
  }

  preview.style.setProperty('--preview-clip-top', (top - area.top) + 'px');
  preview.style.setProperty('--preview-bottom', (area.bottom - bestEdge) + 'px');
  preview.style.setProperty('--preview-width', bestWidth + 'px');
}


// Creative Process entrance and touch notes.
{
  const track = document.querySelector('#process .journey-track');
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    track.classList.add('journey-awaiting');
    const enter = () => {
      observer.disconnect();
      track.removeEventListener('focusin', enter);
      track.classList.replace('journey-awaiting', 'journey-entered');
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) enter();
    }, {threshold:.05});
    observer.observe(track);
    track.addEventListener('focusin', enter);
  }

  track.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch') return;
    const card = event.target.closest('.journey-stage');
    const previous = track.querySelector('.is-noted');
    previous?.classList.remove('is-noted');
    if (card !== previous) card?.classList.add('is-noted');
  });
}
