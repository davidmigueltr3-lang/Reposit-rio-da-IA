"""Cria um modelo esquemático original de boca de lobo e trecho de rede pluvial.

Uso: PYTHONPATH=.cache/chuva-bueiro-bpy python3 "biblioteca de modelos 3D/drenagem/criar_drenagem.py"
O modelo é ilustrativo, não está em escala e não representa a rede de Pitanga.
"""
from __future__ import annotations

from pathlib import Path
import math
import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parent
OUT.mkdir(parents=True, exist_ok=True)
BLEND = OUT / "drenagem-pluvial-esquematica.blend"
GLB = OUT / "drenagem-pluvial-esquematica.glb"

# Cena limpa e reproduzível.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for data in bpy.data.materials:
    bpy.data.materials.remove(data)
for data in bpy.data.collections:
    if data.name != "Collection":
        bpy.data.collections.remove(data)

scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1200
scene.render.resolution_y = 800
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.world.color = (0.035, 0.055, 0.075)

# Coleções para facilitar inspeção no .blend e reutilização do GLB.
def collection(name: str):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

surface = collection("01_Superficie_urbana")
inlet = collection("02_Boca_de_lobo")
subsurface = collection("03_Corte_esquematico")
water = collection("04_Indicador_agua_estatico")


def material(name, rgba, metallic=0.0, roughness=0.78, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgba, alpha)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgba, alpha)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1:
        m.blend_method = "BLEND"
        m.show_transparent_back = True
        bsdf.inputs["Alpha"].default_value = alpha
    return m

ASPHALT = material("Asfalto_azul_grafite", (0.12, 0.16, 0.20))
SIDEWALK = material("Calcada_concreto_claro", (0.57, 0.60, 0.59))
CONCRETE = material("Concreto_corte", (0.62, 0.63, 0.59))
SOIL = material("Solo_esquematico", (0.24, 0.19, 0.15))
METAL = material("Grelha_ferro", (0.18, 0.22, 0.24), metallic=0.7, roughness=0.35)
DARK = material("Interior_tubo", (0.035, 0.055, 0.065), roughness=0.45)
BLUE = material("Agua_pluvial_indicativa", (0.08, 0.52, 0.82), metallic=0.08, roughness=0.28)


def link_object(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    obj.select_set(False)
    return obj


def cube(name, loc, dims, mat, col, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    link_object(obj, col)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Arestas_suaves", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.affect = "EDGES"
        obj.modifiers.new("Normais", "WEIGHTED_NORMAL")
    return obj


def cylinder_x(name, x1, x2, y, z, radius, mat, col, vertices=32):
    mid = (x1 + x2) / 2
    length = abs(x2 - x1)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=length,
                                       location=(mid, y, z), rotation=(0, math.pi / 2, 0))
    obj = bpy.context.object
    obj.name = name
    link_object(obj, col)
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj

# A faixa de rua e a calçada formam apenas a superfície do diagrama.
cube("Plataforma_asfalto", (0, -0.28, -0.105), (4.6, 2.65, 0.21), ASPHALT, surface, 0.025)
cube("Plataforma_calcada", (0, 1.52, -0.015), (4.6, 1.0, 0.17), SIDEWALK, surface, 0.025)
cube("Guia_meio_fio", (0, 0.92, 0.085), (4.6, 0.18, 0.17), CONCRETE, surface, 0.018)

# Grelha e aro junto ao meio-fio, sem qualquer pessoa dentro ou sobre o bueiro.
cx, cy = -0.30, 0.56
cube("Aro_concreto_boca_de_lobo", (cx, cy, 0.03), (0.93, 0.56, 0.08), CONCRETE, inlet, 0.025)
cube("Grelha_ferro_boca_de_lobo", (cx, cy, 0.078), (0.78, 0.40, 0.035), METAL, inlet, 0.012)
for i in range(9):
    x = cx - 0.32 + i * 0.08
    cube(f"Fenda_grelha_{i+1:02d}", (x, cy, 0.099), (0.025, 0.31, 0.012), DARK, inlet, 0.004)

# Volume de solo cortado; a face frontal fica aberta para leitura didática.
cube("Solo_fundo_corte", (0.20, 0.22, -0.77), (4.2, 0.18, 1.08), SOIL, subsurface, 0.012)
# Paredes laterais, fundo e piso da caixa de captação (face frontal removida).
box_x0, box_x1 = -0.72, 0.12
box_y0, box_y1 = -0.91, 0.02
box_top, box_bottom = -0.16, -1.22
wall = 0.10
cube("Caixa_parede_esquerda", (box_x0 + wall/2, (box_y0+box_y1)/2, (box_top+box_bottom)/2),
     (wall, box_y1-box_y0, box_top-box_bottom), CONCRETE, subsurface, 0.012)
cube("Caixa_parede_direita", (box_x1 - wall/2, (box_y0+box_y1)/2, (box_top+box_bottom)/2),
     (wall, box_y1-box_y0, box_top-box_bottom), CONCRETE, subsurface, 0.012)
cube("Caixa_parede_fundo", ((box_x0+box_x1)/2, box_y1-wall/2, (box_top+box_bottom)/2),
     (box_x1-box_x0, wall, box_top-box_bottom), CONCRETE, subsurface, 0.012)
cube("Caixa_piso", ((box_x0+box_x1)/2, (box_y0+box_y1)/2, box_bottom+wall/2),
     (box_x1-box_x0, box_y1-box_y0, wall), CONCRETE, subsurface, 0.012)
# Caixa escura sob a grelha, apenas para sugerir o caminho da água.
cube("Volume_interno_caixa", ((box_x0+box_x1)/2, (box_y0+box_y1)/2, -0.66),
     (box_x1-box_x0-0.2, box_y1-box_y0-0.2, 0.76), DARK, subsurface, 0.018)

# Tubo pluvial em corte: parede cinza, interior escuro e uma lâmina azul ilustrativa.
pipe_y, pipe_z = -0.42, -0.91
cylinder_x("Galeria_pluvial_parede", 0.02, 2.04, pipe_y, pipe_z, 0.28, CONCRETE, subsurface)
cylinder_x("Galeria_pluvial_interior", 0.04, 2.06, pipe_y, pipe_z, 0.213, DARK, subsurface)
cube("Lamina_agua_no_tubo", (1.04, pipe_y, pipe_z-0.12), (1.85, 0.34, 0.10), BLUE, water, 0.035)
# Anéis de saída enfatizam a continuidade do tubo; não indicam o destino final.
for x in (0.04, 2.03):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.032,
                                     major_segments=32, minor_segments=8,
                                     location=(x, pipe_y, pipe_z), rotation=(0, math.pi/2, 0))
    obj = bpy.context.object
    obj.name = "Borda_galeria_pluvial"
    link_object(obj, subsurface)
    obj.data.materials.append(CONCRETE)

# Propriedades explicativas para inspeção por outras ferramentas.
for obj in bpy.data.objects:
    obj["uso"] = "Ilustração educativa esquemática; não está em escala nem representa uma rede local."
    obj["fonte_geometria"] = "Modelagem procedural original do projeto chuva-no-bueiro."

# Cena de inspeção para abrir o .blend.
world = bpy.data.worlds.new("Mundo_inspecao") if not bpy.data.worlds else bpy.data.worlds[0]
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.025, 0.04, 0.06, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35

bpy.ops.object.camera_add(location=(5.1, -7.4, 4.7))
camera = bpy.context.object
camera.name = "Camera_inspecao"
direction = Vector((0.35, -0.05, -0.45)) - camera.location
camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 5.9
scene.camera = camera

bpy.ops.object.light_add(type="AREA", location=(-3.5, -4.0, 6.5))
key = bpy.context.object
key.name = "Luz_principal"
key.data.energy = 700
key.data.shape = "DISK"
key.data.size = 5.0
key.rotation_euler = (math.radians(25), 0, math.radians(-20))
bpy.ops.object.light_add(type="AREA", location=(3.0, 2.4, 4.8))
fill = bpy.context.object
fill.name = "Luz_preenchimento"
fill.data.energy = 430
fill.data.size = 4.0
fill.rotation_euler = (math.radians(32), 0, math.radians(150))
scene.render.filepath = str(OUT / "inspecao.png")
scene.camera.data.lens = 55

# Persistir .blend e exportar GLB; a câmera e luzes ficam no .blend, mas não no asset GLB.
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
for obj in bpy.context.selected_objects:
    obj.select_set(False)
for obj in bpy.data.objects:
    obj.select_set(obj.type in {"MESH", "EMPTY"})
bpy.context.view_layer.objects.active = bpy.data.objects.get("Plataforma_asfalto")
bpy.ops.export_scene.gltf(filepath=str(GLB), export_format="GLB", use_selection=True,
                           export_apply=True, export_yup=True, export_materials="EXPORT",
                           export_cameras=False, export_lights=False)
print(f"BLEND: {BLEND}")
print(f"GLB: {GLB}")
print(f"Objects: {sum(o.type == 'MESH' for o in bpy.data.objects)} mesh objects")
