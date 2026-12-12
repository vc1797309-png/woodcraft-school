import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { WorkshopProject, WorkshopProjectSummary } from '../App';
import projectDetailsData from '../data/project-details.json';
import { ProjectDetailsTabs } from './ProjectDetailsTabs';
import { MaterialBreadcrumbs, RelatedMaterials } from './RelatedMaterials';

const projectDetails = projectDetailsData as Record<string, Partial<WorkshopProject>>;

export function ProjectModal({ project, planned, onClose, onTogglePlan, relatedLinks }: {
  project: WorkshopProjectSummary;
  planned: boolean;
  onClose: () => void;
  onTogglePlan: () => void;
  relatedLinks: import('../data/links').MaterialLink[];
}) {
  const details = projectDetails[project.id];
  if (!details) throw new Error(`Missing project details for ${project.id}`);
  const fullProject = { ...project, ...details } as WorkshopProject;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const restoreFocus = useRef(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (restoreFocus.current && opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  return <dialog ref={dialogRef} className="lesson-modal project-modal" aria-modal="true" aria-labelledby="project-modal-title" onClose={onClose} data-testid="project-modal" onClick={event => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
  }}>
    <button type="button" className="modal-close button-quiet" onClick={onClose} aria-label="Закрыть проект" data-testid="close-project"><X size={20}/></button>
    <MaterialBreadcrumbs section="Проекты" title={fullProject.name} onLeave={() => { restoreFocus.current = false; onClose(); }}/>
    <p className="modal-meta">{fullProject.number} · {fullProject.level} · {fullProject.time}</p>
    <h2 id="project-modal-title">{fullProject.name}</h2>
    <ProjectDetailsTabs project={fullProject} requiredLessonLinks={relatedLinks.filter(link => link.kind === 'lesson' && (project.requiredLessons ?? []).includes(link.id))}/>
    <p>Оценка — активная работа. Сушка клея и покрытия добавляет время по инструкции производителя.</p>
    <RelatedMaterials heading="Инструменты и уроки" links={relatedLinks} note="Здесь есть и альтернативные способы обработки. Обязательный комплект для этого плана указан выше; станки не заменяют очного инструктажа."/>
    <button type="button" className="button-primary" aria-pressed={planned} onClick={onTogglePlan} data-testid="project-modal-plan">{planned ? 'Убрать из планов' : 'Добавить в планы'}</button>
  </dialog>;
}
