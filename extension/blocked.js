const q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const url = q.get("url");
$("url").textContent = url;

function tampilkan({ alasan, sumber, skor }) {
  $("alasan").textContent = sumber === "llm" ? alasan : "LLM tidak tersedia. Diblokir berdasarkan model Naive Bayes saja.";
  $("detail").textContent = `Skor Naive Bayes: ${skor}`;
}

if (q.get("sumber")) {
  tampilkan(Object.fromEntries(q)); // isi halaman sudah dianalisis
} else {
  $("detail").textContent = `Skor Naive Bayes: ${q.get("skor")}`;
  chrome.runtime.sendMessage({ tipe: "analisisUrl", url }).then((hasil) => {
    if (hasil) tampilkan(hasil);
    else $("alasan").textContent = "Server tidak merespons, analisis LLM gagal.";
  });
}
$("keluar").onclick = () => chrome.runtime.sendMessage({ tipe: "keluar" });
$("lanjut").onclick = () => chrome.runtime.sendMessage({ tipe: "lanjut", url });
