const SERVER = "http://127.0.0.1:8765";

// lolosUrl: URL dinyatakan aman oleh LLM, isi halaman tetap diperiksa
// izin: pengguna memaksa membuka, tidak diperiksa lagi
async function daftar(nama) {
  return (await chrome.storage.session.get(nama))[nama] || [];
}

async function catat(nama, url) {
  await chrome.storage.session.set({ [nama]: [...(await daftar(nama)), url] });
}

async function tanyaServer(jalur, hal) {
  try {
    const res = await fetch(`${SERVER}/${jalur}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hal),
    });
    if (!res.ok) throw new Error(`server ${res.status}`);
    chrome.action.setBadgeText({ text: "" });
    return await res.json();
  } catch (e) {
    console.warn(e);
    chrome.action.setBadgeText({ text: "OFF" }); // server mati: tidak ada perlindungan
    return null;
  }
}

const halamanMerah = (tabId, data) =>
  chrome.tabs.update(tabId, { url: chrome.runtime.getURL(`blocked.html?${new URLSearchParams(data)}`) });

// Periksa alamat saat link baru dibuka, sebelum halaman sempat dipakai
chrome.webNavigation.onBeforeNavigate.addListener(async ({ tabId, frameId, url }) => {
  if (frameId !== 0 || !/^https?:/.test(url)) return;
  if ((await daftar("izin")).includes(url) || (await daftar("lolosUrl")).includes(url)) return;
  const hasil = await tanyaServer("cek", { url });
  if (hasil?.periksa) await halamanMerah(tabId, { url, skor: hasil.skor });
});

async function tangani(pesan, sender) {
  const tabId = sender.tab.id;
  if (pesan.tipe === "analisisUrl") {
    const hasil = await tanyaServer("analisis", { url: pesan.url });
    if (hasil && !hasil.blokir && hasil.sumber === "llm") {
      await catat("lolosUrl", pesan.url);
      await chrome.tabs.update(tabId, { url: pesan.url });
    }
    return hasil;
  }
  if (pesan.tipe === "lanjut") {
    if (!/^https?:/.test(pesan.url)) return;
    await catat("izin", new URL(pesan.url).href);
    return chrome.tabs.update(tabId, { url: pesan.url });
  }
  if (pesan.tipe === "keluar") return chrome.tabs.update(tabId, { url: "chrome://newtab" });

  // Dari content.js: URL diambil dari browser, bukan dari isi halaman
  const url = sender.tab.url;
  if ((await daftar("izin")).includes(url)) return { periksa: false };
  const hasil = await tanyaServer(pesan.tipe, { ...pesan.hal, url });
  if (hasil?.blokir) {
    await halamanMerah(tabId, { url, skor: hasil.skor, sumber: hasil.sumber, alasan: hasil.alasan });
  }
  return hasil;
}

chrome.runtime.onMessage.addListener((pesan, sender, balas) => {
  tangani(pesan, sender).then(balas);
  return true;
});
