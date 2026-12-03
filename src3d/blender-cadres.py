# Génère les 5 cadres du mode carrière dans Blender, exporte un .glb par personnage (hiérarchie nommée pour l'animation web)
import bpy, math, sys, os
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]
KIND = sys.argv[sys.argv.index('--') + 2]
RENDER = len(sys.argv) > sys.argv.index('--') + 3

L = {
 'dupont': dict(female=1, top=(0.08,0.25,0.85), bottom=(0.05,0.12,0.4), stripe=(1,1,1), skin=(0.93,0.72,0.6), hair=(0.42,0.2,0.08), shoes=(0.95,0.95,0.95), whistle=1, brow=0.25),
 'tuaire': dict(top=(0.05,0.05,0.07), bottom=(0.05,0.05,0.07), stripe=(0.85,0.1,0.1), skin=(0.86,0.62,0.47), hair=(0.15,0.1,0.06), shoes=(0.95,0.95,0.95), cap=(0.85,0.1,0.1), whistle=1, brow=0.0),
 'jaamour': dict(top=(0.15,0.27,0.55), bottom=(0.1,0.15,0.3), skin=(0.68,0.45,0.3), hair=(0.06,0.05,0.04), shoes=(0.03,0.03,0.03), kepi=1, beard=1, brow=-0.2),
 'rascaniers': dict(top=(0.2,0.21,0.24), bottom=(0.15,0.16,0.18), vest=(0.4,0.28,0.18), coat=(0.1,0.11,0.13), skin=(0.94,0.76,0.64), hair=(0.82,0.82,0.82), mustache=(0.9,0.9,0.9), tie=(0.5,0.08,0.08), bowler=1, cane=1, shoes=(0.2,0.12,0.06), brow=0.25),
 'legay': dict(top=(0.12,0.18,0.33), bottom=(0.09,0.13,0.25), skin=(0.88,0.66,0.52), hair=(0.2,0.14,0.08), shoes=(0.03,0.03,0.03), helmet=1, shield=1, wide=1.25, mustache=(0.22,0.15,0.08), brow=-0.35),
}[KIND]

bpy.ops.wm.read_factory_settings(use_empty=True)
MATS = {}
def mat(name, col, rough=0.6, metal=0.0, sss=0.0, alpha=1.0, clear=0.0):
    key = (name, col)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
    if clear: b.inputs['Coat Weight'].default_value = clear
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'BLENDED'
    MATS[key] = m; return m

SKIN = mat('peau', L['skin'], 0.45, sss=0.05)
def empty(name, parent=None, loc=(0,0,0)):
    o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o)
    o.location = loc
    if parent: o.parent = parent
    return o
def finish(o, m, parent, sub=2, smooth=True):
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if sub:
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    o.parent = parent; return o
def sphere(name, parent, loc, scale, m, sub=1, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=(0,0,0))
    o = bpy.context.object; o.name = name; o.scale = scale; o.location = loc
    return finish(o, m, parent, sub)
def capsule(name, parent, a, b, r1, r2, m, sub=1):
    # cylindre arrondi entre deux points
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=1, depth=1)
    o = bpy.context.object; o.name = name
    for v in o.data.vertices:
        t = v.co.z + 0.5; r = r1 + (r2 - r1) * t; v.co.x *= r; v.co.y *= r
    o.scale = (1, 1, d.length); o.location = (a + b) / 2
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0,0,1)).rotation_difference(d.normalized())
    finish(o, m, parent, sub)
    sphere(name + '_a', parent, a, (r1, r1, r1), m, 1, 12); sphere(name + '_b', parent, b, (r2, r2, r2), m, 1, 12)
    return o
def skin(name, parent, pts, m, sub=2):
    # pts : liste (x, y, z, rayon) reliés en chaîne -> membre organique lisse
    me = bpy.data.meshes.new(name); me.from_pydata([p[:3] for p in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    sk = o.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = True
    for i, p in enumerate(pts): o.data.skin_vertices[0].data[i].radius = (p[3], p[3])
    o.data.skin_vertices[0].data[0].use_root = True
    sd = o.modifiers.new('s', 'SUBSURF'); sd.levels = sub; sd.render_levels = sub
    o.data.materials.append(m); o.parent = parent; return o
def box(name, parent, loc, size, m, bevel=0.02, sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size
    finish(o, m, parent, sub, smooth=False)
    if bevel: bm = o.modifiers.new('b', 'BEVEL'); bm.width = bevel; bm.segments = 3
    return o
def torus(name, parent, loc, R, r, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=32, minor_segments=10)
    o = bpy.context.object; o.name = name; return finish(o, m, parent, 0)
def cyl(name, parent, loc, r, h, m, rot=(0,0,0), r2=None, sub=0):
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r, radius2=r2 if r2 is not None else r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o = finish(o, m, parent, sub)
    bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.01; bv.segments = 2; return o

W = L.get('wide', 1.0); F = L.get('female', 0)
TOP = mat('haut', L['top'], 0.8); BOT = mat('bas', L['bottom'], 0.8); SHOE = mat('chaussures', L['shoes'], 0.35, clear=0.4)
HAIR = mat('cheveux', L['hair'], 0.45); WHITE = mat('blanc', (0.97,0.97,0.97), 0.3); DARK = mat('noir', (0.02,0.02,0.02), 0.25)
GOLD = mat('or', (0.85,0.65,0.2), 0.3, 1.0)

root = empty('root'); body = empty('body', root); 
# --- jambes (pivot hanche) ---
for s, n in ((-1, 'legL'), (1, 'legR')):
    piv = empty(n, body, (s * 0.13 * W, 0, 0.92))
    k = 0.9 if F else 1
    skin(n + '_m', piv, [(0,0,0.02,0.115*k*W), (0,-0.01,-0.4,0.085*k), (0,0,-0.82,0.065)], BOT)
    sphere(n + '_shoe', piv, (0, -0.06, -0.88), (0.09, 0.16, 0.07), SHOE, 2)
    if 'stripe' in L: skin(n + '_st', piv, [(s*0.1*k*W,0,0.0,0.014), (s*0.078*k,-0.01,-0.4,0.014), (s*0.06,0,-0.76,0.012)], mat('bande', L['stripe'], 0.5), 1)
# --- buste ---
torso = empty('torso', body, (0, 0, 0.92))
wf = 0.86 if F else 1
skin('buste', torso, [(0,0,0.0,0.17*W*(1.08 if F else 1)), (0,0,0.2,0.16*W*wf), (0,0,0.45,0.2*W*wf), (0,0,0.62,0.15*W), (0,0,0.74,0.075)], TOP)
o = bpy.data.objects['buste']; o.scale = (1.15, 0.78, 1)
skin('bassin', torso, [(0,0,-0.06,0.16*W*(1.1 if F else 1)), (0,0,0.08,0.165*W)], BOT); bpy.data.objects['bassin'].scale = (1.15, 0.8, 1)
if F: sphere('poitrine', torso, (0, -0.07, 0.42), (0.17, 0.09, 0.08), TOP, 2)
if 'stripe' in L: box('zip', torso, (0,-0.165*W,0.33), (0.018, 0.01, 0.62), mat('bande', L['stripe'], 0.5), 0.004)
if 'vest' in L:
    sphere('gilet', torso, (0, -0.04, 0.35), (0.235, 0.16, 0.34), mat('gilet', L['vest'], 0.7), 2)
    box('chemise', torso, (0, -0.19, 0.6), (0.12, 0.03, 0.18), WHITE, 0.01)
    box('cravate', torso, (0, -0.205, 0.5), (0.055, 0.02, 0.3), mat('cravate', L['tie'], 0.4), 0.01)
    for k in range(3): sphere('bouton%d' % k, torso, (0, -0.2, 0.18 + k * 0.09), (0.015,0.01,0.015), GOLD, 0)
if 'coat' in L:
    COAT = mat('manteau', L['coat'], 0.85)
    cyl('manteau', torso, (0, 0.02, 0.05), 0.33, 1.15, COAT, r2=0.27)
    box('revers_g', torso, (-0.13, -0.2, 0.55), (0.08, 0.02, 0.28), COAT, 0.01).rotation_euler = (0, 0.3, 0)
    box('revers_d', torso, (0.13, -0.2, 0.55), (0.08, 0.02, 0.28), COAT, 0.01).rotation_euler = (0, -0.3, 0)
if L.get('whistle'):
    torus('cordon', torso, (0, -0.06, 0.62), 0.16, 0.008, WHITE, (1.25, 0, 0))
    sphere('sifflet', torso, (0, -0.2, 0.42), (0.025, 0.045, 0.025), mat('metal', (0.8,0.8,0.82), 0.2, 1.0), 0)
if L.get('kepi') or L.get('helmet'):
    cyl('ceinturon', torso, (0, 0, 0.08), 0.235 * W, 0.06, DARK)
    box('boucle', torso, (0, -0.24 * W, 0.08), (0.06, 0.02, 0.05), GOLD, 0.005)
if L.get('helmet'):
    box('gilet_mo', torso, (0, -0.06, 0.38), (0.48 * W, 0.34, 0.5), mat('protection', (0.08,0.12,0.22), 0.7), 0.06, 1)
    box('ecusson', torso, (0, -0.24, 0.55), (0.14, 0.01, 0.05), mat('ecusson', (0.95,0.95,0.95), 0.6), 0.005)
# --- bras (pivot épaule) ---
for s, n in ((-1, 'armL'), (1, 'armR')):
    piv = empty(n, torso, (s * 0.27 * W * (0.9 if F else 1), 0, 0.62))
    sleeve = mat('manteau', L['coat'], 0.85) if 'coat' in L else TOP
    skin(n + '_m', piv, [(0,0,0.02,0.085*W), (s*0.02,0.01,-0.26,0.065*W), (s*0.03,-0.01,-0.56,0.055)], sleeve)
    sphere(n + '_main', piv, (s*0.035, -0.015, -0.6), (0.055, 0.04, 0.075), SKIN, 2)
    sphere(n + '_pouce', piv, (s*0.01, -0.045, -0.6), (0.02, 0.02, 0.035), SKIN, 1)
    if n == 'armR' and L.get('cane'):
        capsule('canne', piv, (s*0.04,-0.05,-0.6), (s*0.06,-0.08,-1.45), 0.015, 0.015, mat('bois', (0.25,0.13,0.05), 0.4), 0)
        sphere('pommeau', piv, (s*0.04,-0.05,-0.56), (0.035,0.035,0.035), GOLD, 1)
    if n == 'armL' and L.get('shield'):
        sh = empty('bouclier', piv, (s*0.12, -0.2, -0.45))
        box('plaque', sh, (0,0,0), (0.55, 0.03, 1.0), mat('poly', (0.75,0.88,1.0), 0.05, alpha=0.22), 0.03)
        box('bande', sh, (0,-0.02,0.3), (0.4, 0.01, 0.07), WHITE, 0.005)
# --- tête ---
head = empty('head', torso, (0, 0, 0.8)); head.scale = (1.18, 1.18, 1.18)
cyl('cou', head, (0,0,-0.06), 0.068, 0.16, SKIN)
skin('crane', head, [(0,0.01,0.3,0.17), (0,-0.01,0.17,0.19), (0,-0.04,0.05,0.14 if F else 0.155)], SKIN); bpy.data.objects['crane'].scale = (1, 1.02, 1)
for s in (-1, 1):
    sphere('oreille%d' % s, head, (s*0.2, 0.01, 0.15), (0.03, 0.05, 0.065), SKIN, 1)
    sphere('oeil%d' % s, head, (s*0.075, -0.175, 0.19), (0.04, 0.03, 0.042), WHITE, 1)
    sphere('iris%d' % s, head, (s*0.075, -0.2, 0.19), (0.022, 0.012, 0.024), mat('iris', (0.25,0.15,0.07) if KIND != 'dupont' else (0.15,0.35,0.2), 0.2), 0)
    sphere('pupille%d' % s, head, (s*0.075, -0.208, 0.19), (0.011, 0.006, 0.012), DARK, 0)
    b = box('sourcil%d' % s, head, (s*0.08, -0.19, 0.255), (0.07, 0.015, 0.014), HAIR if not L.get('helmet') else mat('s', (0.15,0.1,0.05)), 0.006)
    b.rotation_euler = (0, s * L['brow'], 0)
    sphere('joue%d' % s, head, (s*0.12, -0.15, 0.1), (0.045,0.02,0.03), mat('joue', (0.95,0.5,0.45), 0.6, alpha=0.5), 1)
    if F:
        for k in range(3): box('cil%d%d' % (s,k), head, (s*(0.05+k*0.025), -0.205, 0.225), (0.004, 0.004, 0.02), DARK, 0).rotation_euler = (0, s*(k-1)*0.4, 0)
sphere('nez', head, (0, -0.215, 0.13), (0.03, 0.04, 0.045), SKIN, 1)
sphere('bouche', head, (0, -0.185, 0.05), (0.055, 0.015, 0.012), mat('levres', (0.7,0.25,0.3) if F else (0.55,0.25,0.22), 0.4), 1)
if 'mustache' in L:
    MU = mat('moustache', L['mustache'], 0.6)
    for s in (-1, 1):
        capsule('moust%d' % s, head, (0, -0.2, 0.085), (s*0.09, -0.17, 0.075 + (0.03 if KIND == 'rascaniers' else 0)), 0.02, 0.01, MU, 1)
        if KIND == 'rascaniers': torus('boucle%d' % s, head, (s*0.11, -0.165, 0.1), 0.022, 0.008, MU, (1.57, 0, 0))
if L.get('beard'):
    sphere('barbe', head, (0, -0.05, 0.02), (0.18, 0.16, 0.12), HAIR, 2)
# cheveux / couvre-chefs
if F:
    sphere('cheveux', head, (0, 0.05, 0.28), (0.21, 0.2, 0.19), HAIR, 2)
    sphere('frange', head, (0, -0.1, 0.36), (0.17, 0.08, 0.05), HAIR, 2)
    for s2 in (-1, 1): sphere('meche%d' % s2, head, (s2*0.18, -0.02, 0.17), (0.05, 0.12, 0.14), HAIR, 2)
    sphere('elastique', head, (0, 0.21, 0.26), (0.04, 0.03, 0.04), mat('rose', (0.95,0.3,0.6), 0.4), 1)
    capsule('queue', head, (0, 0.23, 0.26), (0, 0.32, -0.05), 0.06, 0.025, HAIR, 1)
elif not (L.get('helmet') or L.get('bowler') or L.get('kepi') or L.get('cap')):
    sphere('cheveux', head, (0, 0.02, 0.27), (0.205, 0.215, 0.17), HAIR, 2)
if L.get('cap'):
    C = mat('casquette', L['cap'], 0.7)
    sphere('casquette', head, (0, 0, 0.3), (0.21, 0.22, 0.13), C, 2)
    box('visiere', head, (0, -0.22, 0.31), (0.2, 0.13, 0.015), C, 0.02, 1)
if L.get('kepi'):
    K = mat('kepi', (0.07,0.1,0.22), 0.5)
    cyl('kepi', head, (0, 0.01, 0.39), 0.19, 0.17, K, r2=0.2)
    cyl('galon', head, (0, 0.01, 0.315), 0.205, 0.03, GOLD)
    box('visiere', head, (0, -0.2, 0.31), (0.18, 0.12, 0.012), DARK, 0.02, 1)
    sphere('grenade', head, (0, -0.2, 0.4), (0.025, 0.01, 0.035), GOLD, 0)
if L.get('bowler'):
    B = mat('melon', (0.03,0.03,0.03), 0.35)
    sphere('melon', head, (0, 0.01, 0.37), (0.19, 0.2, 0.15), B, 2)
    cyl('bord', head, (0, 0.01, 0.33), 0.27, 0.015, B)
    cyl('ruban', head, (0, 0.01, 0.35), 0.193, 0.035, mat('ruban', (0.4,0.06,0.06), 0.4))
    sphere('cheveux', head, (0, 0.06, 0.2), (0.205, 0.18, 0.15), HAIR, 2)
if L.get('helmet'):
    H = mat('casque', (0.08,0.12,0.24), 0.25, clear=0.8)
    sphere('casque', head, (0, 0.02, 0.26), (0.25, 0.26, 0.23), H, 2)
    cyl('bord_casque', head, (0, 0.02, 0.15), 0.255, 0.04, H, r2=0.26)
    box('insigne', head, (0, -0.24, 0.36), (0.07, 0.01, 0.04), GOLD, 0.005)
    box('visiere', head, (0, -0.2, 0.42), (0.36, 0.05, 0.1), mat('visiere', (0.7,0.85,1.0), 0.05, alpha=0.45), 0.03, 1)

if W != 1.0 or KIND == 'legay': root.scale = (1.12, 1.12, 1.12)
for o in bpy.data.objects:
    if o.type == 'MESH':
        for md in list(o.modifiers): pass
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT')
print('OK', OUT, os.path.getsize(OUT))
if RENDER:
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam)
    cam.location = (0.6, -3.6, 1.35); cam.rotation_euler = (math.radians(84), 0, math.radians(9)); cam.data.lens = 50
    bpy.context.scene.camera = cam
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.5; sun.rotation_euler = (0.8, 0.2, 0.6); bpy.context.collection.objects.link(sun)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.15,0.35,0.2,1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.2; bpy.context.scene.world = w
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
    sc.render.resolution_x = 420; sc.render.resolution_y = 600; sc.render.filepath = OUT.replace('.glb', '.png')
    bpy.ops.render.render(write_still=True)
