import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.morphology import skeletonize, remove_small_objects
src, out, S = sys.argv[1], sys.argv[2], 2
im = Image.open(src).convert('RGBA')
im = im.resize((im.width*S, im.height*S), Image.LANCZOS)
a = np.array(im).astype(float)
lum = a[..., :3].max(2); al = a[..., 3]
ink = (lum < 70) & (al > 140)
ink = nd.binary_closing(ink, iterations=1)
ink = remove_small_objects(ink, max_size=20)
dist = nd.distance_transform_edt(ink)
sk = skeletonize(ink)
H, W = sk.shape
pts = set(zip(*np.nonzero(sk)))
N8 = [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def nb(p): return [(p[0]+dy, p[1]+dx) for dy, dx in N8 if (p[0]+dy, p[1]+dx) in pts]
deg = {p: len(nb(p)) for p in pts}
nodes = {p for p in pts if deg[p] != 2}
visited_edges = set(); paths = []
def ek(a, b): return (a, b) if a < b else (b, a)
for n in nodes:
    for m in nb(n):
        if ek(n, m) in visited_edges: continue
        path = [n, m]; visited_edges.add(ek(n, m)); prev, cur = n, m
        while cur not in nodes:
            nxt = [q for q in nb(cur) if q != prev and ek(cur, q) not in visited_edges]
            if not nxt: break
            visited_edges.add(ek(cur, nxt[0])); prev, cur = cur, nxt[0]; path.append(cur)
        paths.append(path)
# closed loops without nodes
rest = pts - {p for pa in paths for p in pa}
while rest:
    s = rest.pop(); path = [s]; prev = None; cur = s
    while True:
        nxt = [q for q in nb(cur) if q != prev and q in rest]
        if not nxt: break
        prev, cur = cur, nxt[0]; rest.discard(cur); path.append(cur)
    path.append(s); paths.append(path)
# drop short spurs ending in an endpoint
paths = [p for p in paths if len(p) >= 8 or not (deg[p[0]] == 1 or deg[p[-1]] == 1)]
paths = [p for p in paths if len(p) >= 3]
def rdp(P, eps):
    if len(P) < 3: return P
    A, B = np.array(P[0], float), np.array(P[-1], float); d = B - A; L = np.hypot(*d) or 1
    ds = [abs(d[1]*(q[0]-A[0]) - d[0]*(q[1]-A[1]))/L if np.hypot(*d) else np.hypot(q[0]-A[0], q[1]-A[1]) for q in P]
    i = int(np.argmax(ds))
    if ds[i] > eps: return rdp(P[:i+1], eps)[:-1] + rdp(P[i:], eps)
    return [P[0], P[-1]]
# chain paths: greedy, prefer continuing from current end
def length(p): return sum(np.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]) for i in range(1, len(p)))
remaining = sorted(paths, key=length, reverse=True)
order = []; cur = None
# start at the top-left-most point of the longest path (outline)
first = remaining.pop(0); order.append(first); cur = first[-1]
while remaining:
    best = None
    for i, p in enumerate(remaining):
        for rev in (False, True):
            s = p[-1] if rev else p[0]
            d = np.hypot(s[0]-cur[0], s[1]-cur[1]) - min(length(p), 200) * 0.15
            if best is None or d < best[0]: best = (d, i, rev)
    _, i, rev = best; p = remaining.pop(i)
    if rev: p = p[::-1]
    order.append(p); cur = p[-1]
strokes = []
for p in order:
    q = rdp(p, 0.7)
    strokes.append([[int(x), int(y), round(float(dist[y, x])*2, 1)] for y, x in q])
# merge strokes that continue exactly (pen stays down)
merged = [strokes[0]]
for s in strokes[1:]:
    e = merged[-1][-1]
    if abs(s[0][0]-e[0]) + abs(s[0][1]-e[1]) <= 3: merged[-1] += s[1:]
    else: merged.append(s)
json.dump({'w': W, 'h': H, 'strokes': merged}, open(out, 'w'), separators=(',', ':'))
print(len(paths), len(merged), sum(len(s) for s in merged), W, H)
