// Data disimpan di browser ini saja (cocok untuk belajar/demo)
const baca = (k, awal) => { try { return JSON.parse(localStorage.getItem(k)) || awal; } catch { return awal; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { notif('Data tidak bisa disimpan'); } };
const aman = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let akun = baca('akun', []);        // {nama, sandi, admin}
let pesanan = baca('pesanan', []);  // {kode, nama, waktu, barang, total, cara, lunas}
let saya = akun.find(a => a.nama === baca('masuk', '')) || null;
let tab = 'riwayat';

document.body.insertAdjacentHTML('beforeend',
  '<button id="akunBtn">👤 <span></span></button><dialog id="akunBox"></dialog>');
const kotak = $('akunBox');

// Sandi diacak (hash) agar tidak tersimpan sebagai teks biasa
async function acak(teks) {
  const hasil = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return Array.from(new Uint8Array(hasil), b => b.toString(16).padStart(2, '0')).join('');
}

function tabelRiwayat() {
  const data = pesanan.filter(p => saya.admin || p.nama === saya.nama).reverse();
  if (!data.length) return '<p>Belum ada pembelian.</p>';
  return `<div class="gulir"><table><tr><th>Pesanan</th><th>Barang</th><th>Total</th><th>Status</th></tr>
    ${data.map(p => `<tr>
      <td>${p.kode}<br>${new Date(p.waktu).toLocaleDateString('id-ID')}<br>${aman(p.nama)}</td>
      <td>${p.barang}<br>${p.cara}</td>
      <td>${rupiah(p.total)}</td>
      <td>${p.lunas ? 'Lunas' : saya.admin ? `<button data-lunas="${p.kode}">Tandai lunas</button>` : 'Menunggu'}</td>
    </tr>`).join('')}</table></div>`;
}

function tabelOmzet() {
  const bulan = new Map();
  pesanan.filter(p => p.lunas).forEach(p => {
    const kunci = new Date(p.waktu).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const b = bulan.get(kunci) || { jumlah: 0, total: 0 };
    b.jumlah++;
    b.total += p.total;
    bulan.set(kunci, b);
  });
  if (!bulan.size) return '<p>Belum ada pesanan lunas.</p>';
  return `<table><tr><th>Bulan</th><th>Transaksi</th><th>Omzet</th></tr>
    ${[...bulan].reverse().map(([k, b]) => `<tr><td>${k}</td><td>${b.jumlah}</td><td>${rupiah(b.total)}</td></tr>`).join('')}</table>`;
}

function tampilAkun() {
  $('akunBtn').querySelector('span').textContent = saya ? saya.nama : 'Masuk';
  const kepala = judul => `<header><h2>${judul}</h2><button data-aksi="tutup">Tutup</button></header>`;

  if (!saya) {
    kotak.innerHTML = kepala('Login / Daftar') + `
      <form id="formAkun">
        <input id="fNama" placeholder="Nama pengguna" autocomplete="username" required>
        <input id="fSandi" type="password" placeholder="Kata sandi (min. 6 karakter)" autocomplete="current-password" minlength="6" required>
        <p id="pesan"></p>
        <button class="gelap" value="masuk">Login</button>
        <button value="daftar">Daftar</button>
      </form>`;
    $('formAkun').onsubmit = prosesAkun;
    return;
  }

  kotak.innerHTML = kepala('Halo, ' + aman(saya.nama)) +
    (saya.admin ? `<div class="tab">
      <button data-tab="riwayat" class="${tab === 'riwayat' ? 'gelap' : ''}">Riwayat</button>
      <button data-tab="omzet" class="${tab === 'omzet' ? 'gelap' : ''}">Omzet bulanan</button></div>` : '') +
    `<h3>${tab === 'omzet' ? 'Omzet Bulanan' : 'Riwayat Pembelian'}</h3>` +
    (tab === 'omzet' ? tabelOmzet() : tabelRiwayat()) +
    `<button class="gelap" data-aksi="cetak">Cetak</button> <button data-aksi="keluar">Logout</button>`;
}

async function prosesAkun(e) {
  e.preventDefault();
  const nama = $('fNama').value.trim().toLowerCase();
  const sandi = await acak(nama + ':' + $('fSandi').value);
  const ada = akun.find(a => a.nama === nama);

  if (e.submitter?.value === 'daftar') {
    if (!nama || ada) return $('pesan').textContent = 'Nama kosong atau sudah dipakai';
    saya = { nama, sandi, admin: akun.length === 0 };  // akun pertama = pemilik toko
    akun.push(saya);
    simpan('akun', akun);
  } else {
    if (!ada || ada.sandi !== sandi) return $('pesan').textContent = 'Nama atau sandi salah';
    saya = ada;
  }
  simpan('masuk', saya.nama);
  tampilAkun();
}

kotak.onclick = e => {
  const t = e.target.closest('button');
  if (!t) return;
  const { aksi, lunas } = t.dataset;
  if (aksi === 'tutup') return kotak.close();
  if (aksi === 'cetak') return window.print();
  if (aksi === 'keluar') { saya = null; tab = 'riwayat'; simpan('masuk', ''); }
  if (t.dataset.tab) tab = t.dataset.tab;
  if (lunas) { pesanan.find(p => p.kode === lunas).lunas = true; simpan('pesanan', pesanan); }
  if (aksi || lunas || t.dataset.tab) tampilAkun();
};

$('akunBtn').onclick = () => { tampilAkun(); kotak.showModal(); };

// Wajib login sebelum membayar
const bayarAsli = $('bayar').onclick;
$('bayar').onclick = e => {
  if (saya) return bayarAsli(e);
  bukaLaci(false);
  notif('Silakan login dulu');
  $('akunBtn').click();
};

// Catat setiap pesanan yang selesai
const selesaiAsli = halamanSelesai;
halamanSelesai = cara => {
  const barang = [...isi].map(([i, qty]) => `${produk[i].nama} × ${qty}`).join(', ');
  selesaiAsli(cara);
  const kode = box.textContent.match(/NIR-\d+/)[0];
  pesanan.push({ kode, nama: saya.nama, waktu: Date.now(), barang, total: tagihan, cara, lunas: false });
  simpan('pesanan', pesanan);
};

tampilAkun();
