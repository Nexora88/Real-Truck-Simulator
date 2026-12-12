#!/usr/bin/env python3
"""Build an attribution-preserving OSM road extract and a connected Istanbul–Ankara route."""
import heapq
import json
import math
import time
import urllib.parse
import urllib.request
from collections import defaultdict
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
CLASS_COST = {
    "motorway": 1.00, "motorway_link": 1.12,
    "trunk": 1.05, "trunk_link": 1.16,
    "primary": 1.18, "primary_link": 1.28,
    "secondary": 1.48, "secondary_link": 1.58,
    "tertiary": 1.85,
}


def distance_m(a, b):
    lon1, lat1 = map(math.radians, a)
    lon2, lat2 = map(math.radians, b)
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 6_371_000 * 2 * math.asin(math.sqrt(h))


last_error = None
for endpoint in ENDPOINTS:
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                endpoint,
                data=urllib.parse.urlencode({"data": QUERY}).encode(),
                headers={"User-Agent": "RealTruckSimulator/0.3 (OpenStreetMap data build)"},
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
graph = defaultdict(list)
for way in raw["elements"]:
    if way["type"] != "way":
        continue
    tags = way.get("tags", {})
    road_class = tags.get("highway", "")
    node_ids = [n for n in way.get("nodes", []) if n in nodes]
    points = [nodes[n] for n in node_ids]
    if len(points) < 2:
        continue
    roads.append({
        "id": way["id"],
        "class": road_class,
        "name": tags.get("name", tags.get("ref", "")),
        "lanes": tags.get("lanes", ""),
        "surface": tags.get("surface", ""),
        "oneway": tags.get("oneway", "no"),
        "points": points,
    })
    if tags.get("access") == "private" or tags.get("motor_vehicle") == "no":
        continue
    factor = CLASS_COST.get(road_class, 2.0)
    oneway = tags.get("oneway", "").lower() in {"yes", "1", "true"}
    reverse = tags.get("oneway", "").lower() == "-1"
    pairs = zip(node_ids, node_ids[1:])
    for a, b in pairs:
        weight = distance_m(nodes[a], nodes[b]) * factor
        if reverse:
            graph[b].append((a, weight, road_class))
        else:
            graph[a].append((b, weight, road_class))
            if not oneway:
                graph[b].append((a, weight, road_class))

if len(roads) < 100:
    raise SystemExit(f"OSM extract unexpectedly small: {len(roads)} road segments")


def nearest_node(target):
    lon, lat = target
    return min(nodes, key=lambda node_id: (nodes[node_id][0] - lon) ** 2 * math.cos(math.radians(lat)) ** 2
               + (nodes[node_id][1] - lat) ** 2)


start = nearest_node((28.9784, 41.0082))  # İstanbul
goal = nearest_node((32.8597, 39.9334))   # Ankara
queue = [(0.0, start)]
costs = {start: 0.0}
previous = {}
previous_class = {}
while queue:
    cost, node = heapq.heappop(queue)
    if cost != costs.get(node):
        continue
    if node == goal:
        break
    for neighbor, weight, road_class in graph.get(node, ()):
        candidate = cost + weight
        if candidate < costs.get(neighbor, float("inf")):
            costs[neighbor] = candidate
            previous[neighbor] = node
            previous_class[neighbor] = road_class
            heapq.heappush(queue, (candidate, neighbor))

if goal not in costs:
    raise SystemExit("No connected drivable OSM route found between Istanbul and Ankara")

route_ids = [goal]
while route_ids[-1] != start:
    route_ids.append(previous[route_ids[-1]])
route_ids.reverse()
route_points = [nodes[node_id] for node_id in route_ids]
route_classes = [previous_class[node_id] for node_id in route_ids[1:]]
route_distance = sum(distance_m(a, b) for a, b in zip(route_points, route_points[1:]))
route = {
    "name": "İstanbul → Ankara",
    "distance_m": round(route_distance),
    "points": route_points,
    "classes": route_classes,
}
print(f"Built drivable Istanbul–Ankara path: {len(route_points)} nodes, {route_distance / 1000:.1f} km")

out = Path("assets/turkey-roads.json")
out.parent.mkdir(parents=True, exist_ok=True)
payload = {
    "source": "© OpenStreetMap contributors",
    "license": "ODbL-1.0",
    "bbox": BBOX,
    "region": ["İstanbul", "Kocaeli", "Sakarya", "Düzce", "Bolu", "Ankara"],
    "route": route,
    "roads": roads,
}
out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Wrote {len(roads)} OSM road ways to {out} ({out.stat().st_size:,} bytes)")
