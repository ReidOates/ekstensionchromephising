"""Tes logika keputusan tanpa memanggil LLM asli: python test_server.py"""
import server as s

s.tanya_llm = lambda hal: {"phishing": True, "alasan": "tes"}
jahat = {"url": "http://klaim-hadiah-dana.top/login.php"}
assert s.analisis(jahat)["blokir"] and s.analisis(jahat)["sumber"] == "llm"
assert not s.analisis({"url": "https://www.google.com/", "password": True})["blokir"]  # allowlist
assert not s.dipercaya("https://sites.google.com/x")
assert not s.dipercaya("https://google.com.jahat.top/")
assert not s.dipercaya("https://google.com@jahat.top/")


def gagal(hal):
    raise OSError("offline")


s.tanya_llm = gagal
s.cache.clear()
assert s.analisis(jahat)["blokir"]  # LLM mati, skor NB tinggi: tetap blokir
assert not s.analisis({"url": "https://youtube.example/", "password": False})["blokir"] or s.skor_nb("https://youtube.example/") >= s.AMBANG
print("semua tes lolos")
