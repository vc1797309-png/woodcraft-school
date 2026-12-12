import type { ReactNode } from 'react';
import productsData from '../data/woodwork-products.json';
import './workpiece-gallery.css';

type Workpiece = {
  id: string;
  name: string;
  category: string;
  level: string;
  description: string;
  tools: string[];
  machines: string[];
  illustration: string;
};

const products = productsData as Workpiece[];

const drawings: Record<string, ReactNode> = {
  cuttingBoard: <g>
    <path d="M42 57 145 43l35 20-104 16Z" fill="#e2d4bc"/><path d="m76 79 104-16v17L77 98Z" fill="#bda98b"/><path d="M42 57v17l35 24V79Z" fill="#cdbb9f"/>
    <path d="m59 59 104-13m-83 25 99-15m-106 4 24 15m22-21 24 15" fill="none"/><circle cx="156" cy="54" r="3" fill="#f5f1e8"/>
  </g>,
  pencilCup: <g>
    <path d="m68 57 75-10 20 12v51l-75 11-20-13Z" fill="#e1d5c0"/><path d="m143 47 20 12v51l-20-13Z" fill="#bda98b"/><path d="M68 57v51l20 13V60Z" fill="#cbbb9f"/>
    <path d="m81 56-2-30m18 28 4-38m13 36 1-31m17 29 8-39" fill="none"/><path d="M79 26q3-6 7 0m13-10q4-5 8 0m10 1q4-5 8 0m9-10q4-4 8 0" fill="none"/>
  </g>,
  toolbox: <g>
    <path d="m48 60 93-12 34 18-93 14Z" fill="#e1d4be"/><path d="m82 80 93-14v39L82 120Z" fill="#c2ae90"/><path d="M48 60v39l34 21V80Z" fill="#d3c2a5"/>
    <path d="m93 54 4-18 36-5 6 16m-52 37 74-11m-57 18 31-5" fill="none"/><path d="M94 37q19-16 38-6" fill="none"/><circle cx="111" cy="97" r="2" fill="#765f4d"/>
  </g>,
  dovetailBox: <g>
    <path d="m47 63 80-12 41 20-80 13Z" fill="#e1d4be"/><path d="m88 84 80-13v35l-80 13Z" fill="#bda98b"/><path d="M47 63v34l41 22V84Z" fill="#d0bea2"/>
    <path d="m61 65 6 3-2 4 7 4 2-5 7 4-2 5 7 4m9 4 6-1-1 6 8-1 1-6 8-1-1 6 9-1m-71 5 7 4 1-5 8 4 1-4" fill="none"/>
    <path d="m54 56 78-12 34 17-79 12Z" fill="#efe7d7"/>
  </g>,
  birdhouse: <g>
    <path d="m58 65 52-37 52 37v53l-52 13-52-20Z" fill="#dfd1ba"/><path d="m58 65 52 13v53l-52-20Z" fill="#c9b797"/><path d="m110 78 52-13v53l-52 13Z" fill="#bda98b"/>
    <path d="m48 66 62-45 62 45m-62 12V28" fill="none" strokeWidth="4"/><circle cx="127" cy="93" r="11" fill="#f5f1e8"/><path d="M124 122v8m8-2v-8" fill="none"/>
  </g>,
  planter: <g>
    <path d="m43 59 99-14 38 20-100 15Z" fill="#e4d7c1"/><path d="m80 80 100-15-10 49-99 13Z" fill="#c4af90"/><path d="M43 59 80 80l-9 47-28-17Z" fill="#d3c1a3"/>
    <path d="M84 78q-5-20 3-34m8 30q0-27 13-41m-3 38q11-21 25-22m-19 26q16-13 29-7" fill="none"/><path d="M87 55q-17-14-18-1 9 9 18 1Zm12-21q-4-15 9-13 6 8-9 13Zm27 1q13-13 19-4-4 10-19 4Z" fill="#8d9a78"/>
  </g>,
  stool: <g>
    <path d="m63 41 94-9 16 15-94 10Z" fill="#e5d9c4"/><path d="m79 57 94-10v12L78 69Z" fill="#bca889"/><path d="M79 69v55l12 3V68m64-7v58l11-4V60m-69 4-13 55 10 4 14-53m42-5 15 48-10 4-15-49" fill="#c8b594"/>
    <path d="m83 93 68-8m-65 18 63-8" fill="none"/>
  </g>,
  wallShelf: <g>
    <path d="m42 61 111-13 30 14-111 15Z" fill="#e4d7c1"/><path d="m72 77 111-15v11L72 89Z" fill="#bda98b"/><path d="m58 77 12 2v34l-12 2Z m106-11 11 1v29l-11 2Z" fill="#c7b492"/>
    <path d="M88 57V43h18v11m7-1V36h17v16M89 43l18 11m6-5 17 9" fill="none"/>
  </g>,
  sawhorse: <g>
    <path d="m43 51 126-12 15 12-126 13Z" fill="#e3d6c0"/><path d="m58 64 126-13v9L58 72Z" fill="#baa586"/>
    <path d="m66 71-22 57 12 3 29-57m75-9 24 54-11 7-34-57m-47 27 76-8m-84 17 81-7" fill="#c9b797"/><path d="m63 80 101-10" fill="none"/>
  </g>,
  coffeeTable: <g>
    <path d="m42 46 111-12 28 16-112 14Z" fill="#e3d6c0"/><path d="m69 64 112-14v12L69 76Z" fill="#bda98b"/>
    <path d="m75 76-7 46 11 2 10-49m66-7 8 46 11-2-6-46m-73 8 6 38m55-44-4 38" fill="#c7b492"/>
    <path d="m80 82 76-9" fill="none"/>
  </g>,
  diningTable: <g>
    <path d="m31 43 132-15 29 16L60 62Z" fill="#e4d7c1"/><path d="m60 62 132-18v12L60 75Z" fill="#bda98b"/>
    <path d="m68 75-7 49 11 2 11-49m86-13 10 48 11-2-8-49" fill="#c5b18f"/><path d="m80 78 77-10m-75 24 75-10m-64-26-8 4" fill="none"/>
  </g>,
  workbench: <g>
    <path d="m30 43 141-16 33 17L62 63Z" fill="#d9c9ad"/><path d="m62 63 142-19v13L62 77Z" fill="#b69e7e"/>
    <path d="m68 77-5 53 12 2 8-54m99-14 7 54 12-2-8-54" fill="#c5b18f"/><path d="m79 108 108-14m-100 18 96-13m-111-34v18h26V66m-22 18v12" fill="none"/>
    <circle cx="72" cy="89" r="2" fill="#75614f"/><circle cx="87" cy="87" r="2" fill="#75614f"/>
  </g>,
  chair: <g>
    <path d="m78 44 11-7 7 37m38-41 10 7-4 38" fill="none" strokeWidth="4"/><path d="m88 72 52-5 10 13-60 7Z" fill="#e3d6c0"/><path d="m90 87-8 39 10 2 11-39m32-4 8 39 10-2-9-39" fill="#c5b18f"/>
    <path d="m89 48 51 1m-49 8 50 1m-49 8 49 1m-49 28 48-5" fill="none"/>
  </g>,
  armchair: <g>
    <path d="m64 43 12-8 8 40m56-35 12 10-4 31" fill="none" strokeWidth="5"/><path d="m82 76 58-6 15 16-68 8Z" fill="#e2d5bf"/><path d="m84 94-8 31 11 3 13-32m50-9 12 36-10 4-17-35" fill="#c6b18e"/>
    <path d="m80 84 66-7m-47-22 48-3m-47 10 47-3m-51 55 47-6" fill="none"/>
  </g>,
  dresser: <g>
    <path d="m61 35 98-10 12 9v82l-110 10Z" fill="#dfd1ba"/><path d="M61 35v91l-11-8V42Z" fill="#c7b492"/>
    <path d="m73 43 86-9v20l-86 9Zm0 27 86-9v20l-86 9Zm0 27 86-9v20l-86 9Z" fill="#e9dfcd"/>
    <path d="m110 51 9-1m-9 29 9-1m-9 27 9-1" fill="none" strokeWidth="3"/><path d="m64 125-2 9m91-10 2 8" fill="none" strokeWidth="4"/>
  </g>,
  wardrobe: <g>
    <path d="m55 24 105-10 12 10v104l-117 12Z" fill="#dfd1ba"/><path d="M55 24v116l-10-8V30Z" fill="#c8b695"/><path d="m69 34 42-4v87l-42 5Zm48-5 42-4v87l-42 5Z" fill="#e8ddca"/>
    <path d="M103 72v12m21-15v12" fill="none" strokeWidth="3"/><path d="m62 139-2 7m99-10 1 7" fill="none" strokeWidth="4"/>
  </g>,
  bed: <g>
    <path d="m42 46 20-6v73l-20 7Z m116-50 17 8v67l-17-8Z" transform="translate(0 20)" fill="#c8b695"/>
    <path d="m60 65 98-10 17 9-99 11Z" fill="#e5d8c2"/><path d="m76 74 99-10v28l-99 11Z" fill="#d3c2a6"/>
    <path d="m77 102-3 26 10 2 5-28m73-8 3 26 10-2-4-27" fill="#c3ad8b"/><path d="m65 60 49-5m-47 12 49-5" fill="none"/>
  </g>,
  panelDoor: <g>
    <path d="m65 20 94-9 13 8v112l-107 10Z" fill="#dfd1ba"/><path d="M65 20v121l-11-9V27Z" fill="#c7b492"/>
    <path d="m78 34 67-6v36l-67 7Zm0 46 67-7v39l-67 7Z" fill="#e8ddca"/><circle cx="148" cy="78" r="3" fill="#8a6d55"/>
  </g>,
  window: <g>
    <path d="m45 36 126-13 8 8v89L45 134Z" fill="#dfd1ba"/><path d="M45 36v98l-10-9V41Z" fill="#c7b492"/>
    <path d="m58 47 48-5v32l-48 5Zm56-6 53-5v32l-53 5Zm-56 47 48-5v31l-48 5Zm56-6 53-5v31l-53 5Z" fill="#e8ddca"/>
    <path d="m109 40-2 75m-51-39 108-11" fill="none" strokeWidth="4"/>
  </g>,
  staircase: <g>
    <path d="m35 122 32-22 32 0 32-22 32 0 30-22" fill="none" strokeWidth="5"/><path d="m42 101 52 0v10H42Zm32-22 52 0v10H74Zm32-22 52 0v10h-52Zm32-22 52 0v10h-52Z" fill="#d8c7aa"/>
    <path d="m35 122 158-94m-143 83v15m31-36v14m32-36v15m32-36v15" fill="none"/>
  </g>,
  pergola: <g>
    <path d="M47 50v81m29-83v83m68-93v92m28-93v92" fill="none" strokeWidth="5"/><path d="m36 43 144-16 8 9-143 17Z" fill="#d8c7aa"/>
    <path d="m52 34 6-18 127-13 1 17M78 38l6-19m29 15 5-18m28 16 5-18m27 16 3-18" fill="none" strokeWidth="3"/>
    <path d="m47 67 125-13m-125 39 125-13" fill="none"/>
  </g>,
  deck: <g>
    <path d="m36 54 133-15 16 9L52 65Z" fill="#e2d5be"/><path d="m52 65 133-17v47L52 112Z" fill="#c6b18f"/>
    <path d="m64 63 1 46m31-50 1 45m31-49 1 46m31-50 1 46" fill="none"/><path d="m56 115 125-16m-118 24 120-16" fill="none" strokeWidth="4"/>
    <circle cx="78" cy="74" r="1.5" fill="#79634d"/><circle cx="110" cy="70" r="1.5" fill="#79634d"/><circle cx="144" cy="66" r="1.5" fill="#79634d"/>
  </g>,
  wallCladding: <g>
    <path d="m52 26 111-12 9 8v109L52 143Z" fill="#e2d5be"/><path d="m52 26-11 10v103l11 4Z" fill="#c7b492"/>
    <path d="m53 42 116-12m-116 30 116-12m-116 30 116-12m-116 30 116-12m-116 30 116-12" fill="none" strokeWidth="5"/>
    <path d="m67 40 2 14m29-17 2 14m29-17 2 14m-62 19 2 14m29-17 2 14m29-17 2 14m-62 19 2 14m29-17 2 14m29-17 2 14" fill="none" strokeWidth="1"/>
  </g>,
  moulding: <g>
    <path d="m31 63 40-10 12-20 29-7 13 13 21-3 14 19 31-5v28l-31 5-14-19-21 3-13-13-29 7-12 20-40 10Z" fill="#e3d6c0"/>
    <path d="m31 63 40-10 12-20 29-7 13 13 21-3 14 19 31-5m-129 38 40-10 12-20m29-7 13 13 21-3 14 19" fill="none"/>
    <path d="M35 111h149m-139 7h120" fill="none" strokeWidth="1"/>
  </g>,
  turnedVase: <g>
    <path d="M92 23h36m-32 0q4 12-7 25-16 18-13 44 4 31 33 34 29-3 33-34 3-26-13-44-11-13-7-25" fill="#e2d5be"/>
    <path d="M92 23h36m-32 0q4 12-7 25-16 18-13 44 4 31 33 34 29-3 33-34 3-26-13-44-11-13-7-25M111 17v114m-25-48q25 8 50 0m-48 20q23 7 46 0" fill="none"/>
    <path d="M74 130h74" fill="none" strokeWidth="4"/>
  </g>,
};

export function WorkpieceSketch({ product }: { product: Workpiece }) {
  const drawing = drawings[product.illustration];
  if (!drawing) throw new Error(`Missing product sketch: ${product.illustration}`);

  return <svg className="workpiece-sketch" viewBox="0 0 220 150" role="img" aria-label={`Эскиз изделия: ${product.name}`}>
    <rect className="workpiece-sketch-paper" x="1" y="1" width="218" height="148" rx="12"/>
    <g className="workpiece-sketch-lines" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1">{drawing}</g>
  </svg>;
}

export function WorkpieceGallery() {
  return <section className="workpiece-catalog" aria-labelledby="workpiece-catalog-title" data-testid="workpiece-gallery">
    <div className="workpiece-catalog-intro">
      <p className="workpiece-catalog-kicker">Маленькие вещи и большие конструкции</p>
      <h2 id="workpiece-catalog-title">25 примеров столярных и плотницких изделий</h2>
      <p>Столяр создаёт мебель, двери и точные детали; плотник собирает деревянные конструкции и элементы здания. На практике эти области часто пересекаются. Карточки показывают, как меняются точность, инструменты и техника по мере роста сложности.</p>
    </div>
    <div className="workpiece-grid">
      {products.map(product => <article className="workpiece-card" key={product.id} data-product-id={product.id}>
        <WorkpieceSketch product={product}/>
        <div className="workpiece-card-content">
          <div className="workpiece-card-badges">
            <span>{product.category}</span>
            <span className={`workpiece-level workpiece-level-${product.level === 'Новичок' ? 'beginner' : product.level === 'Средний' ? 'intermediate' : 'advanced'}`}>{product.level}</span>
          </div>
          <h3>{product.name}</h3>
          <p className="workpiece-description">{product.description}</p>
          <dl className="workpiece-specs">
            <div><dt>Инструменты</dt><dd>{product.tools.join(' · ')}</dd></div>
            <div><dt>Станки</dt><dd>{product.machines.join(' · ')}</dd></div>
          </dl>
        </div>
      </article>)}
    </div>
  </section>;
}
