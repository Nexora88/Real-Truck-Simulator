#!/usr/bin/env python3
"""Build a compact, attribution-preserving OSM road extract for the playable Marmara–Central Anatolia corridor."""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

BBOX = "39.60,28.40,41.50,33.20"
QUERY = f"""[out:json][timeout:120];
(
  way["highway"~"motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary"]({BBOX});
);
out body;
>;
out skel qt;"""
ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
last_error = None
for endpoint in ENDPOINTS:
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                endpoint,
                data=urllib.parse.urlencode({"data": QUERY}).encode(),
                headers={"User-Agent": "RealTruckSimulator/0.2 (OpenStreetMap data build)"},
            )
            with urllib.request.urlopen(req, timeout=180) as response:
                raw = json.load(response)
            break
        except Exception as exc:
            last_error = exc
            time.sleep(4 * (attempt + 1))
    else:
        continue
    break
else:
    raise SystemExit(f"Unable to download OSM road extract: {last_error}")

nodes = {e["id"]: (e["lon"], e["lat"]) for e in raw["elements"] if e["type"] == "node"}
roads = []
for way in raw["elements"]:
    if way["type"] != "way":
        continue
    tags = way.get("tags", {})
    points = [nodes[n] for n in way.get("nodes", []) if n in nodes]
    if len(points) < 2:
        continue
    roads.append({
        "id": way["id"],
        "class": tags.get("highway", "road"),
        "name": tags.get("name", tags.get("ref", "")),
        "lanes": tags.get("lanes", ""),
        "surface": tags.get("surface", ""),
        "points": points,
    })

if len(roads) < 100:
    raise SystemExit(f"OSM extract unexpectedly small: {len(roads)} road segments")

out = Path("assets/turkey-roads.json")
out.parent.mkdir(parents=True, exist_ok=True)
payload = {
    "source": "© OpenStreetMap contributors",
    "license": "ODbL-1.0",
    "bbox": BBOX,
    "region": ["İstanbul", "Kocaeli", "Sakarya", "Düzce", "Bolu", "Ankara"],
    "roads": roads,
}
out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Wrote {len(roads)} OSM road ways to {out} ({out.stat().st_size:,} bytes)")
