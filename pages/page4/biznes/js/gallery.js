// Galereya: tezlikka moslashgan surish (inersiya) + avtomatik slaydga o'tirish
const gallery = document.querySelector('.gallery');
const dots = document.querySelectorAll('.gallery-dots button');

if (gallery && dots.length) {
  const slides = gallery.querySelectorAll('li');
  const last = dots.length - 1;
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft;
  const maxLeft = () => gallery.scrollWidth - gallery.clientWidth;
  const nearest = () => Math.max(0, Math.min(last, Math.round(gallery.scrollLeft / step())));

  const go = (i, behavior = 'smooth') =>
    gallery.scrollTo({ left: Math.min(i * step(), maxLeft()), behavior });

  const mark = () => {
    const i = nearest();
    dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
  };

  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  gallery.addEventListener('scroll', mark, { passive: true });

  // ---- Sichqoncha bilan sudrash: tezlikni o'lchab, inersiya bilan to'xtaydi ----
  // (sensorli ekran va trackpad brauzerning o'z scroll'ida ishlaydi — u ham tezlikka moslashadi)
  let dragging = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, v = 0, raf = 0;

  const settle = () => {
    gallery.style.scrollSnapType = '';
    go(nearest());
  };

  gallery.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    cancelAnimationFrame(raf);
    gallery.style.scrollSnapType = 'none';
    gallery.classList.add('is-dragging');
    gallery.setPointerCapture(e.pointerId);
    startX = lastX = e.clientX;
    startLeft = gallery.scrollLeft;
    lastT = performance.now();
    v = 0;
  });

  gallery.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const inst = -(e.clientX - lastX) / Math.max(1, now - lastT); // px/ms
    v = v * 0.6 + inst * 0.4;
    lastX = e.clientX;
    lastT = now;
    gallery.scrollLeft = startLeft - (e.clientX - startX);
  });

  const release = () => {
    if (!dragging) return;
    dragging = false;
    gallery.classList.remove('is-dragging');
    if (performance.now() - lastT > 80) v = 0; // to'xtab turgan bo'lsa, inersiya yo'q

    let prev = performance.now();
    const tick = (now) => {
      const dt = now - prev;
      prev = now;
      gallery.scrollLeft += v * dt;
      v *= Math.pow(0.94, dt / 16); // ishqalanish
      const edge = gallery.scrollLeft <= 0 || gallery.scrollLeft >= maxLeft();
      if (Math.abs(v) > 0.04 && !edge) raf = requestAnimationFrame(tick);
      else settle();
    };
    raf = requestAnimationFrame(tick);
  };
  gallery.addEventListener('pointerup', release);
  gallery.addEventListener('pointercancel', release);

  // Boshlanishda 2-slayd markazda (chapda yarim ko'rinadigan slayd bilan)
  window.addEventListener('load', () => { go(1, 'auto'); mark(); });
}
