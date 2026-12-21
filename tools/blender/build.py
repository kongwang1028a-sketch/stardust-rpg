"""Texture the Hunyuan3D white mesh by projecting the 2D design sheet, skin it with a
simple rule-based rig, and render 8-direction sprites.

Usage: python3 build.py OUT_DIR [--preview]
"""
import math, os, sys
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

OUT = sys.argv[1]; PREVIEW = '--preview' in sys.argv
os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
V0 = np.load(os.path.join(HERE, 'V2.npy')).astype(np.float64)
F0 = np.load(os.path.join(HERE, 'F2.npy')).astype(np.int64)
SP = '/home/claude/sp'

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ------------------------------------------------------------------ mesh
me = bpy.data.meshes.new('body')
me.vertices.add(len(V0)); me.vertices.foreach_set('co', V0.astype(np.float32).ravel())
me.loops.add(F0.size); me.loops.foreach_set('vertex_index', F0.astype(np.int32).ravel())
me.polygons.add(len(F0))
me.polygons.foreach_set('loop_start', (np.arange(len(F0)) * 3).astype(np.int32))
me.polygons.foreach_set('loop_total', np.full(len(F0), 3, np.int32))
me.update(calc_edges=True); me.validate()
me.polygons.foreach_set('use_smooth', np.ones(len(F0), bool))
body = bpy.data.objects.new('body', me); sc.collection.objects.link(body)
bpy.context.view_layer.update()
N = np.zeros(len(V0) * 3, np.float32); me.vertex_normals.foreach_get('vector', N); N = N.reshape(-1, 3)

def sstep_np(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# drop small floating fragments
import scipy.sparse as sps, scipy.sparse.csgraph as csg
_E = np.concatenate([F0[:, [0, 1]], F0[:, [1, 2]]])
_G = sps.coo_matrix((np.ones(len(_E)), (_E[:, 0], _E[:, 1])), shape=(len(V0), len(V0)))
_n, _lab = csg.connected_components(_G, directed=False)
_cnt = np.bincount(_lab); _bad = _cnt[_lab] < 800
print('fragments removed', int((_cnt < 800).sum()), 'verts', int(_bad.sum()))
_fbad = _bad[F0].any(1)
if _bad.any():
    keep = ~_bad; remap = -np.ones(len(V0), int); remap[keep] = np.arange(keep.sum())
    F0 = remap[F0[~_fbad]]; V0 = V0[keep]
    me2 = bpy.data.meshes.new('body2'); me2.vertices.add(len(V0)); me2.vertices.foreach_set('co', V0.astype(np.float32).ravel())
    me2.loops.add(F0.size); me2.loops.foreach_set('vertex_index', F0.astype(np.int32).ravel()); me2.polygons.add(len(F0))
    me2.polygons.foreach_set('loop_start', (np.arange(len(F0)) * 3).astype(np.int32)); me2.polygons.foreach_set('loop_total', np.full(len(F0), 3, np.int32))
    me2.update(calc_edges=True); me2.validate(); me2.polygons.foreach_set('use_smooth', np.ones(len(F0), bool))
    body.data = me2; me = me2; bpy.context.view_layer.update()
    N = np.zeros(len(V0) * 3, np.float32); me.vertex_normals.foreach_get('vector', N); N = N.reshape(-1, 3)
# ------------------------------------------------------------------ projection texturing
import cv2
def load(k):
    a = np.asarray(Image.open(f'{SP}/{k}.png').convert('RGBA')).astype(np.float32) / 255
    m = (a[:, :, 3] > 0.5).astype(np.uint8)
    a[:, :, 3] = cv2.erode(m, np.ones((11, 11), np.uint8)).astype(np.float32)
    return a
IMG = {'front': load('0'), 'side': load('1'), 'back': load('2')}
HEADC = {'front': 243, 'side': 216, 'back': 152}          # head centre column in each drawing
H_MODEL = 2.15
hd = V0[V0[:, 2] > 1.4]
HEAD_X = (hd[:, 0].min() + hd[:, 0].max()) / 2
HEAD_Y = (hd[:, 1].min() + hd[:, 1].max()) / 2

def sample(view, u_model, z):
    a = IMG[view]; h, w = a.shape[:2]; k = h / H_MODEL
    px = HEADC[view] + u_model * k
    py = (H_MODEL - z) * k
    xi = np.clip(np.round(px).astype(int), 0, w - 1); yi = np.clip(np.round(py).astype(int), 0, h - 1)
    inside = (px >= 0) & (px < w) & (py >= 0) & (py < h)
    c = a[yi, xi]; c[~inside, 3] = 0
    return c

dg = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(body, dg)
def visible(dirv):
    d = Vector(dirv); vis = np.zeros(len(V0), bool)
    P = V0 + N * 0.004
    for i, p in enumerate(P):
        hit = bvh.ray_cast(Vector(p), d, 5.0)
        vis[i] = hit[0] is None
    return vis
views = {
    #       camera direction (vertex->camera), normal weight, image, horizontal model coord
    'front': ((0, -1, 0), np.clip(-N[:, 1], 0, 1), 'front', V0[:, 0] - HEAD_X),
    'back':  ((0, 1, 0),  np.clip(N[:, 1], 0, 1),  'back',  -(V0[:, 0] - HEAD_X)),
    'left':  ((1, 0, 0),  np.clip(N[:, 0], 0, 1),  'side',  V0[:, 1] - HEAD_Y),      # drawing faces left: front (-Y) on the left
    'right': ((-1, 0, 0), np.clip(-N[:, 0], 0, 1), 'side',  -(V0[:, 1] - HEAD_Y)),   # mirrored
}
acc = np.zeros((len(V0), 3)); wsum = np.zeros(len(V0))
fallback = sample('front', V0[:, 0] - HEAD_X, V0[:, 2])
for name, (d, nw, img, u) in views.items():
    vis = visible(d)
    c = sample(img, u, V0[:, 2])
    w = (nw ** 2) * vis * (c[:, 3] > 0.5)
    if name in ('left', 'right'):
        w *= 0.8
    acc += c[:, :3] * w[:, None]; wsum += w
    print('projected', name, int(vis.sum()), flush=True)
col = np.where(wsum[:, None] > 1e-4, acc / np.maximum(wsum, 1e-6)[:, None], fallback[:, :3])
# fill vertices nobody saw (inner thighs, under the chin) from neighbours: a few smoothing passes over edges
seen = wsum > 1e-4
E = np.concatenate([F0[:, [0, 1]], F0[:, [1, 2]], F0[:, [2, 0]]])
for _ in range(30):
    if seen.all():
        break
    s = np.zeros((len(V0), 3)); n = np.zeros(len(V0))
    m = seen[E[:, 0]]; np.add.at(s, E[m, 1], col[E[m, 0]]); np.add.at(n, E[m, 1], 1)
    m = seen[E[:, 1]]; np.add.at(s, E[m, 0], col[E[m, 1]]); np.add.at(n, E[m, 0], 1)
    new = (~seen) & (n > 0)
    col[new] = s[new] / n[new, None]; seen |= new
hair = np.array([0.96, 0.78, 0.36])
crown = np.clip((N[:, 2] - 0.35) / 0.4, 0, 1) * sstep_np(V0[:, 2], 1.65, 1.8) * (1 - np.clip(wsum * 3, 0, 1) * 0.5)
col = col * (1 - crown[:, None] * 0.85) + hair * crown[:, None] * 0.85
attr = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
srgb2lin = lambda x: np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
rgba = np.concatenate([srgb2lin(col), np.ones((len(V0), 1))], 1).astype(np.float32)
attr.data.foreach_set('color', rgba.ravel())

mat = bpy.data.materials.new('paint'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputMaterial')
ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 0.82
tn = nt.nodes.new('ShaderNodeBsdfToon'); tn.inputs['Size'].default_value = 0.7; tn.inputs['Smooth'].default_value = 0.2
ad = nt.nodes.new('ShaderNodeAddShader')
nt.links.new(ca.outputs['Color'], em.inputs['Color']); nt.links.new(ca.outputs['Color'], tn.inputs['Color'])
nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(tn.outputs[0], ad.inputs[1])
nt.links.new(ad.outputs[0], o.inputs['Surface'])
body.data.materials.append(mat)

# ------------------------------------------------------------------ sword (the generated blade was removed)
def toon(name, hexc, amb=0.4, spec=0.0):
    h = hexc.lstrip('#'); rgb = srgb2lin(np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]))
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    out = t.nodes.new('ShaderNodeOutputMaterial'); b = t.nodes.new('ShaderNodeBsdfToon')
    b.inputs['Color'].default_value = (*rgb, 1); b.inputs['Size'].default_value = 0.6; b.inputs['Smooth'].default_value = 0.1
    e = t.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*rgb, 1); e.inputs['Strength'].default_value = amb
    a = t.nodes.new('ShaderNodeAddShader'); t.links.new(b.outputs[0], a.inputs[0]); t.links.new(e.outputs[0], a.inputs[1])
    t.links.new(a.outputs[0], out.inputs['Surface']); return m
MS = {'blade': toon('blade', '#e3e9f0', 0.55), 'gold': toon('gold', '#e2a92a', 0.45), 'gem': toon('gem', '#2f7ff0', 0.7), 'grip': toon('grip', '#7a4a2a')}
sword = bpy.data.objects.new('sword', None); sc.collection.objects.link(sword)
def part(kind, m, loc, scale, **kw):
    {'cube': bpy.ops.mesh.primitive_cube_add, 'cone': bpy.ops.mesh.primitive_cone_add,
     'sphere': bpy.ops.mesh.primitive_uv_sphere_add, 'cyl': bpy.ops.mesh.primitive_cylinder_add}[kind](**kw)
    ob = bpy.context.active_object; ob.location = loc; ob.scale = scale; ob.data.materials.append(MS[m]); ob.parent = sword
    return ob
part('cube', 'gold', (0, 0, 0.0), (0.12, 0.035, 0.025))
part('sphere', 'gem', (0, -0.035, 0.0), (0.03, 0.02, 0.03))
part('cube', 'blade', (0, 0, -0.36), (0.05, 0.012, 0.33))
part('cone', 'blade', (0, 0, -0.73), (0.05, 0.012, 0.05), vertices=4, radius1=1.41, depth=2, rotation=(math.pi, 0, 0))
GUARD = np.array([-0.47, -0.17, 0.74])      # where the generated guard sits
BLADE_DIR = Vector((-0.45, -0.18, -0.87)).normalized()   # down and out, like the drawing
SWORD_REST_Q = Vector((0, 0, -1)).rotation_difference(BLADE_DIR)

# ------------------------------------------------------------------ rule-based skinning
def sstep(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
X, Y, Z = V0[:, 0], V0[:, 1], V0[:, 2]
LEG_SPLIT = 0.035
w_head = sstep(Z, 1.28, 1.42)
leg = (1 - sstep(Z, 0.48, 0.66))
w_legR = leg * (X < LEG_SPLIT)          # character right = -X
w_legL = leg * (X >= LEG_SPLIT)
armzone = sstep(Z, 0.55, 0.62) * (1 - sstep(Z, 1.2, 1.3))
w_armR = armzone * sstep(-X, 0.27, 0.34)
w_armL = armzone * sstep(X, 0.31, 0.38)
w_torso = np.clip(1 - w_head - w_legR - w_legL - w_armR - w_armL, 0, 1)
W = np.stack([w_torso, w_head, w_armR, w_armL, w_legR, w_legL], 1)
W /= W.sum(1, keepdims=True)
PIV = {'hip': np.array([0.04, -0.02, 0.6]), 'head': np.array([0.02, 0.0, 1.33]),
       'armR': np.array([-0.3, -0.02, 1.18]), 'armL': np.array([0.33, -0.02, 1.18]),
       'legR': np.array([-0.17, -0.03, 0.58]), 'legL': np.array([0.25, -0.03, 0.58])}

def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx
def M(R=np.eye(3), pivot=np.zeros(3), t=np.zeros(3)):
    T = np.eye(4); T[:3, :3] = R; T[:3, 3] = pivot - R @ pivot + t; return T

R_ = math.radians
def pose(kind, i):
    bob = 0.0; twist = 0.0; lean = 0.0; head = (0, 0, 0)
    arms = {'R': (R_(0), 0, 0), 'L': (0, 0, 0)}; legs = {'R': 0.0, 'L': 0.0}; sword_extra = 0.0
    if kind == 'idle':
        bob = -0.01 * i; head = (R_(2 * i), 0, 0)
    elif kind == 'walk':
        s = [1, 0, -1, 0][i]
        legs = {'R': R_(-26 * s), 'L': R_(26 * s)}
        arms = {'R': (R_(14 * s), 0, 0), 'L': (R_(-22 * s), 0, 0)}
        twist = R_(5 * s); bob = 0.025 if s == 0 else -0.005
    elif kind == 'attack':
        if i == 0:
            arms['R'] = (R_(-80), R_(-20), 0); twist = R_(-18); lean = R_(-4); legs = {'R': R_(10), 'L': R_(-10)}
        elif i == 1:
            arms['R'] = (R_(-35), R_(-10), 0); twist = R_(16); lean = R_(8); legs = {'R': R_(-18), 'L': R_(14)}; bob = -0.02
        else:
            arms['R'] = (R_(10), R_(15), 0); twist = R_(26); lean = R_(10); legs = {'R': R_(-20), 'L': R_(16)}; bob = -0.03
        arms['L'] = (R_(-10), 0, 0)
    elif kind == 'hurt':
        lean = R_(-10); head = (R_(-8), 0, 0); arms = {'R': (R_(15), 0, 0), 'L': (R_(15), 0, 0)}; legs = {'R': R_(-8), 'L': 0}
    Tt = M(rot(lean, 0, twist), PIV['hip'], np.array([0, 0, bob]))
    Th = Tt @ M(rot(*head), PIV['head'])
    TaR = Tt @ M(rot(*arms['R']), PIV['armR']); TaL = Tt @ M(rot(*arms['L']), PIV['armL'])
    Tlr = M(np.eye(3), np.zeros(3), np.array([0, 0, bob])) @ M(rot(legs['R']), PIV['legR'])
    Tll = M(np.eye(3), np.zeros(3), np.array([0, 0, bob])) @ M(rot(legs['L']), PIV['legL'])
    Ts = [Tt, Th, TaR, TaL, Tlr, Tll]
    P = np.concatenate([V0, np.ones((len(V0), 1))], 1)
    out = np.zeros((len(V0), 3))
    for k, T in enumerate(Ts):
        out += W[:, k:k + 1] * (P @ T.T)[:, :3]
    me.vertices.foreach_set('co', out.astype(np.float32).ravel()); me.update()
    # sword follows the right arm
    g = TaR @ np.append(GUARD, 1)
    sword.location = Vector(g[:3])
    from mathutils import Matrix
    sword.rotation_mode = 'QUATERNION'
    sword.rotation_quaternion = Matrix(TaR[:3, :3].tolist()).to_quaternion() @ SWORD_REST_Q

ANIMS = [('idle', 2), ('walk', 4), ('attack', 3), ('hurt', 1)]

# ------------------------------------------------------------------ camera / light / render
rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
body.parent = rig; sword.parent = rig
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
el = R_(26); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.6
z0 = (1.3 - 2.6 * 4 / 512) / math.cos(el); d = 20
cam.location = (0, -d * math.cos(el), z0 + d * math.sin(el)); cam.rotation_euler = (math.pi / 2 - el, 0, 0)
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 2.2; sun.rotation_euler = (R_(50), R_(-25), R_(-35))
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
for ob in sc.objects:
    if ob.type == 'MESH': ob.visible_shadow = False
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 1
sc.render.film_transparent = True
sc.render.resolution_x = 384 * 2; sc.render.resolution_y = 512 * 2
sc.view_settings.view_transform = 'Standard'
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'
vl = sc.view_layers[0]; vl.use_freestyle = True; fs = vl.freestyle_settings
ls = fs.linesets[0] if fs.linesets else fs.linesets.new('outer')
ls.select_by_visibility = True; ls.select_by_edge_types = True
for k in ('silhouette', 'border', 'crease', 'material_boundary', 'contour'):
    setattr(ls, 'select_' + k, False)
ls.select_external_contour = True
if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ink')
ls.linestyle.color = tuple(srgb2lin(np.array([0x4a, 0x2e, 0x1e]) / 255)); ls.linestyle.thickness = 3.0

if PREVIEW:
    jobs = [('idle', 0, k) for k in (0, 7, 6, 4, 1, 2)] + [('walk', 0, 0), ('walk', 2, 6), ('attack', 0, 1), ('attack', 2, 1)]
else:
    jobs = [(a, i, k) for a, n in ANIMS for i in range(n) for k in range(8)]
last = None
for a, i, k in jobs:
    if (a, i) != last:
        pose(a, i); last = (a, i)
    rig.rotation_euler = (0, 0, R_(45 * k))
    sc.render.filepath = os.path.join(OUT, f'{a}{i}_d{k}.png')
    bpy.ops.render.render(write_still=True)
    print('rendered', a, i, k, flush=True)
