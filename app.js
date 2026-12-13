const menu = document.querySelector('.mobile-nav');
menu.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menu.open = false;
    const destination = document.getElementById(link.hash.slice(1));
    destination.querySelector('h2')?.setAttribute('tabindex', '-1');
    destination.querySelector('h2')?.focus({ preventScroll: true });
  });
});

const dialog = document.querySelector('.photo-dialog');
const dialogImage = dialog.querySelector('.dialog-image');
const dialogLink = dialog.querySelector('.dialog-link');
let photoTrigger;

document.querySelectorAll('[data-look]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    photoTrigger = link;
    const card = link.closest('.look');
    const image = link.querySelector('img');
    const appointment = card.querySelector('.text-link');
    dialog.querySelector('h2').textContent = card.querySelector('h3').textContent.trim();
    dialogImage.src = image.currentSrc || link.href;
    dialogImage.alt = image.alt;
    dialogLink.href = appointment.href;
    dialogLink.replaceChildren(...Array.from(appointment.childNodes, node => node.cloneNode(true)));
    dialog.showModal();
  });
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (photoTrigger) photoTrigger.focus({ preventScroll: true });
  photoTrigger = null;
});
dialogLink.addEventListener('click', event => {
  event.preventDefault();
  photoTrigger = null;
  dialog.close();
  const target = new URL(dialogLink.href).hash;
  if (location.hash !== target) location.hash = target;
  showAppointment(true);
});

function showAppointment(focus) {
  const service = document.getElementById(location.hash.slice(1));
  if (!service?.matches('.service-list details')) return;
  service.open = true;
  if (focus) {
    service.querySelector('summary').focus({ preventScroll: true });
    service.scrollIntoView({ block: 'start' });
  }
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  const service = document.getElementById(link.hash.slice(1));
  if (!service?.matches('.service-list details')) return;
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) location.hash = link.hash;
    showAppointment(true);
  });
});

window.addEventListener('hashchange', () => showAppointment(false));
showAppointment(false);
