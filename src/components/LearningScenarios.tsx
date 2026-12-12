import scenariosData from '../data/learning-scenarios.json';
import type { WorkshopProjectSummary } from '../App';
import { projectPath } from '../lib/materialRoutes';
import './learning-scenarios.css';

type Scenario = { id: string; title: string; projectId: string; pathLabel: string; challenge: string; samplePoints: number; sampleLevel: string };

export function LearningScenarios({ projects }: { projects: WorkshopProjectSummary[] }) {
  const scenarios = (scenariosData as Scenario[]).flatMap(scenario => {
    const project = projects.find(item => item.id === scenario.projectId);
    return project ? [{ ...scenario, project }] : [];
  });
  return <section className="learning-scenarios" aria-labelledby="learning-scenarios-title" data-testid="learning-scenarios">
    <div className="learning-scenarios-heading">
      <div><span className="section-kicker">Учебные примеры · не отзывы</span><h3 id="learning-scenarios-title">Как может выглядеть путь.</h3></div>
      <p>Баллы и уровни ниже — только примеры расчёта по механике сайта, не реальные истории или статистика учеников.</p>
    </div>
    <div className="learning-scenarios-grid">
      {scenarios.map(scenario => <article className="learning-scenario" key={scenario.id}>
        <span className="learning-scenario-project">{scenario.project.number} · {scenario.project.level}</span>
        <h4>{scenario.title}</h4>
        <p className="learning-scenario-path">{scenario.pathLabel}</p>
        <p>{scenario.challenge}</p>
        <div className="learning-scenario-footer"><span>Пример: {scenario.samplePoints} баллов · {scenario.sampleLevel}</span><a href={projectPath(scenario.projectId)}>План проекта <span aria-hidden="true">→</span></a></div>
      </article>)}
    </div>
  </section>;
}
