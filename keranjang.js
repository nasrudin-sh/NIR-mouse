// Isi keranjang: nomor produk -> jumlah
const isi = new Map();

document.body.insertAdjacentHTML('beforeend', `
  <div id="gelap"></div>
  <aside id="laci" aria-label="Keranjang belanja">
    <div class="kepala"><h2>Keranjang</h2><button id="tutupLaci" aria-label="Tutup">×</button></div>
    <ul id="daftar"></ul>
    <div class="total"><span>Total</span><b id="total"></b></div>
    <button id="bayar">Bayar sekarang</button>
  </aside>`);

function tampilkanKeranjang() {
  let banyak = 0, total = 0;
  $('daftar').innerHTML = '';

  isi.forEach((qty, i) => {
    const p = produk[i];
    banyak += qty;
    total += qty * p.harga;

    const li = document.createElement('li');
    li.innerHTML = `
      <div class="foto"></div>
      <div class="info">
        <b>${p.nama}</b><small>$${p.harga} per buah</small>
        <div class="atur">
          <button data-aksi="-1" data-id="${i}" aria-label="Kurangi">−</button>
          <span>${qty}</span>
          <button data-aksi="1" data-id="${i}" aria-label="Tambah">+</button>
          <button class="hapus" data-aksi="0" data-id="${i}">Hapus</button>
        </div>
      </div>
      <b>$${qty * p.harga}</b>`;
    // Salin gambar mouse (SVG atau foto)
    li.querySelector('.foto').appendChild(tombolMouse[i].firstElementChild.cloneNode(true));
    $('daftar').appendChild(li);
  });

  if (!banyak) $('daftar').innerHTML = '<li class="kosong">Keranjang masih kosong</li>';
  $('jumlah').textContent = banyak;
  $('total').textContent = '$' + total;
  $('bayar').disabled = !banyak;
}

const bukaLaci = buka => document.body.classList.toggle('buka', buka);

$('beli').onclick = () => {
  isi.set(terpilih, (isi.get(terpilih) || 0) + 1);
  tampilkanKeranjang();
  $('beli').textContent = '✓ Sudah ditambahkan';
  $('beli').classList.add('sudah');
  notif(produk[terpilih].nama + ' masuk keranjang');
};

$('daftar').onclick = e => {
  const tombol = e.target.closest('button');
  if (!tombol) return;
  const id = Number(tombol.dataset.id), aksi = Number(tombol.dataset.aksi);
  const baru = aksi === 0 ? 0 : isi.get(id) + aksi;
  if (baru > 0) isi.set(id, baru);
  else isi.delete(id);
  tampilkanKeranjang();
};

$('keranjang').onclick = () => bukaLaci(true);
$('tutupLaci').onclick = $('gelap').onclick = () => bukaLaci(false);
addEventListener('keydown', e => { if (e.key === 'Escape') bukaLaci(false); });

// Pembayaran contoh (belum terhubung ke sistem pembayaran)
$('bayar').onclick = () => {
  isi.clear();
  tampilkanKeranjang();
  bukaLaci(false);
  notif('Pesanan contoh berhasil dibuat');
};

tampilkanKeranjang();
