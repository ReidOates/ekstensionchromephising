import re

def bersihkan(url: str) -> str:
    """Buang skema dan 'www.' supaya model tidak menebak dari format penulisan."""
    url = re.sub(r"^[a-z][a-z0-9+.-]*://", "", url.strip(), flags=re.I)
    url = re.sub(r"^www\.", "", url, flags=re.I)
    return url.rstrip("/").lower()
