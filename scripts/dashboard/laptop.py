"""Renders the laptop of the dashboard banner: public/dashboard/studio.webp

  pip install bpy pillow
  python3 scripts/dashboard/laptop.py screen.png out.png [width] [samples]

screen.png is one picture of the live screen (training.ts), so that its light falls on the keys and the floor.
It also prints where the four corners of the display are. Hero.tsx places the live screen there.
"""
import json, math, sys
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

SCREEN, OUT = sys.argv[1], sys.argv[2]
WIDTH = int(sys.argv[3]) if len(sys.argv) > 3 else 1050
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 48

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
C = S.collection


def material(name, color, metal=0.0, rough=0.5, coat=0.0, glow=None, power=0.0, grain=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.04
    if glow:
        b.inputs["Emission Color"].default_value = (*glow, 1)
        b.inputs["Emission Strength"].default_value = power
    if grain:  # bead-blasted aluminium: a very fine grain that breaks up the reflections
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = 420
        bump = n.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.002
        l.new(t.outputs["Fac"], bump.inputs["Height"])
        l.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def slab(name, w, d, h, r, mat, edge=0.012, at=(0, 0, 0), parent=None, seg=10):
    """A flat block with round corners and softly rounded edges. Its bottom is at z = 0."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    n = len(pts)
    v = [(x, y, 0) for x, y in pts] + [(x, y, h) for x, y in pts]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me)
    C.objects.link(o)
    me.materials.append(mat)
    if edge:
        b = o.modifiers.new("edge", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = edge, 4, "ANGLE", math.radians(40)
        b.harden_normals = True
    for p in me.polygons:
        p.use_smooth = True
    o.location = at
    o.parent = parent
    return o


ALU = material("aluminium", (0.36, 0.38, 0.42), 1.0, 0.3, grain=0.12)
ALU_CUT = material("cut edge", (0.75, 0.78, 0.84), 1.0, 0.12)
KEY = material("key", (0.012, 0.013, 0.016), 0.0, 0.42)
WELL = material("well", (0.01, 0.011, 0.014), 0.2, 0.5, glow=(0.5, 0.7, 1.0), power=0.32)
GLASS = material("glass", (0.002, 0.002, 0.003), 0.0, 0.06, coat=1.0)
PAD = material("trackpad", (0.3, 0.32, 0.36), 1.0, 0.24)
LEGEND = material("legend", (0.8, 0.88, 1.0), 0, 0.5, glow=(0.72, 0.85, 1.0), power=0.75)
RUBBER = material("rubber", (0.01, 0.01, 0.012), 0, 0.7)

W, D, H = 3.12, 2.16, 0.105  # decimetres
root = bpy.data.objects.new("laptop", None)
C.objects.link(root)

# ---- lower half
slab("base", W, D, H, 0.13, ALU, 0.03, (0, 0, 0.02), root)
for x in (-1.3, 1.3):
    for y in (-0.9, 0.9):
        slab("foot", 0.2, 0.05, 0.022, 0.02, RUBBER, 0, (x, y, 0), root)
TOP = H + 0.02
slab("well", 2.72, 1.08, 0.004, 0.045, WELL, 0, (0, 0.34, TOP - 0.001), root)
slab("pad rim", 1.27, 0.79, 0.003, 0.05, ALU_CUT, 0, (0, -0.635, TOP), root)
slab("trackpad", 1.25, 0.77, 0.005, 0.045, PAD, 0.002, (0, -0.635, TOP), root)
slab("notch", 0.5, 0.05, 0.004, 0.02, KEY, 0, (0, -1.062, TOP - 0.0015), root)

ROWS = [
    (0.6, [("esc", 1.5)] + [(f"F{i}", 1) for i in range(1, 13)] + [("", 1)]),
    (1, [(c, 1) for c in "`1234567890-="] + [("delete", 1.5)]),
    (1, [("tab", 1.5)] + [(c, 1) for c in "QWERTYUIOP[]"] + [("\\", 1)]),
    (1, [("caps", 1.78)] + [(c, 1) for c in "ASDFGHJKL;'"] + [("return", 1.78)]),
    (1, [("shift", 2.3)] + [(c, 1) for c in "ZXCVBNM,./"] + [("shift", 2.3)]),
    (1, [("fn", 1), ("ctrl", 1), ("alt", 1), ("cmd", 1.25), ("", 5.1), ("cmd", 1.25), ("alt", 1), ("", 1), ("", 1), ("", 1)]),
]
gap, full = 0.028, 2.68
y = 0.34 + 1.04 / 2
unit = (1.04 - gap * 5) / 5.6
for tall, keys in ROWS:
    kh = unit * tall
    total = sum(k for _, k in keys)
    u = (full - gap * (len(keys) - 1)) / total
    x = -full / 2
    for label, k in keys:
        kw = u * k
        slab("key", kw, kh, 0.02, 0.022, KEY, 0.005, (x + kw / 2, y - kh / 2, TOP + 0.004), root, 4)
        if label:
            t = bpy.data.curves.new("legend", "FONT")
            t.body, t.size, t.align_x, t.align_y = label, 0.075 if len(label) == 1 else 0.042, "CENTER", "CENTER"
            t.materials.append(LEGEND)
            o = bpy.data.objects.new("legend", t)
            C.objects.link(o)
            o.location = (x + kw / 2, y - kh / 2, TOP + 0.0246)
            o.parent = root
        x += kw + gap
    y -= kh + gap

# ---- hinge and lid
bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=2.5, vertices=48, rotation=(0, math.pi / 2, 0), location=(0, D / 2 - 0.045, TOP + 0.012))
hinge = bpy.context.object
hinge.data.materials.append(RUBBER)
hinge.parent = root
lid = bpy.data.objects.new("lid", None)
C.objects.link(lid)
lid.parent = root
lid.location = (0, D / 2 - 0.035, TOP + 0.02)
lid.rotation_euler = (math.radians(90 - 17), 0, 0)  # local y runs up the lid, local z faces the user
LH = 2.08
slab("lid shell", W, LH, 0.05, 0.13, ALU, 0.016, (0, LH / 2, -0.05), lid)
slab("lid glass", W - 0.045, LH - 0.045, 0.006, 0.112, GLASS, 0.002, (0, LH / 2, -0.001), lid)
sw = 2.95
sh = sw / 1.6
sy = 0.145 + sh / 2 - 0.01
me = bpy.data.meshes.new("display")
z = 0.0062
corners = [(-sw / 2, sy + sh / 2, z), (sw / 2, sy + sh / 2, z), (sw / 2, sy - sh / 2, z), (-sw / 2, sy - sh / 2, z)]
me.from_pydata(corners, [], [(3, 2, 1, 0)])
uv = me.uv_layers.new()
for loop in me.loops:
    uv.data[loop.index].uv = [(0, 1), (1, 1), (1, 0), (0, 0)][loop.vertex_index]
disp = bpy.data.objects.new("display", me)
C.objects.link(disp)
disp.parent = lid
m = material("display", (0, 0, 0), 0, 0.12, coat=0.3)
n, l = m.node_tree.nodes, m.node_tree.links
img = n.new("ShaderNodeTexImage")
img.image = bpy.data.images.load(SCREEN)
l.new(img.outputs["Color"], n["Principled BSDF"].inputs["Emission Color"])
n["Principled BSDF"].inputs["Emission Strength"].default_value = 1.5
me.materials.append(m)
root.rotation_euler = (0, 0, math.radians(-19))
ONLY = bpy.data.collections.new("laptop only")  # the edge lights must not show up as bars in the shiny floor
for o in list(C.objects):
    if o.type != "EMPTY":
        ONLY.objects.link(o)

# ---- studio
floor = material("floor", (0.006, 0.008, 0.014), 0.0, 0.2, coat=0.5)
n, l = floor.node_tree.nodes, floor.node_tree.links
noise = n.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 1.6
noise.inputs["Detail"].default_value = 9
ramp = n.new("ShaderNodeMapRange")
ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = 0.1, 0.24
l.new(noise.outputs["Fac"], ramp.inputs["Value"])
l.new(ramp.outputs["Result"], n["Principled BSDF"].inputs["Roughness"])
bpy.ops.mesh.primitive_plane_add(size=80)
bpy.context.object.data.materials.append(floor)

world = bpy.data.worlds.new("w")
S.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.0035, 0.0055, 0.012, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 1


def area(at, to, w, h, power, color, only=False):
    d = bpy.data.lights.new("a", "AREA")
    d.shape, d.size, d.size_y, d.energy, d.color = "RECTANGLE", w, h, power, color
    o = bpy.data.objects.new("a", d)
    C.objects.link(o)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    if only:
        o.light_linking.receiver_collection = ONLY
    return o


area((0.5, 1.8, 5.2), (0, -0.2, 0), 5.5, 2.2, 190, (0.86, 0.92, 1.0))          # soft box above: the long highlight on the metal
area((-4.6, 0.6, 1.5), (-0.5, 0, 0.6), 0.6, 3.4, 170, (0.28, 0.55, 1.0), True)      # cool edge light from the left
area((4.3, 1.9, 1.7), (0.6, 0.3, 0.8), 0.5, 3.2, 130, (1.0, 0.6, 0.27), True)      # warm edge light from the right
area((0.4, 5.2, 1.4), (0.4, 9, 1.6), 3.5, 2.2, 420, (0.13, 0.32, 1.0))          # glow on the wall
wall = material("wall", (0.03, 0.04, 0.07), 0, 0.9)
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 11, 0), rotation=(math.pi / 2, 0, 0))
bpy.context.object.data.materials.append(wall)

cam = bpy.data.cameras.new("c")
co = bpy.data.objects.new("c", cam)
C.objects.link(co)
S.camera = co
cam.lens = 35.5
cam.shift_x = -0.235  # the laptop stands on the right, the words go on the left
co.location = (0.25, -8.3, 2.35)
look = Vector((0.02, 0, 0.9))
co.rotation_euler = (look - co.location).to_track_quat("-Z", "Y").to_euler()
cam.dof.use_dof = True
cam.dof.focus_distance = (Vector((0, 0.7, 1.1)) - co.location).length
cam.dof.aperture_fstop = 1.1

S.render.engine = "CYCLES"
S.cycles.samples = SAMPLES
S.cycles.use_denoising = True
S.cycles.max_bounces = 8
S.cycles.sample_clamp_indirect = 4
S.render.resolution_x, S.render.resolution_y = WIDTH, WIDTH // 3
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.view_settings.exposure = 0.45
S.render.filepath = OUT
bpy.context.view_layer.update()
print("CORNERS", json.dumps([[round(q.x, 5), round(1 - q.y, 5)] for q in (world_to_camera_view(S, co, disp.matrix_world @ Vector(c)) for c in corners)]))
bpy.ops.render.render(write_still=True)
