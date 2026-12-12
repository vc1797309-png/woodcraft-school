import { ArrowLeft, Eye, Grip, Sparkles, type LucideIcon } from "lucide-react";
import safetyData from "../data/safety-infographic.json";
import { ChecklistPrintButton } from "../components/ChecklistPrintButton";
import "./safety-infographic.css";

const icons: Record<string, LucideIcon> = { eye: Eye, grip: Grip, sparkles: Sparkles };

export function SafetyInfographicPage() {
  return (
    <div className="safety-infographic">
      <header className="safety-infographic-header">
        <a className="safety-infographic-brand" href="/" data-testid="link-home">
          <span className="safety-infographic-mark" aria-hidden="true">М</span>
          <span>Мастерская</span>
        </a>
        <a className="safety-infographic-back" href="/knowledge#safety" data-testid="link-back-safety">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>К разделу «Безопасность»</span>
        </a>
      </header>

      <main className="safety-infographic-main">
        <nav className="collection-breadcrumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="/knowledge#safety">Безопасность</a><span aria-hidden="true">/</span><span aria-current="page">Инфографика</span></nav>
        <div className="safety-infographic-kicker" data-testid="text-infographic-kicker">{safetyData.kicker}</div>
        <h1 data-testid="heading-safety-infographic">{safetyData.title}</h1>
        <p className="safety-infographic-lead" data-testid="text-safety-intro">{safetyData.intro}</p>
        <ChecklistPrintButton/>
        <figure className="safety-infographic-sketch" data-image-prompt={safetyData.illustration.imagePrompt} data-testid="safety-sketch">
          <img className="pencil-artwork" src={safetyData.illustration.src} width="1000" height="420" alt={safetyData.illustration.alt} loading="lazy" decoding="async"/>
          <figcaption>{safetyData.illustration.caption}</figcaption>
        </figure>

        <section className="safety-infographic-steps" aria-label="Три привычки безопасной работы">
          {safetyData.items.map((item, index) => {
            const Icon = icons[item.icon] ?? Eye;
            return <article className="safety-infographic-step" key={item.id} data-testid={`content-${item.id}`}>
              <div className="safety-infographic-illustration" aria-hidden="true">
                <Icon size={44} strokeWidth={1.35} />
                <span className="safety-infographic-index">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="safety-infographic-copy">
                <p className="safety-infographic-label">{item.label}</p>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
                <p className="safety-infographic-note">{item.note}</p>
              </div>
            </article>;
          })}
        </section>

        <aside className="safety-infographic-reminder" data-testid="content-safety-reminder">
          <span className="safety-infographic-reminder-mark" aria-hidden="true">!</span>
          <p><strong>{safetyData.reminderTitle}</strong> {safetyData.reminder}</p>
        </aside>
      </main>
    </div>
  );
}
