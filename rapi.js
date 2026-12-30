const akunSebelumRapi = tampilAkun;
tampilAkun = () => {
  akunSebelumRapi();
  kotak.classList.toggle('rapi', !!saya);
  if (!saya) return;

  // Kepala: foto, nama, dan peran
  const judul = kotak.querySelector('header h2');
  judul.innerHTML = `${aman(saya.lengkap || saya.nama)}<span class="peran">${saya.admin ? 'Pemilik toko' : 'Pelanggan'}</span>`;
  const ava = document.createElement(saya.foto ? 'img' : 'div');
  ava.className = 'ava';
  if (saya.foto) { ava.src = saya.foto; ava.alt = ''; }
  else ava.textContent = saya.nama[0].toUpperCase();
  judul.before(ava);

  // Menu dalam satu baris
  let menu = kotak.querySelector('.tab');
  if (!menu) {
    menu = document.createElement('div');
    menu.className = 'tab';
    menu.innerHTML = '<button class="gelap" data-tab="riwayat">Riwayat</button>';
    kotak.querySelector('header').after(menu);
  }
  const profil = $('bukaProfil');
  const pembungkus = profil.parentElement;
  menu.append(profil);
  pembungkus.remove();

  // Kartu ringkasan omzet
  if (tab === 'omzet') {
    const lunas = pesanan.filter(p => p.lunas);
    const total = lunas.reduce((jml, p) => jml + p.total, 0);
    menu.insertAdjacentHTML('afterend', `<div class="ringkas">
      <div class="utama">Total omzet<b>${rupiah(total)}</b></div>
      <div>Transaksi lunas<b>${lunas.length}</b></div>
      <div>Rata-rata pesanan<b>${rupiah(lunas.length ? Math.round(total / lunas.length) : 0)}</b></div></div>`);

    // Grafik batang sederhana tiap bulan
    const sel = [...kotak.querySelectorAll('td:nth-child(3)')];
    const nilai = sel.map(td => Number(td.textContent.replace(/\D/g, '')));
    sel.forEach((td, i) => td.insertAdjacentHTML('beforeend',
      `<div class="batang" style="width:${nilai[i] / Math.max(...nilai) * 100}%"></div>`));
  } else {
    // Label status berwarna
    kotak.querySelectorAll('td:nth-child(4)').forEach(td => {
      const teks = td.textContent.trim();
      if (teks === 'Lunas' || teks === 'Menunggu')
        td.innerHTML = `<span class="status ${teks === 'Lunas' ? 'lunas' : 'tunggu'}">${teks}</span>`;
    });
  }

  // Tombol bawah
  const aksi = document.createElement('div');
  aksi.className = 'aksi';
  aksi.append(...kotak.querySelectorAll('[data-aksi="cetak"], [data-aksi="keluar"]'));
  kotak.append(aksi);
};
