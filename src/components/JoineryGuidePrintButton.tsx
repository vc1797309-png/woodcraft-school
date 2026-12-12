import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download } from 'lucide-react';
import { printWithBodyClass } from '../lib/printing';
import { recordTemplateDownload } from '../lib/woodcraftProgress';
import joineryIllustrationsData from '../data/joinery-illustrations.json';
import './joinery-guide-print.css';

type JoineryKind = 'butt' | 'lap' | 'dowels' | 'groove' | 'tenon' | 'finger' | 'dovetail';
type JoineryIllustration = { src:string; alt:string; caption:string };
const illustrations = joineryIllustrationsData as Record<JoineryKind, JoineryIllustration>;

const guideItems: Array<{ kind:JoineryKind; title:string; use:string }> = [
  { kind:'butt', title:'Соединение встык', use:'Простой прямой узел; прочность повышают подходящим крепежом или накладками.' },
  { kind:'lap', title:'Вполдерева', use:'Перекрёстная или угловая сборка, когда важно уложить детали в одну плоскость.' },
  { kind:'dowels', title:'Шкантовое', use:'Скрытое соединение деталей мебельных щитов и рам при точной разметке отверстий.' },
  { kind:'groove', title:'Паз', use:'Опора для полки, дна или панели; паз распределяет нагрузку вдоль детали.' },
  { kind:'tenon', title:'Шип-паз', use:'Прочное рамное соединение стоек и перекладин при точной подгонке шипа и гнезда.' },
  { kind:'finger', title:'Ящичный шип', use:'Угловое соединение коробов с большой площадью склейки и повторяющимся шагом.' },
  { kind:'dovetail', title:'Ласточкин хвост', use:'Механически удерживает угол ящика от разъединения; требует точной разметки и подгонки.' },
];

export function JoineryGuidePrintButton() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return <>
    <button
      className="button-outline joinery-guide-print-button"
      type="button"
      onClick={() => {
        printWithBodyClass('printing-joinery-guide');
        recordTemplateDownload('joinery-guide');
      }}
      aria-label="Распечатать памятку по базовым соединениям или сохранить её в PDF"
      data-testid="joinery-guide-print"
    >
      <Download size={16} aria-hidden="true"/>
      Сохранить памятку в PDF
    </button>
    {mounted && typeof document !== 'undefined' ? createPortal(
      <section className="joinery-guide-print-sheet" aria-label="Памятка по базовым столярным соединениям">
        <header>
          <p>МАСТЕРСКАЯ · КРАТКИЙ СПРАВОЧНИК</p>
          <h1>Базовые столярные соединения</h1>
          <p>Выбирайте узел по нагрузке, направлению волокон, материалу и способу изготовления. Перед чистовой деталью проверьте посадку на обрезке.</p>
        </header>
        <div className="joinery-guide-print-grid">
          {guideItems.map(item => {
            const illustration = illustrations[item.kind];
            return <article key={item.kind}>
              <img src={illustration.src} alt={illustration.alt}/>
              <div><h2>{item.title}</h2><p>{item.use}</p><small>{illustration.caption}</small></div>
            </article>;
          })}
        </div>
        <footer>Схемы учебные, не в масштабе. Проверяйте размеры и безопасность по конкретному проекту и инструменту.</footer>
      </section>,
      document.body,
    ) : null}
  </>;
}
