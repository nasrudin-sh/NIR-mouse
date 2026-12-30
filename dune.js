// Animasi keluar saat tombol "Dune" diklik
function ledakanPasir(x, y) {
  const tambah = (kelas, gerak, waktu) => {
    const el = document.createElement('i');
    el.className = kelas;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    el.animate(gerak, { duration: waktu, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' })
      .onfinish = () => el.remove();
  };

  // Gelombang lingkaran
  tambah('ombak', [{ scale: 1, opacity: 1 }, { scale: 40, opacity: 0 }], 1100);

  // Butiran pasir beterbangan
  for (let i = 0; i < 70; i++) {
    const sudut = Math.random() * Math.PI * 2;
    const jauh = 80 + Math.random() * 420;
    tambah('butir', [
      { translate: '0 0', opacity: 1 },
      { translate: `${Math.cos(sudut) * jauh}px ${Math.sin(sudut) * jauh}px`, opacity: 0 }
    ], 700 + Math.random() * 700);
  }
}

$('beranda').onclick = e => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return tutup();

  document.body.classList.add('sibuk');
  tutup();
  const kotak = e.currentTarget.getBoundingClientRect();
  ledakanPasir(kotak.left + kotak.width / 2, kotak.top + kotak.height / 2);

  // Mouse terbang keluar layar satu per satu
  const terbang = tombolMouse.map((el, i) => el.animate(
    [
      { translate: '0 0', rotate: '0deg', scale: 1 },
      { translate: '0 40px', rotate: '0deg', scale: .85, offset: .25 },
      { translate: `${(i - 2) * 12}vw -120vh`, rotate: `${(i - 2) * 90 + 45}deg`, scale: 1.4 }
    ],
    { duration: 900, delay: i * 90, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }
  ));

  // Setelah semua keluar, kembali ke tampilan pembuka
  setTimeout(() => {
    document.body.classList.add('intro');
    atur();
  }, 1300);

  setTimeout(() => {
    terbang.forEach(a => a.cancel());
    tombolMouse[2].animate([{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1 }], { duration: 700, easing: 'ease-out' });
  }, 2400);

  setTimeout(() => {
    mulai();
    document.body.classList.remove('sibuk');
  }, 4000);
};
