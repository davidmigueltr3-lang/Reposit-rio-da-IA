const ignoredOutlineNames = /agua|espuma|resping|gota|bolha|reflexo|particula|partícula|sombra|luz|chama|spray|linha|filete/i;

function dimensaoMundial(T, mesh) {
  const geometry = mesh.geometry;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new T.Vector3());
  const scale = mesh.getWorldScale(new T.Vector3());
  return Math.max(size.x * Math.abs(scale.x), size.y * Math.abs(scale.y), size.z * Math.abs(scale.z));
}

function geometriaDeContorno(T, geometry) {
  if (geometry.type !== 'BoxGeometry') return geometry;
  const copy = geometry.clone();
  const positions = copy.attributes.position;
  const normals = copy.attributes.normal;
  const normalsByPosition = new Map();
  const keyAt = (i) => [positions.getX(i), positions.getY(i), positions.getZ(i)]
    .map((value) => value.toFixed(6)).join(',');

  for (let i = 0; i < positions.count; i++) {
    const key = keyAt(i);
    const sum = normalsByPosition.get(key) || new T.Vector3();
    sum.add(new T.Vector3(normals.getX(i), normals.getY(i), normals.getZ(i)));
    normalsByPosition.set(key, sum);
  }
  for (let i = 0; i < positions.count; i++) {
    const normal = normalsByPosition.get(keyAt(i)).clone().normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  }
  normals.needsUpdate = true;
  return copy;
}

function temNormaisInternas(T, geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const center = geometry.boundingBox.getCenter(new T.Vector3());
  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  let orientation = 0;
  for (let i = 0; i < positions.count; i++) {
    orientation += (positions.getX(i) - center.x) * normals.getX(i)
      + (positions.getY(i) - center.y) * normals.getY(i)
      + (positions.getZ(i) - center.z) * normals.getZ(i);
  }
  return orientation < 0;
}

export function aplicarContornosToon(T, root, {
  color = '#171a21',
  thickness = null,
  minDimension = null,
  maxMeshes = 220,
  active = true,
} = {}) {
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root);
  const modelSize = bounds.getSize(new T.Vector3());
  const largestDimension = Math.max(modelSize.x, modelSize.y, modelSize.z, 1);
  const outlineThickness = thickness ?? Math.max(0.009, Math.min(0.021, largestDimension * 0.0019));
  const minimumDimension = minDimension ?? Math.max(0.075, largestDimension * 0.009);
  const uniforms = {
    uThickness: { value: outlineThickness },
    uColor: { value: new T.Color(color) },
  };
  const createMaterial = (inverted) => new T.ShaderMaterial({
    name: inverted ? 'contorno-toon-normais-internas' : 'contorno-toon',
    side: inverted ? T.FrontSide : T.BackSide,
    depthTest: true,
    depthWrite: false,
    uniforms,
    vertexShader: `uniform float uThickness;
      void main() {
        vec3 expanded = position ${inverted ? '-' : '+'} normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(expanded, 1.0);
      }`,
    fragmentShader: `uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }`,
  });
  const material = createMaterial(false);
  const invertedMaterial = createMaterial(true);
  const candidates = [];

  root.traverse((object) => {
    if (!object.isMesh || object.isSkinnedMesh || object.isInstancedMesh
      || object.userData.eContorno || object.name === 'contorno-3d'
      || !object.geometry?.attributes?.normal || ignoredOutlineNames.test(object.name)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    if (materials.some((item) => !item || item.transparent || item.opacity < 0.98
      || item.depthWrite === false || item.userData.reflectionProbe)) return;
    const size = dimensaoMundial(T, object);
    if (size < minimumDimension) return;
    candidates.push({ object, size });
  });

  candidates.sort((a, b) => b.size - a.size);
  const outlines = [];
  for (const { object } of candidates.slice(0, maxMeshes)) {
    const geometry = geometriaDeContorno(T, object.geometry);
    const inverted = temNormaisInternas(T, geometry);
    const shell = new T.Mesh(geometry, inverted ? invertedMaterial : material);
    shell.name = 'contorno-3d';
    shell.userData.eContorno = true;
    shell.frustumCulled = false;
    shell.renderOrder = 1;
    shell.visible = active;
    object.add(shell);
    outlines.push(shell);
  }

  return {
    outlines,
    thickness: outlineThickness,
    minimumDimension,
    setActive(value) { outlines.forEach((outline) => { outline.visible = Boolean(value); }); },
  };
}
