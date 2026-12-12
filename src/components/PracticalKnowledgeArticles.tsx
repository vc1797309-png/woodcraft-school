import articlesData from '../data/practical-articles.json';
import { lessonPath } from '../lib/materialRoutes';
import './practical-knowledge-articles.css';

type PracticalArticle = {
  id: string;
  title: string;
  whenToUse: string;
  tools: string;
  example: string;
  commonMistakes: string;
  body: string;
};

const articles = articlesData as PracticalArticle[];
const relatedLessons: Record<string, Array<{ id: string; label: string }>> = {
  'choose-wood-for-first-project': [{ id:'species-guide', label:'Справочник пород' }, { id:'grain', label:'Читаем волокна и выбираем доску' }],
  'dry-assembly-before-glue': [{ id:'joint', label:'Соединение на шкантах' }, { id:'glue', label:'Склейка деталей' }],
  'prepare-for-finishing': [{ id:'finish', label:'Шлифуем, не стирая форму' }, { id:'oil', label:'Масло для древесины' }],
  'fastener-near-edge': [{ id:'drill', label:'Дрель без сюрпризов' }, { id:'driver', label:'Шуруповёрт' }],
  'mark-from-one-reference': [{ id:'measure', label:'Измеряем без догадок' }, { id:'measuring-square', label:'Столярный угольник' }],
};

export function PracticalKnowledgeArticles() {
  return <section className="practical-articles section" id="practical-articles" aria-labelledby="practical-articles-title" data-testid="practical-knowledge-articles">
    <div className="section-head">
      <div><span className="section-kicker">Короткие памятки</span><h2 id="practical-articles-title">Пять вопросов перед работой.</h2></div>
      <p className="section-intro">Практические заметки дополняют уроки: когда применять приём, что подготовить и какую проверку сделать на обрезке.</p>
    </div>
    <div className="practical-article-grid">
      {articles.map((article, index) => <details className="practical-article" id={`practical-article-${article.id}`} key={article.id} data-testid={`practical-article-${article.id}`}>
        <summary>
          <span className="practical-article-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="practical-article-title">{article.title}</span>
          <span className="practical-article-arrow" aria-hidden="true">+</span>
        </summary>
        <div className="practical-article-content">
          <p>{article.body}</p>
          <dl>
            <div><dt>Когда пригодится</dt><dd>{article.whenToUse}</dd></div>
            <div><dt>Что подготовить</dt><dd>{article.tools}</dd></div>
            <div><dt>Пример</dt><dd>{article.example}</dd></div>
            <div><dt>Частые ошибки</dt><dd>{article.commonMistakes}</dd></div>
          </dl>
          <div className="practical-article-links">
            {relatedLessons[article.id]?.map(link => <a href={lessonPath(link.id)} key={link.id}>{link.label}<span aria-hidden="true">→</span></a>)}
          </div>
        </div>
      </details>)}
    </div>
  </section>;
}
