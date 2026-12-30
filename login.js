let modeDaftar = false;
const akunAsli = tampilAkun;
const prosesAsli = prosesAkun;

const gelombang = `<svg viewBox="0 0 390 220" preserveAspectRatio="none">
  <path d="M0 70C90 10 180 120 390 30V220H0Z" fill="#cfcbe0"/>
  <path d="M0 110C110 40 220 160 390 70V220H0Z" fill="#e8e5ea"/>
  <path d="M0 150C120 90 230 190 390 115V220H0Z" fill="#f6f5f8"/>
  <path d="M0 190C130 140 250 220 390 165V220H0Z" fill="#fff"/></svg>`;

// Ganti tampilan login, halaman akun setelah masuk tetap sama
tampilAkun = () => {
  kotak.classList.toggle("mode-login", !saya);
  if (saya) return akunAsli();
  $("akunBtn").querySelector("span").textContent = "Masuk";

  kotak.innerHTML = `<div class="lg">
    <div class="atas">${gelombang}
      <button class="x" data-aksi="tutup" aria-label="Tutup">×</button>
      <div class="judul"><h2>${modeDaftar ? "Buat Akun" : "Selamat Datang"}</h2>
      <small>${modeDaftar ? "Daftar untuk mulai belanja" : "Lanjutkan belanja Anda"}</small></div>
    </div>
    <form id="formAkun">
      <input id="fNama" placeholder="✉  Email atau nama pengguna" autocomplete="username" required>
      <input id="fSandi" type="password" placeholder="🔒  Kata sandi (min. 6 karakter)" minlength="6" required>
      <div class="lupa"><a data-info="Hubungi pemilik toko untuk reset sandi">Lupa sandi?</a></div>
      <p id="pesan"></p>
      <button class="besar gelap" value="${modeDaftar ? "daftar" : "masuk"}">${modeDaftar ? "Daftar" : "Login"}</button>
      <button type="button" class="besar" id="faceId">☺ Lanjut dengan Face ID (simulasi)</button>
      <div class="sosial">${["Google", "Facebook", "Apple"]
        .map(
          (n) =>
            `<button type="button" data-info="Login ${n} belum terhubung">${n}</button>`,
        )
        .join("")}</div>
      <div class="bawah">${modeDaftar ? "Sudah punya akun?" : "Baru di sini?"}
        <button type="button" class="tautan" id="gantiMode">${modeDaftar ? "Login" : "Daftar"}</button></div>
    </form></div>`;

  $("gantiMode").onclick = () => {
    modeDaftar = !modeDaftar;
    tampilAkun();
  };
  $("faceId").onclick = faceId;
  kotak
    .querySelectorAll("[data-info]")
    .forEach(
      (el) => (el.onclick = () => ($("pesan").textContent = el.dataset.info)),
    );
  $("formAkun").onsubmit = async (e) => {
    await prosesAsli(e);
    if (!saya) return;
    simpan("terakhir", saya.nama);
    kotak.close();
    berhasil(buatLayar());
  };
};

// ===== ANIMASI =====
function buatLayar() {
  const layar = document.createElement("div");
  layar.id = "layar";
  document.body.appendChild(layar);
  return layar;
}
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function faceId() {
  const target = akun.find((a) => a.nama === baca("terakhir", ""));
  if (!target)
    return ($("pesan").textContent = "Login dengan kata sandi dulu satu kali");

  kotak.close();
  const layar = buatLayar();
  layar.innerHTML = `<div class="pindai">
    <svg viewBox="0 0 140 140" fill="none" stroke="#fff" stroke-width="1.5">
      <path d="M10 35V10h25M105 10h25v25M130 105v25h-25M35 130H10v-25" stroke="#7fe0a0" stroke-width="5"/>
      <path d="M70 25C45 25 37 45 40 68s15 48 30 48 27-25 30-48-5-43-30-43Z"/>
      <path d="M50 58q8-6 15 0M75 58q7-6 15 0M70 60v24h-6M56 96q14 9 28 0"/>
      <path class="garis" d="M25 20h90" stroke="#7fe0a0"/>
    </svg><div>Memindai...</div><button>Batal</button></div>`;

  let batal = false;
  layar.querySelector("button").onclick = () => {
    batal = true;
    layar.remove();
  };
  await tunggu(2200);
  if (batal) return;

  saya = target;
  simpan("masuk", saya.nama);
  berhasil(layar);
}

async function berhasil(layar) {
  $("akunBtn").querySelector("span").textContent = saya.nama;

  layar.innerHTML = `<div class="pindai">
    <svg viewBox="0 0 140 140" fill="none" stroke="#7fe0a0" stroke-width="7" stroke-linecap="round">
      <path class="centangAnim" d="M70 15a55 55 0 1 1-.1 0M45 72l18 18 34-36"/>
    </svg><div>Berhasil masuk</div></div>`;
  await tunggu(1300);

  layar.className = "penuh";
  const lengkung = ["#1d1c22", "#6b62c9", "#9d97bd", "#cfcbe0", "#fff"]
    .map(
      (warna, i) =>
        `<circle cx="100" cy="100" r="${90 - i * 15}" stroke="${warna}" stroke-dasharray="${(90 - i * 15) * 4} 999" transform="rotate(${i * 55} 100 100)"/>`,
    )
    .join("");
  layar.innerHTML = `<svg class="pusaran" viewBox="0 0 200 200" fill="none" stroke-width="9" stroke-linecap="round">${lengkung}</svg>`;
  await tunggu(1200);

  layar.innerHTML = `<div class="logo"><svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill="#1d1c22"/>
    <path d="M3 58C30 30 65 80 97 40" fill="none" stroke="#e8e5ea" stroke-width="8"/>
  </svg>NIR</div>`;
  await tunggu(1500);

  layar.style.opacity = 0;
  await tunggu(500);
  layar.remove();
  notif("Selamat datang, " + saya.nama);
}
