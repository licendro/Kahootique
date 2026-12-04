# Mode carrière — génération des 5 cadres dans Blender (v2).
# Corps d'un seul tenant (modificateur Skin + Subsurf) articulé par un squelette nommé,
# tête et accessoires rigides attachés aux os, détails de tenue (bandes, zip, gilet, ceinturon…)
# taillés dans la surface du corps pour suivre ses déformations.
#
# Usage : python3 blender-cadres.py -- <cadre> <sortie.glb> [apercu.png] [pose]
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Quaternion, Euler
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1:]
KIND, OUT = argv[0], argv[1]
PREVIEW = argv[2] if len(argv) > 2 else None
POSE = argv[3] if len(argv) > 3 else None

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def sm(a, b, x):  # smoothstep de a vers b
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

bpy.ops.wm.read_factory_settings(use_empty=True)
COL = bpy.context.scene.collection
MATS = {}
def M(key, hexc, rough=0.6, metal=0.0, coat=0.0, alpha=1.0):
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(hexc), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        for attr, val in (('surface_render_method', 'BLENDED'), ('blend_method', 'BLEND')):
            try: setattr(m, attr, val)
            except Exception: pass
    MATS[key] = m; return m

def link(o): COL.objects.link(o); return o

def mk(name, bm, mat):
    bm.normal_update()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))

def smooth(bm, on=True):
    for f in bm.faces: f.smooth = on

def xf(bm, scale=(1, 1, 1), rot=None, loc=(0, 0, 0)):
    R = Euler(rot).to_matrix() if rot else None
    for v in bm.verts:
        co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
        if R: co = R @ co
        v.co = co + Vector(loc)

def ell(name, c, r, mat, rot=None, seg=32, ring=18, keep_above=None, keep_below=None):
    """Ellipsoïde ; keep_above/keep_below coupent dans l'espace unitaire (avant mise à l'échelle)."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0)
    if keep_above is not None:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, keep_above), plane_no=(0, 0, 1), clear_inner=True)
    if keep_below is not None:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, keep_below), plane_no=(0, 0, 1), clear_outer=True)
    smooth(bm); xf(bm, r, rot, c); return mk(name, bm, mat)

def cyl(name, a, b, r1, r2, mat, seg=32, caps=True, flatcaps=True):
    a, b = Vector(a), Vector(b); d = b - a
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=d.length)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    for v in bm.verts: v.co = q @ v.co + (a + b) / 2
    bm.normal_update(); ax = d.normalized()
    for f in bm.faces: f.smooth = not (flatcaps and abs(f.normal.dot(ax)) > 0.9)
    return mk(name, bm, mat)

def box(name, c, size, mat, rot=None, bevel=0.006, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    xf(bm, size)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    smooth(bm, True)
    if rot: xf(bm, (1, 1, 1), rot)
    xf(bm, (1, 1, 1), None, c)
    return mk(name, bm, mat)

def tube(name, pts, radii, mat, closed=False, res=10, bres=4, caps=True):
    cu = bpy.data.curves.new(name + '_c', 'CURVE'); cu.dimensions = '3D'
    cu.bevel_mode = 'ROUND'; cu.bevel_depth = 1.0; cu.bevel_resolution = bres; cu.use_fill_caps = caps; cu.resolution_u = res
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for bp, p, r in zip(sp.bezier_points, pts, radii):
        bp.co = Vector(p); bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = r
    sp.use_cyclic_u = closed
    o = link(bpy.data.objects.new(name + '_c', cu))
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
    me.materials.clear(); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    me.name = name
    return link(bpy.data.objects.new(name, me))

def param(name, f, nu, nv, mat, cu=True, cv=True, flip=False):
    bm = bmesh.new()
    U = nu if cu else nu + 1; V = nv if cv else nv + 1
    g = [[bm.verts.new(f(i / nu, j / nv)) for j in range(V)] for i in range(U)]
    for i in range(nu):
        for j in range(nv):
            q = (g[i][j], g[(i + 1) % U][j], g[(i + 1) % U][(j + 1) % V], g[i][(j + 1) % V])
            bm.faces.new(tuple(reversed(q)) if flip else q)
    smooth(bm); return mk(name, bm, mat)

def torus(name, c, R, r, mat, rot=None, arc=2 * math.pi, start=0.0, nu=36, nv=10, sz=1.0, sy=1.0):
    Rm = Euler(rot).to_matrix() if rot else Matrix.Identity(3)
    def f(u, v):
        a = start + u * arc; b = v * 2 * math.pi
        p = Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a) * sy, r * math.sin(b) * sz))
        return Rm @ p + Vector(c)
    return param(name, f, nu, nv, mat, cu=arc >= 2 * math.pi - 1e-6, cv=True)

def plate(name, outline, place, mat, flat=True):
    """Pastille épaisse : outline (u,v) 2D, place(u, v, d) -> position (d=0 face avant, d=1 face arrière)."""
    bm = bmesh.new(); n = len(outline)
    fr = [bm.verts.new(place(u, v, 0.0)) for u, v in outline]
    bk = [bm.verts.new(place(u, v, 1.0)) for u, v in outline]
    bm.faces.new(fr); bm.faces.new(list(reversed(bk)))
    for i in range(n): bm.faces.new((fr[(i + 1) % n], fr[i], bk[i], bk[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    smooth(bm, not flat); return mk(name, bm, mat)

def set_origin(o, p):
    p = Vector(p); o.data.transform(Matrix.Translation(-p)); o.location = p

# ---------------------------------------------------------------- personnages
C = {
 'dupont': dict(female=True, w=1.0, skin='#f2c4a2', hair='#8b4a22', iris='#3c8a4c', brow=(0.012, 0.0), lid=-1.15,
                top='#2f63d8', bottom='#1c2a5e', trim='#ffffff', shoe='#f5f5f5', sole='#2f63d8',
                mouth='smile', lips='#c25467', lashes=True),
 'tuaire': dict(w=1.0, skin='#e3ab84', hair='#2b1e16', iris='#6b4423', brow=(-0.006, 0.006), lid=-0.95,
                top='#17191f', bottom='#17191f', trim='#e0322f', shoe='#f5f5f5', sole='#e0322f',
                mouth='grin', cap='#e0322f', brow_z=-0.012),
 'jaamour': dict(w=1.04, arm=1.22, skin='#b07650', hair='#16110d', iris='#3a2414', brow=(-0.022, 0.008), lid=-0.85,
                 top='#22386b', bottom='#1b2440', shoe='#121212', sole='#2a2a2a', mouth='grin',
                 kepi=True, beard=True, boots=True, belt=True, short_sleeves=True, mouth_size=(0.12, 0.042)),
 'rascaniers': dict(w=1.0, skin='#f0c29e', hair='#5a3620', iris='#4b6c8f', brow=(0.012, 0.006), lid=-0.85,
                    top='#16213d', bottom='#16213d', shoe='#0b0b0b', sole='#1a1a1a', mouth='classy',
                    kepi=True, ceremonie=True, gloves=True, glove='#f4f4f4', mustache='#5a3620'),
 'legay': dict(w=1.24, arm=1.15, skin='#e6b48e', hair='#4a3322', iris='#3d2b1a', brow=(-0.03, 0.012), lid=-0.6,
               top='#1d2b4e', bottom='#172140', shoe='#0f0f0f', sole='#262626', mouth='smirk',
               helmet=True, shield=True, boots=True, belt=True, gloves=True, vest_mo=True, mustache='#4a3322'),
}[KIND]
W = C.get('w', 1.0); FEM = C.get('female', False); AW = C.get('arm', 1.0)
SKIN = M('peau', C['skin'], 0.5)
HAIR = M('cheveux', C['hair'], 0.55)
TOP = M('haut', C['top'], 0.78)
BOT = M('bas', C['bottom'], 0.8)
WHITE = M('blanc', '#f7f7f7', 0.35)
DARK = M('noir', '#141414', 0.35)
GOLD = M('or', '#e3b23c', 0.28, 1.0)
SILVER = M('argent', '#d6dbe0', 0.25, 1.0)

# ---------------------------------------------------------------- squelette + corps
SHX = (0.163 if FEM else 0.182) * W
P = {
    'pelvis': ((0, 0, 0.60), 0.152 * W * (1.1 if FEM else 1.0)),
    'waist': ((0, 0, 0.72), 0.146 * W * (0.86 if FEM else 1.0)),
    'chest': ((0, 0, 0.85), 0.178 * W * (0.92 if FEM else 1.0)),
    'neck': ((0, 0, 1.00), 0.07),
    'necktop': ((0, 0, 1.12), 0.066),
}
for s, sd in ((1, 'L'), (-1, 'R')):
    P['sh_' + sd] = ((s * SHX, 0, 0.95), 0.09 * AW * (0.92 if FEM else 1))
    P['el_' + sd] = ((s * (SHX + 0.062), 0, 0.76), 0.073 * AW * (0.92 if FEM else 1))
    P['wr_' + sd] = ((s * (SHX + 0.098), -0.01, 0.585), 0.06 * AW * (0.92 if FEM else 1))
    P['hip_' + sd] = ((s * 0.098 * W * (1.06 if FEM else 1), 0, 0.56), 0.106 * W)
    P['kn_' + sd] = ((s * 0.108 * W, -0.01, 0.32), 0.088 * W)
    P['an_' + sd] = ((s * 0.112 * W, 0, 0.13), 0.07 * W)
E = [('pelvis', 'waist'), ('waist', 'chest'), ('chest', 'neck'), ('neck', 'necktop')]
for sd in 'LR':
    E += [('chest', 'sh_' + sd), ('sh_' + sd, 'el_' + sd), ('el_' + sd, 'wr_' + sd),
          ('pelvis', 'hip_' + sd), ('hip_' + sd, 'kn_' + sd), ('kn_' + sd, 'an_' + sd)]
V = lambda n: Vector(P[n][0])

BONES = {
    'root': ((0, 0, 0), (0, 0, 0.12), None),
    'hips': ((0, 0, 0.56), (0, 0, 0.72), 'root'),
    'spine': ((0, 0, 0.72), (0, 0, 0.85), 'hips'),
    'chest': ((0, 0, 0.85), (0, 0, 1.0), 'spine'),
    'neck': ((0, 0, 1.0), (0, 0, 1.12), 'chest'),
    'head': ((0, 0, 1.12), (0, 0, 1.6), 'neck'),
}
for sd in 'LR':
    s = 1 if sd == 'L' else -1
    BONES['upperarm_' + sd] = (V('sh_' + sd), V('el_' + sd), 'chest')
    BONES['forearm_' + sd] = (V('el_' + sd), V('wr_' + sd), 'upperarm_' + sd)
    BONES['hand_' + sd] = (V('wr_' + sd), V('wr_' + sd) + Vector((s * 0.012, -0.005, -0.11)), 'forearm_' + sd)
    BONES['thigh_' + sd] = (V('hip_' + sd), V('kn_' + sd), 'hips')
    BONES['shin_' + sd] = (V('kn_' + sd), V('an_' + sd), 'thigh_' + sd)
    BONES['foot_' + sd] = (V('an_' + sd), V('an_' + sd) + Vector((0, -0.12, -0.1)), 'shin_' + sd)

arm_data = bpy.data.armatures.new('squelette')
ARM = link(bpy.data.objects.new('cadre', arm_data))
bpy.context.view_layer.objects.active = ARM; ARM.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for n, (h, t, par) in BONES.items():
    b = arm_data.edit_bones.new(n); b.head = Vector(h); b.tail = Vector(t); b.roll = 0
    if par: b.parent = arm_data.edit_bones[par]; b.use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')
arm_data.bones['root'].use_deform = False

# corps continu
names = list(P); ix = {n: i for i, n in enumerate(names)}
me = bpy.data.meshes.new('corps'); me.from_pydata([P[n][0] for n in names], [(ix[a], ix[b]) for a, b in E], [])
BODY = link(bpy.data.objects.new('corps', me))
sk = BODY.modifiers.new('skin', 'SKIN'); sk.branch_smoothing = 0.7; sk.use_smooth_shade = True
sv = me.skin_vertices[0].data
for n in names:
    sv[ix[n]].radius = (P[n][1], P[n][1]); sv[ix[n]].use_root = n == 'pelvis'
sub = BODY.modifiers.new('sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
bpy.context.view_layer.update()
me2 = bpy.data.meshes.new_from_object(BODY.evaluated_get(bpy.context.evaluated_depsgraph_get()))
BODY.modifiers.clear(); old = BODY.data; BODY.data = me2; bpy.data.meshes.remove(old); me2.name = 'corps'
# torse moins profond, carrure, ventre / poitrine
for v in BODY.data.vertices:
    x, y, z = v.co
    if 0.42 < z < 1.08:
        f = sm(0.25 * W, 0.11 * W, abs(x)) * sm(0.42, 0.55, z)
        v.co.y = y * (1 - 0.24 * f)
    if FEM and y < 0 and 0.78 < z < 0.95:
        bump = math.exp(-((abs(x) - 0.062) / 0.045) ** 2 - ((z - 0.865) / 0.042) ** 2)
        v.co.y -= 0.03 * bump
for p in BODY.data.polygons: p.use_smooth = True
def cut_plane(co, no):
    bm = bmesh.new(); bm.from_mesh(BODY.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=Vector(co), plane_no=Vector(no).normalized())
    bm.to_mesh(BODY.data); bm.free()
WAIST_Z = 0.662
cut_plane((0, 0, WAIST_Z), (0, 0, 1))
cut_plane((0, 0, 1.0), (0, 0, 1))
def limb_cut(n, t):
    a, b = Vector(BONES[n][0]), Vector(BONES[n][1]); cut_plane(a + (b - a) * t, b - a)
if C.get('short_sleeves'):
    for sd in 'LR': limb_cut('upperarm_' + sd, 0.6)
if C.get('gloves'):
    for sd in 'LR': limb_cut('forearm_' + sd, 0.82)
for p in BODY.data.polygons: p.use_smooth = True

# poids automatiques (chaleur des os)
bpy.ops.object.select_all(action='DESELECT'); BODY.select_set(True); ARM.select_set(True)
bpy.context.view_layer.objects.active = ARM
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
GNAME = {g.index: g.name for g in BODY.vertex_groups}

def seg_dist(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * t)).length, t
DEF_BONES = [n for n in BONES if n != 'root']
# sommet sans poids (rare) -> os le plus proche
for v in BODY.data.vertices:
    if not any(g.weight > 1e-3 for g in v.groups):
        best = min(DEF_BONES, key=lambda n: seg_dist(v.co, Vector(BONES[n][0]), Vector(BONES[n][1]))[0])
        BODY.vertex_groups[best].add([v.index], 1.0, 'REPLACE')

def dom_bone(vidx):
    gs = BODY.data.vertices[vidx].groups
    return GNAME[max(gs, key=lambda g: g.weight).group] if gs else 'chest'

def bone_t(c, bn):
    return seg_dist(c, Vector(BONES[bn][0]), Vector(BONES[bn][1]))[1]

# zones de tenue sur le corps
SLOTS = ['haut', 'bas', 'peau', 'gant']
for k in SLOTS:
    BODY.data.materials.append({'haut': TOP, 'bas': BOT, 'peau': SKIN, 'gant': M('gant', C.get('glove', '#121212'), 0.45)}[k])
for p in BODY.data.polygons:
    c = p.center; bones = [dom_bone(i) for i in p.vertices]; bn = max(set(bones), key=bones.count)
    z = 'haut'
    if bn.startswith(('thigh', 'shin', 'foot')): z = 'bas'
    elif bn in ('hips', 'spine', 'chest') and not (c.z > 1.0 and abs(c.x) < 0.1): z = 'bas' if c.z < WAIST_Z else 'haut'
    elif bn in ('neck', 'head') or (bn == 'chest' and c.z > 1.0 and abs(c.x) < 0.1): z = 'peau'
    elif C.get('short_sleeves') and (bn.startswith('forearm') or (bn.startswith('upperarm') and bone_t(c, bn) > 0.6)): z = 'peau'
    elif C.get('gloves') and bn.startswith('forearm') and bone_t(c, bn) > 0.82: z = 'gant'
    p.material_index = SLOTS.index(z)

# ---------------------------------------------------------------- outils d'habillage
KD = KDTree(len(BODY.data.vertices))
for v in BODY.data.vertices: KD.insert(v.co, v.index)
KD.balance()

def bind(o):
    """Fait suivre au détail les déformations du corps (poids recopiés des sommets voisins)."""
    for g in BODY.vertex_groups:
        if g.name not in o.vertex_groups: o.vertex_groups.new(name=g.name)
    for v in o.data.vertices:
        acc = {}; tot = 0.0
        for co, i, d in KD.find_n(o.matrix_world @ v.co, 4):
            w = 1.0 / (d + 1e-4) ** 2; tot += w
            for g in BODY.data.vertices[i].groups:
                acc[GNAME[g.group]] = acc.get(GNAME[g.group], 0.0) + g.weight * w
        for n, w in acc.items():
            if w / tot > 1e-3: o.vertex_groups[n].add([v.index], w / tot, 'REPLACE')
    o.parent = ARM
    m = o.modifiers.new('squelette', 'ARMATURE'); m.object = ARM
    return o

def to_bone(o, bone):
    """Accessoire rigide porté par un os."""
    bpy.context.view_layer.update(); mw = o.matrix_world.copy()
    o.parent = ARM; o.parent_type = 'BONE'; o.parent_bone = bone
    bpy.context.view_layer.update(); o.matrix_world = mw
    return o

def shell(name, pred, off, mat, cuts=2, solid=False):
    """Pièce de tenue découpée dans la surface du corps puis décollée de `off`."""
    bm = bmesh.new(); bm.from_mesh(BODY.data)
    for f in bm.faces: f.select = pred(f.calc_center_median(), f) or any(pred(v.co, f) for v in f.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not f.select], context='FACES')
    if cuts: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not pred(f.calc_center_median(), f)], context='FACES')
    bm.normal_update()
    nrm = {v: v.normal.copy() for v in bm.verts}
    for v in bm.verts: v.co += nrm[v] * off
    # bord lissé (sinon il suit les facettes du corps en escalier), puis recollé à distance constante du corps
    for _ in range(10):
        moved = {}
        for v in bm.verts:
            if not v.is_boundary: continue
            nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
            if len(nb) == 2: moved[v] = v.co * 0.5 + (nb[0].co + nb[1].co) * 0.25
        for v, c in moved.items():
            loc, n_, i_, d_ = BVH.find_nearest(c)
            v.co = loc + n_ * off if loc is not None else c
            if loc is not None: nrm[v] = n_.copy()
    if solid:
        bnd = [e for e in bm.edges if e.is_boundary]; inner = {}
        for v in {v for e in bnd for v in e.verts}: inner[v] = bm.verts.new(v.co - nrm[v] * off * 0.95)
        for e in bnd:
            a, b = e.verts; f = e.link_faces[0]
            # ordre cohérent avec la face voisine
            loop = [l for l in f.loops if l.edge == e][0]
            if loop.vert == a: bm.faces.new((b, a, inner[a], inner[b]))
            else: bm.faces.new((a, b, inner[b], inner[a]))
    smooth(bm)
    o = mk(name, bm, mat)
    return bind(o)

BVH = BVHTree.FromObject(BODY, bpy.context.evaluated_depsgraph_get())
def on_body(origin, direction, off=0.0):
    hit, n, i, d = BVH.ray_cast(Vector(origin), Vector(direction).normalized())
    if hit is None: return Vector(origin)
    return hit + n * off

def limb_angle(c, f, bn, out):
    """Angle (degrés) entre la direction radiale du point autour de l'os et la direction `out`."""
    a, b = Vector(BONES[bn][0]), Vector(BONES[bn][1]); ab = b - a
    t = max(0.0, min(1.0, (c - a).dot(ab) / ab.length_squared)); r = c - (a + ab * t)
    r -= ab.normalized() * r.dot(ab.normalized())
    o = Vector(out); o -= ab.normalized() * o.dot(ab.normalized())
    if r.length < 1e-6 or o.length < 1e-6: return 180.0, t
    return math.degrees(r.angle(o)), t

def body_bone(c):
    i = KD.find(c)[1]; return dom_bone(i)

# ---------------------------------------------------------------- tête
HC = Vector((0, 0, 1.35)); HR = Vector((0.29, 0.272, 0.30))
def surf(x, z, out=0.0):
    t = 1 - (x / HR.x) ** 2 - ((z - HC.z) / HR.z) ** 2
    y = -HR.y * math.sqrt(max(t, 0.0)); p = Vector((x, y, z))
    n = Vector((x / HR.x ** 2, y / HR.y ** 2, (z - HC.z) / HR.z ** 2)).normalized()
    return p + n * out

def build_head():
    # crâne avec joues légèrement pleines
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=28, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co
        cheek = math.exp(-((z + 0.35) / 0.35) ** 2) * (1 - abs(y)) * 0.06
        v.co = Vector((x * (1 + cheek), y, z))
    smooth(bm); xf(bm, HR, None, HC)
    to_bone(mk('tete', bm, SKIN), 'head')
    for s in (1, -1):
        to_bone(ell('oreille', (s * 0.283, 0.012, 1.34), (0.036, 0.03, 0.062), SKIN, rot=(0, 0, s * 0.25), seg=20, ring=12), 'head')
    # yeux : blanc, iris, pupille, reflet + paupière (pivot au centre de l'oeil)
    IRIS = M('iris', C['iris'], 0.25)
    for s, sd in ((1, 'L'), (-1, 'R')):
        ex, ez = s * 0.102, 1.37
        c = surf(ex, ez, -0.03)
        to_bone(ell('oeil_' + sd, c, (0.07, 0.045, 0.08), WHITE, seg=28, ring=16), 'head')
        front = c + Vector((0, -0.045, 0))
        to_bone(ell('iris_' + sd, front + Vector((-s * 0.004, 0.006, -0.004)), (0.045, 0.014, 0.05), IRIS, seg=24, ring=12), 'head')
        to_bone(ell('pupille_' + sd, front + Vector((-s * 0.004, -0.004, -0.004)), (0.025, 0.008, 0.028), DARK, seg=20, ring=10), 'head')
        to_bone(ell('reflet_' + sd, front + Vector((-s * 0.004 + 0.016, -0.012, 0.018)), (0.011, 0.005, 0.011), WHITE, seg=12, ring=8), 'head')
        lid = ell('paupiere_' + sd, c, (0.075, 0.05, 0.085), SKIN, seg=28, ring=16, keep_above=0.0)
        set_origin(lid, c); lid.rotation_euler = (C['lid'], 0, 0)
        to_bone(lid, 'head')
        # sourcil
        bi, bo = C['brow']
        bz = C.get('brow_z', 0.0)
        bp = [surf(s * 0.048, 1.468 + bi + bz, 0.014), surf(s * 0.1, 1.49 + bz, 0.016), surf(s * 0.152, 1.47 + bo + bz, 0.012)]
        to_bone(tube('sourcil_' + sd, bp, (0.013, 0.017, 0.011), HAIR if not C.get('helmet') else M('sourcils', '#3a281a', 0.6)), 'head')
        if C.get('lashes'):
            for k in range(3):
                a = surf(s * (0.125 + k * 0.016), 1.43 - k * 0.012, 0.0)
                to_bone(tube('cil_%s%d' % (sd, k), [a, a + Vector((s * 0.018, -0.012, 0.016))], (0.005, 0.003), DARK, res=4, bres=2), 'head')
        # joues roses
        to_bone(ell('joue_' + sd, surf(s * 0.15, 1.27, -0.012), (0.045, 0.02, 0.03), M('joue', '#f08b84', 0.6), seg=16, ring=8), 'head')
    to_bone(ell('nez', surf(0, 1.3, 0.005), (0.04, 0.036, 0.036), M('nez', C['skin'], 0.45), seg=24, ring=14), 'head')
    build_mouth()

def build_mouth():
    style = C['mouth']; z0 = 1.215 if not C.get('beard') else 1.234
    MOUTH = M('bouche', '#5a1414', 0.5)
    if style in ('smile', 'grin'):
        w, h = C.get('mouth_size', (0.13, 0.058) if style == 'smile' else (0.15, 0.065))
        out = [(-w / 2 + w * i / 20, 0.006 * math.sin(math.pi * i / 20) * -1 + (0.01 if i in (0, 20) else 0)) for i in range(21)]
        out += [(w / 2 * math.cos(a), -h * math.sin(a)) for a in [math.pi * k / 24 for k in range(1, 24)]]
        place = lambda u, v, d: surf(u, z0 + v, 0.004 - d * 0.03)
        mo = plate('bouche', out, place, MOUTH, flat=False)
        set_origin(mo, surf(0, z0 - h / 2, 0)); to_bone(mo, 'head')
        teeth = [(-w * 0.42, -0.003), (w * 0.42, -0.003), (w * 0.38, -0.018), (-w * 0.38, -0.018)]
        to_bone(plate('dents', teeth, lambda u, v, d: surf(u, z0 + v, 0.006 - d * 0.01), WHITE), 'head')
        tongue = [(w * 0.28 * math.cos(a), -h * 0.62 - 0.02 * math.sin(a)) for a in [2 * math.pi * k / 16 for k in range(16)]]
        to_bone(plate('langue', tongue, lambda u, v, d: surf(u, z0 + v, 0.005 - d * 0.01), M('langue', '#e0606e', 0.5)), 'head')
        if C.get('lips'):
            ring = [surf(u * 1.04, z0 + v * 1.06 + 0.002, 0.007) for u, v in out[::2]]
            to_bone(tube('levres', ring, [0.0085] * len(ring), M('levres', C['lips'], 0.35), closed=True, res=3), 'head')
    elif style == 'smirk':
        pts = [surf(-0.06, z0 + 0.002, 0.004), surf(0, z0 - 0.006, 0.006), surf(0.065, z0 + 0.02, 0.004)]
        mo = tube('bouche', pts, (0.009, 0.011, 0.008), MOUTH); set_origin(mo, surf(0, z0, 0)); to_bone(mo, 'head')
    else:  # classy : petit sourire fermé
        pts = [surf(-0.045, z0 + 0.012, 0.004), surf(0, z0 - 0.004, 0.006), surf(0.045, z0 + 0.012, 0.004)]
        mo = tube('bouche', pts, (0.008, 0.01, 0.008), MOUTH); set_origin(mo, surf(0, z0, 0)); to_bone(mo, 'head')

def hair_cap(plane_co, plane_no, grow=(0.022, 0.026, 0.022), shift=(0, 0.012, 0.012), extra_cut=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=26, radius=1.0)
    smooth(bm); xf(bm, HR + Vector(grow), None, HC + Vector(shift))
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=plane_co, plane_no=Vector(plane_no).normalized(), clear_outer=True)
    if extra_cut:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=extra_cut[0], plane_no=Vector(extra_cut[1]).normalized(), clear_outer=True)
    return to_bone(mk('cheveux', bm, HAIR), 'head')

# ---------------------------------------------------------------- mains et pieds
def hands():
    mat = M('gant', C.get('glove', '#121212'), 0.45) if C.get('gloves') else SKIN
    for s, sd in ((1, 'L'), (-1, 'R')):
        a, b = Vector(BONES['hand_' + sd][0]), Vector(BONES['hand_' + sd][1]); d = (b - a).normalized()
        c = a + d * 0.055
        q = Vector((0, 0, -1)).rotation_difference(d).to_euler()
        palm = ell('main_' + sd, c, (0.05 * AW ** 0.5, 0.034 * AW ** 0.5, 0.064), mat, rot=q, seg=24, ring=14)
        to_bone(palm, 'hand_' + sd)
        to_bone(ell('pouce_' + sd, c + Vector((-s * 0.02, -0.03, 0.012)), (0.018, 0.017, 0.032), mat, rot=(0.5, 0, s * 0.5), seg=16, ring=10), 'hand_' + sd)

def feet():
    SOLE = M('semelle', C['sole'], 0.6); SHOE = M('chaussure', C['shoe'], 0.3 if C.get('boots') else 0.45, coat=0.5 if C.get('boots') or KIND == 'rascaniers' else 0)
    for s, sd in ((1, 'L'), (-1, 'R')):
        x = s * 0.11 * W
        up = ell('chaussure_' + sd, (x, -0.045, 0.062), (0.072 * W ** 0.5, 0.128, 0.06), SHOE, seg=28, ring=16, keep_above=-0.55)
        to_bone(up, 'foot_' + sd)
        to_bone(ell('semelle_' + sd, (x, -0.045, 0.02), (0.077 * W ** 0.5, 0.135, 0.022), SOLE, seg=28, ring=12), 'foot_' + sd)
        if C.get('boots'):
            to_bone(cyl('tige_' + sd, (x, 0, 0.05), (x, 0, 0.2), 0.072 * W ** 0.5, 0.068 * W ** 0.5, SHOE), 'shin_' + sd)
        elif KIND != 'rascaniers':
            # bande latérale de basket
            p = [Vector((x + s * 0.068 * W ** 0.5, 0.0, 0.05)), Vector((x + s * 0.07 * W ** 0.5, -0.06, 0.06)), Vector((x + s * 0.055, -0.12, 0.05))]
            to_bone(tube('bande_chaussure_' + sd, p, (0.008, 0.009, 0.006), M('trim', C.get('trim', '#ffffff'), 0.5)), 'foot_' + sd)

# ---------------------------------------------------------------- tenues
def tracksuit():
    TRIM = M('trim', C['trim'], 0.5)
    stripes = [(-18, -9), (9, 18)] if KIND == 'dupont' else [(-7, 7)]
    def on_limb(c, f):
        bn = body_bone(c)
        if not bn.startswith(('upperarm', 'forearm', 'thigh', 'shin')): return False
        side = 1 if bn.endswith('_L') else -1
        ang, t = limb_angle(c, f, bn, (side, 0, 0))
        signed = ang if c.y > 0 else -ang
        if bn.startswith('shin') and t > 0.86: return False
        if bn.startswith('forearm') and t > 0.9: return False
        return any(lo <= signed <= hi for lo, hi in stripes)
    shell('bandes', on_limb, 0.003, TRIM, cuts=3)
    # zip devant et col montant
    def zip_(c, f): return abs(c.x) < 0.007 and c.y < 0 and 0.64 < c.z < 0.99 and body_bone(c) in ('hips', 'spine', 'chest')
    shell('zip', zip_, 0.004, M('zip', '#d0d4d8', 0.3, 0.8), cuts=3)
    def col(c, f): return 0.955 < c.z < 1.04 and body_bone(c) in ('chest', 'neck')
    shell('col', col, 0.012, TOP, cuts=1, solid=True)
    to_bone(box('tirette', on_body((0, 0, 0.955), (0, -1, -0.15), 0.01), (0.014, 0.008, 0.03), M('zip', '#d0d4d8', 0.3, 0.8)), 'chest')

def belt(z=0.645, h=0.034):
    def band(c, f): return z - h / 2 < c.z < z + h / 2 and body_bone(c) in ('hips', 'spine')
    shell('ceinturon', band, 0.01, M('cuir', '#0f0f0f', 0.35, coat=0.4), cuts=2, solid=True)
    to_bone(box('boucle', on_body((0, 0, z), (0, -1, 0), 0.014), (0.07, 0.012, 0.044), SILVER if not C.get('vest_mo') else GOLD), 'hips')

def gendarme_polo():
    # col de polo + patte boutonnée, fourreaux d'épaule
    def col(c, f): return 0.955 < c.z < 1.035 and body_bone(c) in ('chest', 'neck')
    shell('col', col, 0.012, TOP, cuts=1, solid=True)
    patte = box('patte', on_body((0, 0, 0.93), (0, -1, 0), 0.006), (0.04, 0.008, 0.1), TOP, bevel=0.004); to_bone(patte, 'chest')
    for k, zz in enumerate((0.95, 0.91)):
        to_bone(ell('bouton%d' % k, on_body((0, 0, zz), (0, -1, 0), 0.012), (0.008, 0.005, 0.008), WHITE, seg=12, ring=8), 'chest')
    for s, sd in ((1, 'L'), (-1, 'R')):
        top = on_body((s * (SHX - 0.01), 0, 1.25), (0, 0, -1), 0.004)
        f = box('fourreau_' + sd, top, (0.1, 0.055, 0.012), M('fourreau', '#141c33', 0.6), rot=(0, s * -0.35, 0), bevel=0.004); to_bone(f, 'upperarm_' + sd)
        for k in range(2):
            to_bone(box('galon_%s%d' % (sd, k), top + Vector((s * (0.012 + k * 0.022), 0, 0.012 - k * 0.008)), (0.012, 0.056, 0.006), SILVER, rot=(0, s * -0.35, 0), bevel=0.002), 'upperarm_' + sd)
    # étui sur la hanche droite
    to_bone(box('etui', on_body((-0.2 * W, 0, 0.6), (-1, 0, 0), 0.03), (0.05, 0.08, 0.13), M('cuir', '#0f0f0f', 0.35, coat=0.4), bevel=0.012), 'hips')

def three_piece():
    VEST = M('gilet', C['vest'], 0.7); TIE = M('cravate', C['tie'], 0.45); LAPEL = M('revers', '#3b4049', 0.75)
    K = 0.4
    def front(c): return c.y < -0.02
    def vee(c, f): return front(c) and 0.69 < c.z < 1.0 and abs(c.x) < K * (c.z - 0.69) and body_bone(c) in ('hips', 'spine', 'chest')
    def vest(c, f): return vee(c, f) and c.z < 0.935
    def shirt(c, f): return vee(c, f) and c.z >= 0.925
    def tie(c, f): return front(c) and abs(c.x) < 0.017 and 0.8 < c.z < 0.985 and body_bone(c) in ('spine', 'chest')
    def lapel(c, f): return front(c) and 0.73 < c.z < 1.0 and K * (c.z - 0.69) <= abs(c.x) < K * (c.z - 0.69) + 0.05 and body_bone(c) in ('spine', 'chest')
    shell('gilet', vest, 0.004, VEST, cuts=3)
    shell('chemise', shirt, 0.004, WHITE, cuts=3)
    shell('cravate', tie, 0.009, TIE, cuts=3)
    shell('revers', lapel, 0.008, LAPEL, cuts=3, solid=True)
    def col(c, f): return 0.96 < c.z < 1.035 and body_bone(c) in ('chest', 'neck') and c.y > -0.03
    shell('col', col, 0.012, TOP, cuts=1, solid=True)
    to_bone(box('noeud', on_body((0, 0, 0.975), (0, -1, 0.1), 0.014), (0.034, 0.016, 0.026), TIE, bevel=0.008), 'chest')
    for k, zz in enumerate((0.74, 0.78)):
        to_bone(ell('bouton%d' % k, on_body((0, 0, zz), (0, -1, 0), 0.008), (0.011, 0.006, 0.011), GOLD, seg=12, ring=8), 'spine')
    # chaîne de montre à gousset
    pts = [on_body((0, 0, 0.78), (0, -1, 0), 0.009), on_body((-0.05, 0, 0.755), (0, -1, 0), 0.01), on_body((-0.095, 0, 0.765), (0, -1, 0), 0.009)]
    to_bone(tube('chaine', pts, (0.005, 0.005, 0.005), GOLD), 'spine')
    # pans du long manteau (portés par le bassin)
    COAT = TOP
    def skirt(u, v):
        a = math.radians(-90 + 24 + u * (360 - 48))   # ouverture devant
        z = 0.67 - v * 0.42
        r = 0.158 * W + v * 0.09
        return Vector((math.cos(a) * r, math.sin(a) * r * 0.86, z))
    sk_ = param('pans', skirt, 40, 8, COAT, cu=False, cv=False)
    to_bone(sk_, 'hips')

def ceremonie():
    """Tenue de cérémonie de gendarme : vareuse bleu nuit à boutons argent, col, ceinturon blanc, aiguillette, rubans, bandes de pantalon."""
    WHITEB = M('ceinturon_blanc', '#f4f4f4', 0.3, coat=0.5); BLACK = M('bande', '#0b0b0b', 0.5)
    def col(c, f): return 0.955 < c.z < 1.04 and body_bone(c) in ('chest', 'neck')
    shell('col', col, 0.012, TOP, cuts=1, solid=True)
    for k, zz in enumerate((0.95, 0.88, 0.81, 0.74)):
        to_bone(ell('bouton%d' % k, on_body((0, 0, zz), (0, -1, 0), 0.008), (0.012, 0.006, 0.012), SILVER, seg=12, ring=8), 'spine' if zz < 0.8 else 'chest')
    def bel(c, f): return 0.63 < c.z < 0.672 and body_bone(c) in ('hips', 'spine')
    shell('ceinturon', bel, 0.012, WHITEB, cuts=2, solid=True)
    to_bone(box('boucle', on_body((0, 0, 0.651), (0, -1, 0), 0.016), (0.07, 0.012, 0.046), SILVER, bevel=0.006), 'hips')
    # aiguillette argent sur l'épaule droite
    pts = [on_body((-SHX + 0.02, 0, 1.0), (-0.3, -1, 0.4), 0.012), on_body((-0.12, 0, 0.92), (0, -1, 0), 0.012),
           on_body((-0.07, 0, 0.86), (0, -1, 0), 0.012), on_body((-0.03, 0, 0.9), (0, -1, 0), 0.012)]
    to_bone(tube('aiguillette', pts, (0.008, 0.008, 0.008, 0.008), SILVER, res=4, bres=2), 'chest')
    pts2 = [on_body((-SHX + 0.03, 0, 0.99), (-0.3, -1, 0.4), 0.013), on_body((-0.14, 0, 0.89), (0, -1, 0), 0.013), on_body((-0.05, 0, 0.885), (0, -1, 0), 0.013)]
    to_bone(tube('aiguillette2', pts2, (0.007, 0.007, 0.007), SILVER, res=4, bres=2), 'chest')
    # barrette de décorations à gauche
    for k, col_ in enumerate(('#c8102e', '#1f4fa8', '#2e8b3a')):
        to_bone(box('ruban%d' % k, on_body((0.06 + k * 0.03, 0, 0.92), (0, -1, 0), 0.014), (0.028, 0.008, 0.016), M('ruban%d' % k, col_, 0.5), bevel=0.002), 'chest')
    to_bone(ell('medaille', on_body((0.09, 0, 0.875), (0, -1, 0), 0.016), (0.016, 0.006, 0.016), SILVER, seg=14, ring=8), 'chest')
    # galons d'adjudant-chef sur les manches et épaulettes
    for s_, sd in ((1, 'L'), (-1, 'R')):
        top = on_body((s_ * (SHX - 0.01), 0, 1.25), (0, 0, -1), 0.004)
        to_bone(box('epaulette_' + sd, top, (0.1, 0.06, 0.012), TOP, rot=(0, s_ * -0.35, 0), bevel=0.005), 'upperarm_' + sd)
        to_bone(box('galon_ep_' + sd, top + Vector((0, 0, 0.008)), (0.09, 0.012, 0.006), SILVER, rot=(0, s_ * -0.35, 0), bevel=0.002), 'upperarm_' + sd)
    # bande noire le long du pantalon
    def strip(c, f): return c.z < 0.6 and abs(c.y) < 0.02 and body_bone(c) in ('thigh_L', 'thigh_R', 'shin_L', 'shin_R') and abs(c.x) > 0.1
    shell('bande_pantalon', strip, 0.004, BLACK, cuts=2)

def mo_vest():
    VEST = M('protection', '#121a2e', 0.55)
    def v_(c, f): return 0.64 < c.z < 0.985 and body_bone(c) in ('hips', 'spine', 'chest')
    shell('gilet_mo', v_, 0.024, VEST, cuts=1, solid=True)
    for s, sd in ((1, 'L'), (-1, 'R')):
        top = on_body((s * (SHX + 0.01), 0, 1.25), (0, 0, -1), 0.0)
        to_bone(ell('epauliere_' + sd, top + Vector((s * 0.01, 0, -0.02)), (0.1, 0.1, 0.06), M('protection_dure', '#1a2442', 0.3, coat=0.6), rot=(0, s * -0.4, 0), keep_above=-0.2), 'upperarm_' + sd)
    to_bone(box('ecusson', on_body((0.08, 0, 0.9), (0, -1, 0), 0.028), (0.075, 0.006, 0.03), WHITE, bevel=0.003), 'chest')
    to_bone(box('dos', on_body((0, 0, 0.88), (0, 1, 0), 0.028), (0.2, 0.006, 0.05), WHITE, bevel=0.003), 'chest')

# ---------------------------------------------------------------- couvre-chefs et accessoires
def cap():
    """Casquette de sport : calotte six pans qui épouse le crâne, visière arrondie au dessous foncé (lisible de face)."""
    CAP = M('casquette', C['cap'], 0.6); UNDER = M('dessous_visiere', '#26322a', 0.75); SEAM = M('couture', '#b3201c', 0.6)
    CC = Vector((0, 0.012, 1.405)); CR = Vector((0.322, 0.3, 0.29))
    n = Vector((0, 0.27, 0.96)).normalized(); p0 = Vector((0, -0.25, 1.505))   # bord : au front devant, plus bas derrière
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=28, radius=1.0); smooth(bm); xf(bm, CR, None, CC)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p0, plane_no=n, clear_inner=True)
    to_bone(mk('calotte', bm, CAP), 'head')
    def on_crown(a, e, out=0.003):
        p = CC + Vector((CR.x * math.cos(e) * math.cos(a), CR.y * math.cos(e) * math.sin(a), CR.z * math.sin(e)))
        nr = Vector(((p.x - CC.x) / CR.x ** 2, (p.y - CC.y) / CR.y ** 2, (p.z - CC.z) / CR.z ** 2)).normalized()
        return p + nr * out
    for k in range(6):   # coutures des pans
        a = math.radians(-60 + 60 * k)
        pts = [q for q in (on_crown(a, math.radians(84 - j * 12)) for j in range(9)) if (q - p0).dot(n) > 0.012]
        if len(pts) >= 2: to_bone(tube('couture%d' % k, pts, [0.0042] * len(pts), SEAM, res=3, bres=2), 'head')
    to_bone(ell('bouton', CC + Vector((0, 0, CR.z - 0.002)), (0.03, 0.03, 0.016), CAP, seg=16, ring=8), 'head')
    A0 = math.radians(64)
    def edge(a):   # point du bord avant de la calotte, dans la direction a
        y = CC.y + CR.y * math.sin(a); z = p0.z - n.y / n.z * (y - p0.y)
        k = math.sqrt(max(1e-4, 1 - ((z - CC.z) / CR.z) ** 2))
        return Vector((CR.x * k * math.cos(a), CC.y + CR.y * k * math.sin(a), z))
    def vis(u, v, lift=0.0):
        a = -math.pi / 2 - A0 + 2 * A0 * u
        f = max(0.0, math.cos((a + math.pi / 2) / A0 * math.pi / 2))
        side = (2 * u - 1) ** 2
        return edge(a) + Vector((math.cos(a), math.sin(a), 0)) * (0.2 * f ** 0.55 * v) + Vector((0, 0, -0.032 * v - 0.018 * v * v - 0.03 * side * v + lift))
    to_bone(param('visiere', lambda u, v: vis(u, v), 36, 6, CAP, cu=False, cv=False, flip=True), 'head')
    to_bone(param('visiere_dessous', lambda u, v: vis(u, v, -0.012), 36, 6, UNDER, cu=False, cv=False), 'head')
    rim = [vis(i / 36, 1.0, -0.006) for i in range(37)]
    to_bone(tube('bord_visiere', rim, [0.0065] * len(rim), CAP, res=2, bres=2), 'head')

def kepi():
    BODYK = M('kepi', '#141c33', 0.5); BAND = M('bandeau', '#0d0d0d', 0.4)
    tilt = (0.13, 0, 0)
    R = Euler(tilt).to_matrix(); base = Vector((0, 0.012, 1.525))
    k = cyl('kepi', base + R @ Vector((0, 0, 0.0)), base + R @ Vector((0, 0, 0.21)), 0.25, 0.232, BODYK, seg=40)
    to_bone(k, 'head')
    to_bone(cyl('bandeau', base + R @ Vector((0, 0, -0.002)), base + R @ Vector((0, 0, 0.06)), 0.253, 0.252, BAND, seg=40), 'head')
    to_bone(torus('galon', base + R @ Vector((0, 0, 0.062)), 0.252, 0.006, SILVER, rot=tilt, nv=8), 'head')
    to_bone(torus('jugulaire', base + R @ Vector((0, 0, 0.035)), 0.256, 0.004, SILVER, rot=(tilt[0], 0, 0), arc=math.pi * 0.7, start=-math.pi * 0.85, nv=6), 'head')
    out = [(0.19 * math.cos(a), 0.15 * math.sin(a)) for a in [math.pi + math.pi * kk / 20 for kk in range(21)]]
    def place(u, v, d):
        p = Vector((u, -0.215 + v * 1.1, 1.53 - 0.55 * v * v - 0.01 * d)); return p
    to_bone(plate('visiere', out, place, M('vernis', '#0a0a0a', 0.15, coat=1.0), flat=False), 'head')
    g = base + R @ Vector((0, -0.252, 0.12))
    to_bone(ell('grenade', g, (0.02, 0.012, 0.022), SILVER, seg=14, ring=10), 'head')
    to_bone(cyl('flamme', g + Vector((0, 0, 0.012)), g + Vector((0, 0, 0.055)), 0.017, 0.002, SILVER, seg=12), 'head')

def bowler():
    B = M('melon', '#121212', 0.32, coat=0.3)
    c = Vector((0, 0.01, 1.585))
    parts = [ell('calotte', c, (0.205, 0.212, 0.175), B, keep_above=-0.12),
             torus('bord', c + Vector((0, 0, -0.008)), 0.245, 0.03, B, sz=0.45, nv=12),
             cyl('bord_plat', c + Vector((0, 0, -0.014)), c + Vector((0, 0, -0.004)), 0.25, 0.25, B, seg=40),
             cyl('ruban', c + Vector((0, 0, -0.004)), c + Vector((0, 0, 0.034)), 0.21, 0.209, M('ruban', '#5a1418', 0.45), seg=40)]
    # un seul objet « chapeau » (pivot à sa base) pour pouvoir le soulever en saluant
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    hat = bpy.context.view_layer.objects.active; hat.name = 'chapeau'
    set_origin(hat, c + Vector((0, 0, -0.02))); hat.rotation_euler = (0.06, 0.1, 0)
    to_bone(hat, 'head')

def helmet():
    SH = M('casque', '#1f2e55', 0.25, coat=0.9)
    hc = Vector((0, 0.022, 1.395)); hr = Vector((0.33, 0.325, 0.315))
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=26, radius=1.0); smooth(bm)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, -0.1), plane_no=(0, 0, 1), clear_inner=True)
    xf(bm, hr, None, hc)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -0.16, 1.46), plane_no=Vector((0, -0.86, -0.5)).normalized(), clear_outer=True)
    rim = [v.co.copy() for v in bm.verts if v.is_boundary]
    to_bone(mk('casque', bm, SH), 'head')
    rim.sort(key=lambda p: math.atan2(p.y - hc.y, p.x))
    rim = rim[::2]
    to_bone(tube('bourrelet', rim, [0.014] * len(rim), M('joint', '#0c0c0c', 0.6), closed=True, res=2), 'head')
    def visor(u, v):
        a = math.radians(-90 - 58 + u * 116); e = math.radians(24 + v * 30)
        return hc + Vector((math.cos(e) * math.cos(a) * hr.x * 1.06, math.cos(e) * math.sin(a) * hr.y * 1.06, math.sin(e) * hr.z * 1.06))
    to_bone(param('visiere', visor, 24, 6, M('visiere', '#22303d', 0.08, 0.3, coat=1.0), cu=False, cv=False), 'head')
    to_bone(ell('grenade', surf(0, 1.505, 0.055), (0.026, 0.012, 0.028), GOLD, seg=14, ring=10), 'head')
    def guard(u, v):
        a = math.radians(40 + u * 100); e = math.radians(-6 - v * 18)
        return hc + Vector((math.cos(e) * math.cos(a) * hr.x * 1.01, math.cos(e) * math.sin(a) * hr.y * 1.01, math.sin(e) * hr.z * 1.01 + 0.02))
    to_bone(param('nuquiere', guard, 20, 4, SH, cu=False, cv=False), 'head')
    pts = [Vector((0.27, 0.0, 1.34)), surf(0.2, 1.14, 0.03), surf(0, 1.06, 0.03), surf(-0.2, 1.14, 0.03), Vector((-0.27, 0.0, 1.34))]
    to_bone(tube('jugulaire', pts, [0.008] * 5, M('joint', '#0c0c0c', 0.6)), 'head')

def mustache():
    MU = M('moustache', C['mustache'], 0.6)
    for s, sd in ((1, 'L'), (-1, 'R')):
        if KIND == 'rascaniers':
            spec = [(0.0, 1.258, 0.016, 0.024), (0.055, 1.248, 0.018, 0.03), (0.11, 1.252, 0.014, 0.022), (0.152, 1.284, 0.012, 0.013), (0.148, 1.318, 0.012, 0.009), (0.126, 1.31, 0.012, 0.006)]
        else:
            spec = [(0.0, 1.262, 0.02, 0.03), (0.065, 1.25, 0.02, 0.03), (0.115, 1.218, 0.015, 0.02)]
        pts = [surf(s * x, z, o) for x, z, o, r in spec]
        to_bone(tube('moustache_' + sd, pts, [r for x, z, o, r in spec], MU), 'head')

def beard():
    """Barbe courte bien taillée : suit la mâchoire, laisse les joues et le dessous de la bouche dégagés, bord net."""
    BEARD = M('barbe', C['hair'], 0.9)
    def head_pt(a, e, k):   # point du visage (joues comprises) dans la direction azimut a / élévation e, gonflé de k
        x, y, z = math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)
        cheek = math.exp(-((z + 0.35) / 0.35) ** 2) * (1 - abs(y)) * 0.06
        return HC + Vector((x * (1 + cheek) * HR.x, y * HR.y, z * HR.z)) * k
    A1 = math.radians(78)   # la barbe s'arrête un peu avant les oreilles
    def top_e(a):           # bord haut : sous la bouche devant, remonte jusqu'aux pattes
        return math.radians(-33 + 33 * sm(0.25, 1.0, abs(a + math.pi / 2) / A1))
    def pt_(u, v, k=1.04):
        a = -math.pi / 2 - A1 + 2 * A1 * u; e0 = math.radians(-82)
        return head_pt(a, e0 + (top_e(a) - e0) * v, k)
    to_bone(param('barbe', pt_, 56, 14, BEARD, cu=False, cv=False), 'head')
    rim = [pt_(0, j / 8, 1.03) for j in range(9)] + [pt_(i / 56, 1.0, 1.03) for i in range(1, 56)] + [pt_(1, 1 - j / 8, 1.03) for j in range(9)]
    to_bone(tube('bord_barbe', rim, [0.0085] * len(rim), BEARD, res=2, bres=2), 'head')

def whistle(c=(0, 0, 0.84)):
    cord = [Vector((0.075, 0.03, 1.035)), Vector((0.105, -0.06, 0.99)), Vector((0.05, -0.16, 0.895)),
            on_body((0, 0, 0.855), (0, -1, 0), 0.014),
            Vector((-0.05, -0.16, 0.895)), Vector((-0.105, -0.06, 0.99)), Vector((-0.075, 0.03, 1.035)), Vector((0, 0.075, 1.05))]
    for p in cord[:3] + cord[4:7]:
        p.y = min(p.y, on_body((p.x, 0, p.z), (0, -1, 0), 0.012).y) if p.y < 0 else p.y
    to_bone(tube('cordon', cord, [0.0055] * len(cord), M('cordon', '#e0322f' if KIND == 'tuaire' else '#ffffff', 0.5), closed=True, res=6), 'chest')
    w = on_body((0, 0, 0.835), (0, -1, 0), 0.03)
    MET = M('metal', '#c9ced4', 0.22, 1.0)
    to_bone(cyl('sifflet', w + Vector((-0.03, 0, 0)), w + Vector((0.02, 0, 0)), 0.018, 0.018, MET, seg=20), 'chest')
    to_bone(box('embout', w + Vector((0.035, 0, 0.006)), (0.03, 0.02, 0.014), MET, bevel=0.004), 'chest')

def stopwatch():
    a, b = Vector(BONES['hand_R'][0]), Vector(BONES['hand_R'][1]); c = a + (b - a).normalized() * 0.06 + Vector((0, -0.05, 0.0))
    MET = M('metal', '#c9ced4', 0.22, 1.0)
    to_bone(cyl('chrono', c + Vector((0, 0.012, 0)), c + Vector((0, -0.012, 0)), 0.048, 0.048, MET, seg=32), 'hand_R')
    to_bone(cyl('cadran', c + Vector((0, -0.0125, 0)), c + Vector((0, -0.0135, 0)), 0.04, 0.04, WHITE, seg=32), 'hand_R')
    to_bone(box('aiguille', c + Vector((0.0, -0.016, 0.014)), (0.004, 0.002, 0.03), M('rouge', '#e0322f', 0.4), bevel=0.0), 'hand_R')
    to_bone(cyl('remontoir', c + Vector((0, 0, 0.048)), c + Vector((0, 0, 0.066)), 0.01, 0.01, MET, seg=16), 'hand_R')

def cane():
    a, b = Vector(BONES['hand_R'][0]), Vector(BONES['hand_R'][1]); h = a + (b - a).normalized() * 0.06 + Vector((0, -0.02, 0))
    WOOD = M('bois', '#3b2010', 0.35, coat=0.6)
    to_bone(cyl('canne', h + Vector((0, 0, 0.04)), Vector((h.x - 0.06, h.y - 0.08, 0.005)), 0.013, 0.011, WOOD, seg=16), 'hand_R')
    to_bone(ell('pommeau', h + Vector((0, 0, 0.065)), (0.03, 0.03, 0.026), GOLD, seg=20, ring=12), 'hand_R')

def monocle():
    c = surf(-0.102, 1.37, 0.022)
    to_bone(torus('monocle', c, 0.062, 0.007, GOLD, rot=(math.pi / 2 - 0.15, 0, 0), nv=8), 'head')
    pts = [c + Vector((-0.04, 0.0, -0.045)), surf(-0.2, 1.27, 0.012), Vector((-0.27, -0.02, 1.25))]
    to_bone(tube('cordon_monocle', pts, (0.003, 0.003, 0.003), GOLD), 'head')

def shield():
    a, b = Vector(BONES['hand_L'][0]), Vector(BONES['hand_L'][1]); h = a + (b - a).normalized() * 0.06
    c = h + Vector((0.04, -0.16, 0.1))
    c = h + Vector((0.07, -0.06, 0.12))
    sh = box('bouclier', c, (0.44, 0.026, 0.78), M('polycarbonate', '#bcd9f2', 0.05, alpha=0.35), rot=(0.05, 0, -1.05), bevel=0.03, seg=4)
    set_origin(sh, h); to_bone(sh, 'hand_L')
    band = box('bande_bouclier', c + Euler((0.05, 0, -1.05)).to_matrix() @ Vector((0, -0.017, 0.26)), (0.4, 0.006, 0.055), WHITE, rot=(0.05, 0, -1.05), bevel=0.003)
    to_bone(band, 'hand_L')

# ---------------------------------------------------------------- assemblage
build_head(); hands(); feet()
if KIND in ('dupont', 'tuaire'): tracksuit()
if C.get('belt'): belt()
if KIND == 'jaamour': gendarme_polo()
if C.get('vest_mo'): mo_vest()
if C.get('coat'): three_piece()
if C.get('ceremonie'): ceremonie()

if KIND == 'dupont':
    hair_cap((0, -0.12, 1.505), (0, -0.78, -0.62))
    to_bone(torus('bandeau', (0, 0.0, 1.465), 0.268, 0.024, M('bandeau', '#ff4fa0', 0.6), rot=(-0.16, 0, 0), sy=0.97, nv=12), 'head')
    base = Vector((0, 0.17, 1.62))
    tail = tube('queue', [base, base + Vector((0, 0.1, 0.07)), base + Vector((0, 0.21, 0.0)), base + Vector((0, 0.25, -0.14)),
                          base + Vector((0, 0.23, -0.28)), base + Vector((0, 0.18, -0.37))], (0.062, 0.08, 0.08, 0.066, 0.045, 0.014), HAIR)
    set_origin(tail, base); to_bone(tail, 'head')
    to_bone(torus('chouchou', base + Vector((0, 0.012, 0.008)), 0.05, 0.02, M('chouchou', '#ff4fa0', 0.5), rot=(math.pi / 2 - 0.9, 0, 0), nv=10), 'head')
    for s_ in (1, -1):
        to_bone(ell('boucle_oreille', (s_ * 0.296, -0.01, 1.29), (0.012, 0.012, 0.012), GOLD, seg=12, ring=8), 'head')
    whistle()
elif KIND == 'tuaire':
    hair_cap((0, -0.1, 1.44), (0, -0.7, -0.7)); cap(); stopwatch()
elif KIND == 'jaamour':
    hair_cap((0, -0.05, 1.42), (0, -0.7, -0.7)); kepi(); beard()
    for s, sd in ((1, 'L'), (-1, 'R')):
        spec = [(0.0, 1.262, 0.018, 0.02), (0.06, 1.252, 0.018, 0.02), (0.1, 1.228, 0.016, 0.015), (0.112, 1.2, 0.016, 0.012)]
        to_bone(tube('moustache_' + sd, [surf(s * x, z, o) for x, z, o, r in spec], [r for *_, r in spec], M('barbe', C['hair'], 0.9)), 'head')
elif KIND == 'rascaniers':
    hair_cap((0, -0.05, 1.42), (0, -0.7, -0.7)); kepi(); mustache()
elif KIND == 'legay':
    helmet(); mustache(); shield()

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action='SELECT')
kw = dict(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_skins=True,
          export_animations=False, export_morph=False, export_texcoords=False, export_cameras=False, export_lights=False)
try: bpy.ops.export_scene.gltf(**kw)
except TypeError:
    for k in ('export_texcoords', 'export_cameras', 'export_lights', 'export_morph', 'export_animations'): kw.pop(k, None)
    bpy.ops.export_scene.gltf(**kw)
import os
print('OK', OUT, os.path.getsize(OUT))

# ---------------------------------------------------------------- aperçu (rendu Cycles)
if PREVIEW:
    if POSE:
        bpy.context.view_layer.objects.active = ARM; bpy.ops.object.mode_set(mode='POSE')
        def rot(bn, axis, ang):
            pb = ARM.pose.bones[bn]; B = pb.bone.matrix_local.to_quaternion()
            pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = B.inverted() @ Quaternion(axis, ang) @ B
        rot('upperarm_L', (0, 1, 0), -2.2); rot('upperarm_R', (1, 0, 0), -1.2); rot('forearm_R', (1, 0, 0), -1.4)
        rot('thigh_L', (1, 0, 0), -1.1); rot('shin_L', (1, 0, 0), 1.5); rot('spine', (1, 0, 0), 0.25); rot('head', (0, 0, 1), 0.4)
        bpy.ops.object.mode_set(mode='OBJECT')
    cam = link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam')))
    cam.location = (1.15, -3.3, 1.15); cam.rotation_euler = (math.radians(86), 0, math.radians(19)); cam.data.lens = 45
    bpy.context.scene.camera = cam
    key = link(bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA'))); key.data.energy = 260; key.data.size = 2
    key.location = (1.6, -2.2, 2.6); key.rotation_euler = (math.radians(50), 0, math.radians(35))
    rim = link(bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA'))); rim.data.energy = 160; rim.data.size = 2
    rim.location = (-1.6, 2.0, 2.2); rim.rotation_euler = (math.radians(-60), 0, math.radians(-140))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.32, 0.45, 0.36, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8
    gm = M('sol', '#2f6b45', 0.9)
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=1.6); mk('sol', bm, gm)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.device = 'CPU'
    sc.render.resolution_x = 480; sc.render.resolution_y = 640; sc.render.filepath = PREVIEW
    sc.view_settings.view_transform = 'AgX'
    bpy.ops.render.render(write_still=True)
    print('PREVIEW', PREVIEW)
