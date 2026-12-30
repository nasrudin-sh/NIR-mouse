// Ikon di pojok kanan atas memakai foto profil jika ada
function perbaruiFoto() {
  const tombol = $('akunBtn');
  tombol.firstChild.remove();
  if (saya?.foto) {
    const img = new Image();
    img.src = saya.foto;
    img.alt = 'Profil';
    tombol.prepend(img);
  } else tombol.prepend('👤 ');
}

const akunSebelumProfil = tampilAkun;
tampilAkun = () => {
  akunSebelumProfil();
  perbaruiFoto();
  if (!saya) return;
  kotak.querySelector('header').insertAdjacentHTML('afterend',
    '<p><button id="bukaProfil">Data diri & foto</button></p>');
  $('bukaProfil').onclick = halamanProfil;
};

const berhasilAsli = berhasil;
berhasil = layar => { perbaruiFoto(); return berhasilAsli(layar); };

// Perkecil foto agar muat disimpan di browser
async function kecilkan(file) {
  const gambar = await createImageBitmap(file);
  const sisi = Math.min(gambar.width, gambar.height);
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  c.getContext('2d').drawImage(gambar,
    (gambar.width - sisi) / 2, (gambar.height - sisi) / 2, sisi, sisi, 0, 0, 200, 200);
  return c.toDataURL('image/jpeg', .85);
}

function halamanProfil() {
  let foto = saya.foto || '';
  kotak.innerHTML = `
    <header><h2>Data Diri</h2><button id="kembaliAkun">Kembali</button></header>
    <form id="formProfil" class="profil">
      <img class="avatar" id="pratinjau" alt="" ${foto ? `src="${foto}"` : ''}>
      <label class="unggah">Ganti foto<input type="file" id="pFoto" accept="image/*" hidden></label>
      <label>Nama lengkap<input id="pLengkap" value="${aman(saya.lengkap || '')}" autocomplete="name"></label>
      <label>Email<input id="pEmail" type="email" value="${aman(saya.email || '')}" autocomplete="email"></label>
      <label>Nomor HP<input id="pHp" type="tel" pattern="\\+?[0-9 \\-]{9,16}" title="9–16 angka" value="${aman(saya.hp || '')}" autocomplete="tel"></label>
      <button class="gelap">Simpan</button>
    </form>`;

  $('kembaliAkun').onclick = tampilAkun;
  $('pFoto').onchange = async e => {
    if (!e.target.files[0]) return;
    try {
      foto = await kecilkan(e.target.files[0]);
      $('pratinjau').src = foto;
    } catch { notif('File itu bukan gambar yang didukung'); }
  };
  $('formProfil').onsubmit = e => {
    e.preventDefault();
    Object.assign(saya, {
      foto,
      lengkap: $('pLengkap').value.trim(),
      email: $('pEmail').value.trim(),
      hp: $('pHp').value.trim()
    });
    simpan('akun', akun);
    tampilAkun();
    notif('Data diri tersimpan');
  };
}

perbaruiFoto();
