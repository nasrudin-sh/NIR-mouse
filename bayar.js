// ===== PENGATURAN =====
const KURS = 18000; // contoh kurs $1 ke rupiah, sesuaikan
const GAMBAR_QRIS = "qris.png"; // isi 'qris.png' jika sudah punya QRIS asli

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
document.body.insertAdjacentHTML(
  "beforeend",
  '<dialog id="bayarBox"></dialog>',
);
const box = $("bayarBox");
let tagihan = 0;

const kepala = (judul) =>
  `<h2>${judul}</h2><div class="nominal">${rupiah(tagihan)}</div>`;

// Pola mirip barcode, HANYA contoh (tidak bisa dipindai)
function qrContoh() {
  const n = 29;
  let kotak = "";
  const sudut = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const diSudut = sudut.some(
        ([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7,
      );
      if (!diSudut && Math.random() < 0.48)
        kotak += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  sudut.forEach(([x, y]) => {
    kotak += `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7ZM${x + 1} ${y + 1}v5h5v-5ZM${x + 2} ${y + 2}h3v3h-3Z"/>`;
  });
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges">${kotak}</svg><span>CONTOH</span>`;
}

// 1. Pilih metode
function halamanPilih() {
  box.innerHTML = `${kepala("Pilih pembayaran")}
    <div class="pilihan">
      <button data-ke="qris">▦<br>QRIS</button>
      <button data-ke="tunai">💵<br>Tunai</button>
    </div>
    <button class="lain" data-ke="tutup">Batal</button>`;
}

// 2a. QRIS
function halamanQris() {
  box.innerHTML = `${kepala("Bayar dengan QRIS")}
    <div class="qr">${GAMBAR_QRIS ? `<img src="${GAMBAR_QRIS}" alt="Kode QRIS">` : qrContoh()}</div>
    <small>Pindai dengan e-wallet atau mobile banking, lalu masukkan nominal di atas.</small>
    <button class="utamaBtn" data-ke="selesai" data-cara="QRIS">Saya sudah bayar</button>
    <button class="lain" data-ke="pilih">Ganti metode</button>`;
}

// 2b. Tunai
function halamanTunai() {
  const saran = [
    ...new Set([
      tagihan,
      Math.ceil(tagihan / 50000) * 50000,
      Math.ceil(tagihan / 100000) * 100000 + 100000,
    ]),
  ];
  box.innerHTML = `${kepala("Bayar tunai")}
    <input id="uang" type="number" inputmode="numeric" min="0" placeholder="Uang diterima" aria-label="Uang diterima">
    <div class="cepat">${saran.map((n) => `<button data-uang="${n}">${rupiah(n)}</button>`).join("")}</div>
    <small id="kembali">Masukkan jumlah uang</small>
    <button class="utamaBtn" id="proses" data-ke="selesai" data-cara="Tunai" disabled>Selesaikan pembayaran</button>
    <button class="lain" data-ke="pilih">Ganti metode</button>`;
  $("uang").oninput = hitungKembalian;
}

function hitungKembalian() {
  const selisih = Number($("uang").value) - tagihan;
  $("kembali").textContent =
    selisih >= 0
      ? "Kembalian " + rupiah(selisih)
      : "Kurang " + rupiah(-selisih);
  $("proses").disabled = selisih < 0;
}

// 3. Selesai
function halamanSelesai(cara) {
  const info =
    cara === "Tunai" ? $("kembali").textContent : "Menunggu dicek oleh penjual";
  const kode = "NIR-" + Date.now().toString().slice(-6);
  box.innerHTML = `<div class="centang">✓</div>${kepala("Pesanan dicatat")}
    <small>Kode ${kode}<br>Metode ${cara}<br>${info}</small>
    <button class="utamaBtn" data-ke="tutup">Selesai</button>`;
  isi.clear();
  tampilkanKeranjang();
}

box.onclick = (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.uang) {
    $("uang").value = t.dataset.uang;
    hitungKembalian();
    return;
  }
  const ke = t.dataset.ke;
  if (ke === "pilih") halamanPilih();
  if (ke === "qris") halamanQris();
  if (ke === "tunai") halamanTunai();
  if (ke === "selesai") halamanSelesai(t.dataset.cara);
  if (ke === "tutup") box.close();
};

$("bayar").onclick = () => {
  tagihan = 0;
  isi.forEach((qty, i) => (tagihan += qty * produk[i].harga * KURS));
  bukaLaci(false);
  halamanPilih();
  box.showModal();
};
