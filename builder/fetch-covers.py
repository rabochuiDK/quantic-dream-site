import os
import urllib.request

OUT = r"C:\Users\Admin\Desktop\Личный проект\quantic-dream-project\builder\theme\original\images"
os.makedirs(OUT, exist_ok=True)

GAMES = [
    ("1222140", "detroit"),
    ("960910", "heavyrain"),
    ("960990", "beyond"),
    ("312840", "fahrenheit"),
    ("1975440", "underwaves"),
]

for app_id, slug in GAMES:
    url = f"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/{app_id}/header.jpg"
    dest = os.path.join(OUT, slug + ".jpg")
    if os.path.exists(dest) and os.path.getsize(dest) > 10000:
        print("уже есть", slug, os.path.getsize(dest))
        continue
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r, open(dest, "wb") as f:
            f.write(r.read())
        print("скачано", slug, os.path.getsize(dest))
    except Exception as e:
        print("ОШИБКА", slug, e)
