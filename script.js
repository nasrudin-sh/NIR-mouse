// ===== 1. DATA PRODUK (silakan ubah) =====
const produk = [
  { nama: "LAMINA", berat: 55, harga: 109, pola: "garis-lengkung" },
  { nama: "NOVA", berat: 60, harga: 99, pola: "polos" },
  { nama: "HEXA", berat: 49, harga: 129, pola: "heksa" },
  { nama: "SLASH", berat: 54, harga: 119, pola: "miring" },
  { nama: "TERRA", berat: 52, harga: 139, pola: "batu" },
];

// ===== 2. GAMBAR MOUSE (SVG) =====
const bentuk =
  "M50 2C80 2 94 22 94 55C92 80 90 92 95 120C98 156 78 178 50 178S2 156 5 120C10 92 8 80 6 55C6 22 20 2 50 2Z";

function lubang(pola) {
  let isi = "";
  if (pola === "heksa") {
    for (let b = 0; b < 10; b++)
      for (let k = 0; k < 8; k++)
        isi += `<circle cx="${14 + k * 10 + (b % 2) * 5}" cy="${82 + b * 9}" r="3.6"/>`;
  }
  if (pola === "garis-lengkung") {
    for (let k = -4; k <= 4; k++)
      isi += `<path d="M${50 + k * 5} 95Q${50 + k * 14} 125 ${50 + k * 10} 172" fill="none" stroke="#4d4a58" stroke-width="3.5"/>`;
  }
  if (pola === "miring") {
    for (let k = 0; k < 7; k++)
      isi += `<path d="M${-5 + k * 17} 160l38 -45" stroke="#4d4a58" stroke-width="5"/>`;
  }
  if (pola === "batu") {
    [
      [30, 105, 9],
      [55, 100, 7],
      [74, 113, 10],
      [46, 120, 10],
      [22, 128, 8],
      [65, 135, 9],
      [36, 143, 11],
      [82, 138, 7],
      [55, 157, 10],
      [28, 163, 7],
      [75, 160, 8],
    ].forEach(([x, y, r]) => {
      isi += `<path d="M${x - r} ${y}l${r * 0.6} ${-r}l${r} ${r * 0.2}l${r * 0.4} ${r}l${-r} ${r * 0.7}Z"/>`;
    });
  }
  return isi;
}

function gambarMouse(p, i) {
  return `<svg viewBox="0 0 100 180">
    <defs>
      <linearGradient id="g${i}" x1="0" x2="1">
        <stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eeecf2"/><stop offset="1" stop-color="#c9c6d3"/>
      </linearGradient>
      <clipPath id="c${i}"><path d="M14 80Q50 92 86 80C92 130 94 172 50 172S8 130 14 80Z"/></clipPath>
    </defs>
    <path d="${bentuk}" fill="url(#g${i})"/>
    <g fill="#4d4a58" clip-path="url(#c${i})">${lubang(p.pola)}</g>
    <path d="M50 4V72M7 62Q50 86 93 62" fill="none" stroke="#c4c1ce"/>
    <rect x="44" y="20" width="12" height="30" rx="6" fill="#66636f"/>
    <path d="M46 26h8M46 32h8M46 38h8M46 44h8" stroke="#aaa7b3"/>
  </svg>`;
}

// ===== 3. TAMPILKAN MOUSE =====
const $ = (id) => document.getElementById(id);
const tombolMouse = produk.map((p, i) => {
  const tombol = document.createElement("button");
  tombol.className = "mouse" + (i === 2 ? " utama" : "");
  tombol.setAttribute("aria-label", p.nama);
  tombol.innerHTML = `<img src="${i + 1}.png" alt="${p.nama}">`;
  tombol.onclick = () =>
    document.body.classList.contains("intro") ? mulai() : pilih(i);
  $("panggung").appendChild(tombol);
  return tombol;
});

let terpilih = null;

function atur() {
  const intro = document.body.classList.contains("intro");
  const hp = innerWidth <= 700;
  const jarak = innerWidth * (hp ? 0.19 : 0.18);

  tombolMouse.forEach((el, i) => {
    let x = (i - 2) * jarak,
      y = 0,
      skala = 1,
      sudut = 0;
    if (intro) {
      x = (i - 2) * innerWidth * 0.6;
      if (i === 2) {
        skala = 1.6;
        sudut = 24;
      }
    } else if (terpilih !== null) {
      const geser = i - terpilih;
      x = geser * innerWidth * 0.3 - (hp ? 0 : innerWidth * 0.2);
      if (geser === 0) {
        skala = hp ? 1.5 : 1.7;
        sudut = -10;
        if (hp) y = -innerHeight * 0.22;
      }
    }
    if (hp && !intro && terpilih === null) {
      x = i === 4 ? 0 : (i % 2 ? 1 : -1) * innerWidth * 0.22;
      y = (Math.floor(i / 2) - 1) * innerHeight * 0.24 + innerHeight * 0.02;
    }
    const sembunyi = hp && terpilih !== null && i !== terpilih;
    el.style.opacity = sembunyi ? 0 : "";
    el.style.pointerEvents = sembunyi ? "none" : "";
    el.classList.toggle("aktif", i === terpilih);
    el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${sudut}deg) scale(${skala})`;
  });
}

// ===== 4. INTERAKSI =====
function mulai() {
  document.body.classList.remove("intro");
  atur();
}

function pilih(i) {
  terpilih = i;
  const p = produk[i];
  $("nama").textContent = p.nama;
  $("berat").textContent = p.berat;
  $("harga").textContent = "$" + p.harga;
  $("beli").textContent = "Tambah ke keranjang";
  $("beli").classList.remove("sudah");
  document.body.classList.add("pilih");
  atur();
}

function tutup() {
  terpilih = null;
  document.body.classList.remove("pilih");
  atur();
}

let jumlah = 0,
  total = 0,
  jeda;
function notif(teks) {
  $("notif").textContent = teks;
  $("notif").classList.add("tampil");
  clearTimeout(jeda);
  jeda = setTimeout(() => $("notif").classList.remove("tampil"), 2200);
}

$("beli").onclick = () => {
  const p = produk[terpilih];
  jumlah++;
  total += p.harga;
  $("jumlah").textContent = jumlah;
  $("beli").textContent = "✓ Sudah ditambahkan";
  $("beli").classList.add("sudah");
  notif(p.nama + " masuk keranjang");
};
$("keranjang").onclick = () => notif(`${jumlah} barang, total $${total}`);
$("tutup").onclick = $("beranda").onclick = tutup;

addEventListener("keydown", (e) => {
  if (e.key === "Escape") tutup();
  if (terpilih === null) return;
  if (e.key === "ArrowRight") pilih((terpilih + 1) % produk.length);
  if (e.key === "ArrowLeft")
    pilih((terpilih + produk.length - 1) % produk.length);
});

// Latar bergerak sedikit mengikuti kursor
addEventListener("pointermove", (e) => {
  const x = (e.clientX / innerWidth - 0.5) * -20;
  const y = (e.clientY / innerHeight - 0.5) * -20;
  $("pasir").style.transform = `translate(${x}px,${y}px)`;
});

// ===== 5. GAMBAR PASIR BERGELOMBANG =====
function gambarPasir() {
  const c = $("pasir"),
    ctx = c.getContext("2d");
  const W = (c.width = 800);
  const H = (c.height = Math.round((800 * innerHeight) / innerWidth));
  const data = ctx.createImageData(W, H);

  const tinggi = (x, y) => {
    const t =
      (x * 0.55 + y) * 0.085 +
      Math.sin(x * 0.012 + y * 0.006) * 2.2 +
      Math.sin(y * 0.021) * 1.5;
    return Math.sin(t + Math.sin(t) * 0.5);
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const cahaya = (tinggi(x, y) - tinggi(x + 4, y + 4)) * 22;
      const butir = Math.random() * 10 - 5;
      const n = 226 + cahaya + butir;
      data.data.set([n, n - 3, n + 4, 255], (y * W + x) * 4);
    }
  }
  ctx.putImageData(data, 0, 0);
}

addEventListener("resize", atur);
atur();
setTimeout(mulai, 2500);
