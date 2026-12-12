import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './joinery-viewer.css';

export type JoineryModelId = 'mortise-tenon' | 'dovetail' | 'finger-joint';

const modelLabels: Record<JoineryModelId, string> = {
  'mortise-tenon': 'Шип-паз',
  dovetail: 'Ласточкин хвост',
  'finger-joint': 'Ящичный шип',
};

type ViewerRuntime = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  root: THREE.Group;
  movableParts: Array<{ object: THREE.Object3D; origin: THREE.Vector3 }>;
  draw: () => void;
};

export function JoineryViewer({ kind }: { kind: JoineryModelId }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runtimeRef = useRef<ViewerRuntime | null>(null);
  const [mode, setMode] = useState<'assembled' | 'exploded'>('assembled');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    let disposed = false;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eee9dd');
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
    const homePosition = new THREE.Vector3(2.2, 1.7, 2.6);
    camera.position.copy(homePosition);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:false, powerPreference:'low-power' });
    } catch {
      setStatus('error');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    scene.add(new THREE.HemisphereLight('#f8f3e7', '#6d766c', 1.25));
    const keyLight = new THREE.DirectionalLight('#fff8e8', 1.55);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight('#b5c1b2', 0.42);
    fillLight.position.set(-4, 1, -2);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 8;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.75;
    controls.target.set(0, 0, 0);

    let root: THREE.Group | null = null;
    let movableParts: ViewerRuntime['movableParts'] = [];
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener('change', draw);
    const resize = () => {
      const bounds = container.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      renderer.setSize(bounds.width, bounds.height, false);
      camera.aspect = bounds.width / bounds.height;
      camera.updateProjectionMatrix();
      draw();
    };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(container);
    window.addEventListener('resize', resize);
    resize();

    new GLTFLoader().load(
      `/models/joinery/${kind}.glb`,
      gltf => {
        if (disposed) return;
        root = gltf.scene;
        root.name = `joinery-${kind}`;
        root.rotation.set(-0.12, 0.35, 0);
        root.traverse(object => {
          if (!(object instanceof THREE.Mesh)) return;
          object.castShadow = false;
          object.receiveShadow = false;
          const outline = new THREE.LineSegments(
            new THREE.EdgesGeometry(object.geometry, 18),
            new THREE.LineBasicMaterial({ color:'#5c4633', transparent:true, opacity:0.78 }),
          );
          outline.name = `${object.name}-outline`;
          object.add(outline);
          if (object.name.startsWith('male-')) movableParts.push({ object, origin:object.position.clone() });
        });
        const bounds = new THREE.Box3().setFromObject(root);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        root.position.sub(center);
        root.scale.setScalar(2.05 / Math.max(size.x,size.y,size.z));
        scene.add(root);
        runtimeRef.current = { renderer, scene, camera, controls, root, movableParts, draw };
        setStatus('ready');
        draw();
      },
      undefined,
      () => { if (!disposed) setStatus('error'); },
    );

    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      controls.removeEventListener('change', draw);
      controls.dispose();
      root?.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
          else object.material.dispose();
        } else if (object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      runtimeRef.current = null;
    };
  }, [kind]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    for (const { object, origin } of runtime.movableParts) {
      object.position.copy(origin);
      if (mode === 'exploded') object.position.x += 0.58;
    }
    runtime.draw();
  }, [mode, status]);

  const zoom = (factor: number) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    const offset = runtime.camera.position.clone().sub(runtime.controls.target).multiplyScalar(factor);
    const distance = THREE.MathUtils.clamp(offset.length(), runtime.controls.minDistance, runtime.controls.maxDistance);
    offset.setLength(distance);
    runtime.camera.position.copy(runtime.controls.target).add(offset);
    runtime.controls.update();
    runtime.draw();
  };
  const rotate = (angle: number) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.root.rotation.y += angle;
    runtime.draw();
  };
  const resetView = () => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.camera.position.set(2.2, 1.7, 2.6);
    runtime.controls.target.set(0, 0, 0);
    runtime.root.rotation.set(-0.12, 0.35, 0);
    runtime.controls.update();
    runtime.draw();
  };

  return <section className="joinery-viewer" aria-label={`Интерактивная 3D-модель: ${modelLabels[kind]}`} data-testid={`joinery-viewer-${kind}`}>
    <div className="joinery-viewer-head">
      <div><span className="section-kicker">Соединение в объёме</span><h4>{modelLabels[kind]}</h4></div>
      <div className="joinery-viewer-mode" role="group" aria-label="Вид 3D-модели">
        <button type="button" aria-pressed={mode === 'assembled'} onClick={() => setMode('assembled')} data-testid="joint-view-assembled">Общий вид</button>
        <button type="button" aria-pressed={mode === 'exploded'} onClick={() => setMode('exploded')} data-testid="joint-view-exploded">Разобранный</button>
      </div>
    </div>
    <div className="joinery-viewer-stage">
      <canvas ref={canvasRef} role="img" aria-label={`Вращаемая модель соединения ${modelLabels[kind]}`} data-testid={`joinery-canvas-${kind}`}/>
      {status === 'loading' && <p className="joinery-viewer-message" role="status">Загружаем лёгкую модель…</p>}
      {status === 'error' && <p className="joinery-viewer-message is-error" role="alert">Не удалось загрузить 3D-схему. Обновите страницу или используйте рисунок выше.</p>}
      {status === 'ready' && <div className="joinery-viewer-controls" role="group" aria-label="Управление видом модели">
        <button type="button" aria-label="Повернуть влево" onClick={() => rotate(-0.25)} title="Повернуть влево">↶</button>
        <button type="button" aria-label="Уменьшить модель" onClick={() => zoom(1.18)} title="Уменьшить">−</button>
        <button type="button" aria-label="Увеличить модель" onClick={() => zoom(0.84)} title="Увеличить">+</button>
        <button type="button" aria-label="Повернуть вправо" onClick={() => rotate(0.25)} title="Повернуть вправо">↷</button>
        <button type="button" aria-label="Сбросить вид модели" onClick={resetView} title="Сбросить вид">Сброс</button>
      </div>}
    </div>
    <p className="joinery-viewer-help">Вращайте модель мышью или одним пальцем; масштабируйте колёсиком или жестом двумя пальцами. Кнопки подходят для клавиатуры и сенсорного экрана.</p>
  </section>;
}
