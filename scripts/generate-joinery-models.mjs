import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const output = path.join(fileURLToPath(new URL('..', import.meta.url)), 'public', 'models', 'joinery');
mkdirSync(output, { recursive: true });

function boxGeometry(width, height, depth) {
  const x = width / 2;
  const y = height / 2;
  const z = depth / 2;
  const vertices = [
    [-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],
    [-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],
  ];
  const faces = [
    [0,3,2,1],[4,5,6,7],[0,1,5,4],
    [3,7,6,2],[0,4,7,3],[1,2,6,5],
  ];
  return faceGeometry(vertices, faces);
}

function prismGeometry2d(points, depth) {
  const area = points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point[0] * next[1] - next[0] * point[1];
  }, 0);
  const outline = area > 0 ? points : [...points].reverse();
  const count = outline.length;
  const vertices = [
    ...outline.map(([x,y]) => [x,y,-depth/2]),
    ...outline.map(([x,y]) => [x,y,depth/2]),
  ];
  const faces = [
    Array.from({ length:count }, (_, index) => count - 1 - index),
    Array.from({ length:count }, (_, index) => count + index),
  ];
  for (let index = 0; index < count; index++) {
    const next = (index + 1) % count;
    faces.push([index,next,count + next,count + index]);
  }
  return faceGeometry(vertices, faces);
}

function dovetailGeometry() {
  return prismGeometry2d([[-0.2,-0.17],[0,-0.1],[0,0.1],[-0.2,0.17]],0.32);
}

function faceGeometry(vertices, faces) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (const face of faces) {
    const a = vertices[face[0]];
    const b = vertices[face[1]];
    const c = vertices[face[2]];
    const ab = [b[0]-a[0],b[1]-a[1],b[2]-a[2]];
    const ac = [c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    const normal = [
      ab[1]*ac[2]-ab[2]*ac[1],
      ab[2]*ac[0]-ab[0]*ac[2],
      ab[0]*ac[1]-ab[1]*ac[0],
    ];
    const length = Math.hypot(...normal) || 1;
    const unit = normal.map(value => value / length);
    const triangles = face.length === 4 ? [[0,1,2],[0,2,3]] : [face.map((_, index) => index)];
    for (const triangle of triangles) {
      for (const faceIndex of triangle) {
        positions.push(...vertices[face[faceIndex]]);
        normals.push(...unit);
        indices.push(indices.length);
      }
    }
  }
  return { positions, normals, indices };
}

function addBox(parts, name, size, translation, color, explode = 'female') {
  parts.push({ name, geometry: boxGeometry(...size), translation, color, explode });
}

function addSocket(parts, { style = 'square', y = 0, z = 0 } = {}) {
  if (style === 'dovetail') {
    addBox(parts, 'female-back', [0.82,0.56,0.48], [-0.59,y,z], '#886044');
    parts.push({
      name:'female-cheek-a',
      geometry:prismGeometry2d([[-0.2,-0.28],[-0.2,-0.17],[0,-0.1],[0,-0.28]],0.48),
      translation:[0,y,z], color:'#a77c52', explode:'female',
    });
    parts.push({
      name:'female-cheek-b',
      geometry:prismGeometry2d([[-0.2,0.17],[0,0.1],[0,0.28],[-0.2,0.28]],0.48),
      translation:[0,y,z], color:'#b28860', explode:'female',
    });
    return;
  }
  addBox(parts, 'female-back', [0.82,0.5,0.48], [-0.59,y,z], '#886044');
  if (style === 'square') {
    addBox(parts, 'female-top', [0.2,0.5,0.14], [-0.1,y,z+0.17], '#a77c52');
    addBox(parts, 'female-bottom', [0.2,0.5,0.14], [-0.1,y,z-0.17], '#a77c52');
    addBox(parts, 'female-side-a', [0.2,0.14,0.2], [-0.1,y+0.17,z], '#b28860');
    addBox(parts, 'female-side-b', [0.2,0.14,0.2], [-0.1,y-0.17,z], '#b28860');
  }
}

const models = {
  'mortise-tenon': [
    parts => {
      addSocket(parts);
      addBox(parts, 'male-shoulder', [0.86,0.5,0.48], [0.43,0,0], '#b68051', 'male');
      addBox(parts, 'male-tenon', [0.2,0.2,0.2], [-0.1,0,0], '#d0a06c', 'male');
    },
  ],
  'dovetail': [
    parts => {
      addSocket(parts, { style:'dovetail' });
      parts.push({ name:'male-dovetail-tail', geometry:dovetailGeometry(), translation:[0,0,0], color:'#d0a06c', explode:'male' });
      addBox(parts, 'male-board', [0.86,0.56,0.48], [0.43,0,0], '#b68051', 'male');
    },
  ],
  'finger-joint': [
    parts => {
      addBox(parts, 'female-board', [0.82,0.5,0.48], [-0.59,0,0], '#886044');
      addBox(parts, 'female-finger-upper', [0.2,0.5,0.12], [-0.1,0,0.15], '#a77c52');
      addBox(parts, 'female-finger-lower', [0.2,0.5,0.12], [-0.1,0,-0.15], '#b28860');
      addBox(parts, 'male-board', [0.86,0.5,0.48], [0.43,0,0], '#b68051', 'male');
      addBox(parts, 'male-finger-center', [0.2,0.5,0.12], [-0.1,0,0], '#d0a06c', 'male');
    },
  ],
};

function packGlb(parts) {
  const binaryChunks = [];
  const bufferViews = [];
  const accessors = [];
  const meshes = [];
  const materials = [];
  const nodes = [];
  let byteOffset = 0;

  for (const [index, part] of parts.entries()) {
    const geometry = part.geometry;
    const arrays = [
      { data:Float32Array.from(geometry.positions), target:34962, type:'VEC3', componentType:5126 },
      { data:Float32Array.from(geometry.normals), target:34962, type:'VEC3', componentType:5126 },
      { data:Uint16Array.from(geometry.indices), target:34963, type:'SCALAR', componentType:5123 },
    ];
    const accessorIndices = [];
    for (const item of arrays) {
      const bytes = Buffer.from(item.data.buffer);
      bufferViews.push({ buffer:0, byteOffset, byteLength:bytes.length, target:item.target });
      const accessor = { bufferView:bufferViews.length-1, componentType:item.componentType, count:item.data.length/(item.type === 'VEC3' ? 3 : 1), type:item.type };
      if (item.type === 'VEC3' && accessorIndices.length === 0) {
        const triples = Array.from({ length:item.data.length/3 }, (_, point) => [item.data[point*3],item.data[point*3+1],item.data[point*3+2]]);
        accessor.min = [0,1,2].map(axis => Math.min(...triples.map(point => point[axis])));
        accessor.max = [0,1,2].map(axis => Math.max(...triples.map(point => point[axis])));
      }
      accessors.push(accessor);
      accessorIndices.push(accessors.length - 1);
      binaryChunks.push(bytes);
      byteOffset += bytes.length;
      while (byteOffset % 4) { binaryChunks.push(Buffer.from([0])); byteOffset += 1; }
    }
    const materialIndex = materials.length;
    const hex = part.color.replace('#','');
    materials.push({ name:`wood-${index}`, pbrMetallicRoughness:{ baseColorFactor:[0,2,4].map(offset => Number.parseInt(hex.slice(offset,offset+2),16)/255).concat(1), metallicFactor:0, roughnessFactor:0.82 } });
    meshes.push({ name:part.name, primitives:[{ attributes:{ POSITION:accessorIndices[0], NORMAL:accessorIndices[1] }, indices:accessorIndices[2], material:materialIndex }] });
    nodes.push({ name:part.name, mesh:index, translation:part.translation });
  }

  const bin = Buffer.concat(binaryChunks);
  const gltf = {
    asset:{ version:'2.0', generator:'Workshop joinery model generator' },
    scene:0,
    scenes:[{ nodes:nodes.map((_,index) => index) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers:[{ byteLength:bin.length }],
  };
  let json = Buffer.from(JSON.stringify(gltf));
  while (json.length % 4) json = Buffer.concat([json,Buffer.from(' ')]);
  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(json.length,0);
  jsonHeader.writeUInt32LE(0x4e4f534a,4);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(bin.length,0);
  binHeader.writeUInt32LE(0x004e4942,4);
  const totalLength = 12 + jsonHeader.length + json.length + binHeader.length + bin.length;
  const header = Buffer.alloc(12);
  header.write('glTF',0,4,'ascii');
  header.writeUInt32LE(2,4);
  header.writeUInt32LE(totalLength,8);
  return Buffer.concat([header,jsonHeader,json,binHeader,bin]);
}

for (const [id, [build]] of Object.entries(models)) {
  const parts = [];
  build(parts);
  writeFileSync(path.join(output, `${id}.glb`), packGlb(parts));
}
console.log(`Generated ${Object.keys(models).length} optimized GLB joinery models.`);
