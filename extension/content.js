(async () => {
  const hal = {
    title: document.title,
    text: (document.body?.innerText || "").slice(0, 4000),
    password: !!document.querySelector('input[type="password"]'),
    formHosts: [...new Set([...document.forms].map((f) => {
      try { return new URL(f.getAttribute("action") || "", location.href).host; } catch { return ""; }
    }))],
  };
  const awal = await chrome.runtime.sendMessage({ tipe: "cek", hal });
  if (!awal?.periksa) return;

  // Tahan halaman selama LLM bekerja supaya pengguna tidak sempat mengetik
  const tirai = document.createElement("div");
  tirai.textContent = "Memeriksa keamanan halaman...";
  tirai.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#111;color:#fff;font:20px sans-serif;display:flex;align-items:center;justify-content:center";
  const tahan = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  document.activeElement?.blur();
  addEventListener("keydown", tahan, true);
  document.documentElement.append(tirai);
  try {
    await chrome.runtime.sendMessage({ tipe: "analisis", hal });
  } finally {
    removeEventListener("keydown", tahan, true);
    tirai.remove();
  }
})();
