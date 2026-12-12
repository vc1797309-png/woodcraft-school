import './lesson-takeaways.css';

export function LessonTakeaways({ items, lessonId }: { items?: string[]; lessonId: string }) {
  if (!items?.length) return null;
  return <section className="lesson-takeaways" aria-labelledby={`lesson-takeaways-${lessonId}`}>
    <h3 id={`lesson-takeaways-${lessonId}`}>Главное</h3>
    <ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
  </section>;
}
