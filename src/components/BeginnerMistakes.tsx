import mistakesData from '../data/beginner-mistakes.json';
import lessonCatalogData from '../data/lesson-catalog.json';
import { lessonPath } from '../lib/materialRoutes';
import './beginner-mistakes.css';

type Mistake = {
  id: string;
  title: string;
  category: string;
  illustration: 'saw' | 'drill' | 'plane' | 'measure' | 'clamp' | 'glue' | 'sanding' | 'finish' | 'grain' | 'screw-edge' | 'warped-frame';
  relatedLessonId?: string;
  description: string;
  steps: string[];
  prevention: string[];
};

const mistakes = mistakesData as Mistake[];
const lessonTitles = new Map(lessonCatalogData.map(lesson => [lesson.id, lesson.title]));
const categoryTone: Record<string, string> = {
  'Электроинструмент':'electric','Ручной инструмент':'hand','Разметка':'measure','Соединения':'joinery',
  'Склеивание и отделка':'finish','Крепёж':'fastener','Сборка':'assembly','Обработка':'process',
};

const illustrationAssets: Record<Mistake['illustration'], { src: string; alt: string }> = {
  saw: {
    src: '/images/beginner-mistakes/saw-drift.webp',
    alt: 'Полотно ручной пилы отклоняется от карандашной линии на закреплённой доске',
  },
  drill: {
    src: '/images/beginner-mistakes/drill-tearout.webp',
    alt: 'Сверло выходит с обратной стороны доски и вырывает волокна',
  },
  plane: {
    src: '/images/beginner-mistakes/uneven-planing.webp',
    alt: 'Рубанок оставляет волнистую неровную поверхность',
  },
  measure: {
    src: '/images/beginner-mistakes/mixed-reference-edges.webp',
    alt: 'Разметка двух деталей от разных базовых кромок приводит к несовпадающим меткам',
  },
  clamp: {
    src: '/images/beginner-mistakes/clamp-slip.webp',
    alt: 'Струбцина смещает детали соединения при неравномерном затягивании',
  },
  glue: {
    src: '/images/beginner-mistakes/glue-flood.webp',
    alt: 'Излишек клея выдавливается из деревянного соединения',
  },
  sanding: {
    src: '/images/beginner-mistakes/sanding-swirls.webp',
    alt: 'Круговые риски от шлифмашины видны на поверхности доски',
  },
  finish: {
    src: '/images/beginner-mistakes/finish-runs.webp',
    alt: 'Толстый слой покрытия оставил потёк на вертикальной деревянной панели',
  },
  grain: {
    src: '/images/beginner-mistakes/against-grain-redrawn.webp',
    alt: 'Две руки держат рубанок; за режущей кромкой видны небольшие задиры волокон',
  },
  'screw-edge': {
    src: '/images/beginner-mistakes/screw-split-near-edge.webp',
    alt: 'Шуруп слишком близко к краю раскалывает деревянную заготовку',
  },
  'warped-frame': {
    src: '/images/beginner-mistakes/frame-out-of-square.webp',
    alt: 'Перекошенная деревянная рамка имеет разные диагонали',
  },
};

export function MistakeIllustration({ kind }: { kind: Mistake['illustration'] }) {
  const illustration = illustrationAssets[kind];
  return <img
    className={`mistake-illustration pencil-artwork mistake-illustration-${kind}`}
    src={illustration.src}
    width="1024"
    height="1024"
    alt={illustration.alt}
    loading="lazy"
    decoding="async"
  />;
}

export function BeginnerMistakes() {
  return <section className="section beginner-mistakes" id="beginner-mistakes" aria-labelledby="beginner-mistakes-title" data-testid="beginner-mistakes">
    <div className="section-head">
      <div><div className="section-kicker">Практика без спешки</div><h2 id="beginner-mistakes-title">Ошибки новичков</h2></div>
      <p className="section-intro">Разберите частые ситуации до работы с чистовой деталью. Если инструмент ведёт себя неожиданно, остановитесь и проверьте настройку.</p>
    </div>
    <div className="beginner-mistake-grid">
      {mistakes.map(mistake => <article id={`beginner-mistake-${mistake.id}`} className={`beginner-mistake-card mistake-tone-${categoryTone[mistake.category] ?? 'hand'}`} key={mistake.id} data-testid={`beginner-mistake-${mistake.id}`}>
        <figure className="beginner-mistake-figure">
          <MistakeIllustration kind={mistake.illustration}/>
          <figcaption>{mistake.category} · учебная иллюстрация</figcaption>
        </figure>
        <div className="beginner-mistake-copy">
          <span className="beginner-mistake-category"><i aria-hidden="true"/>{mistake.category}</span>
          <h3>{mistake.title}</h3>
          <p>{mistake.description}</p>
          <h4>Как исправить</h4>
          <ol>{mistake.steps.map((step, index) => <li key={`${mistake.id}-step-${index}`}>{step}</li>)}</ol>
          <aside>
            <h4>Как предупредить</h4>
            <ul>{mistake.prevention.map(tip => <li key={tip}>{tip}</li>)}</ul>
          </aside>
          {mistake.relatedLessonId && lessonTitles.has(mistake.relatedLessonId) && <a className="mistake-lesson-link" href={lessonPath(mistake.relatedLessonId)}>Это тема урока: {lessonTitles.get(mistake.relatedLessonId)}<span aria-hidden="true"> →</span></a>}
        </div>
      </article>)}
    </div>
  </section>;
}
