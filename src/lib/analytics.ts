type AnalyticsData = Record<string, string | number | boolean>;

export type AnalyticsEvent =
  | 'learning_started'
  | 'projects_browsed'
  | 'lesson_opened'
  | 'lesson_progress_changed'
  | 'lesson_filter_changed'
  | 'project_plan_changed'
  | 'project_details_opened'
  | 'knowledge_article_opened'
  | 'lesson_group_opened'
  | 'master_note_changed'
  | 'faq_opened';

declare global {
  interface Window {
    umami?: {
      track(name: string, data?: AnalyticsData): void | Promise<unknown>;
    };
  }
}

/** Uses the tracker injected by Publishing; never sends search text or learner identity. */
export function trackEvent(name: AnalyticsEvent, data?: AnalyticsData): void {
  if (typeof window === 'undefined') return;
  try {
    const result = window.umami?.track(name, data);
    void Promise.resolve(result).catch(() => {
      // An unavailable analytics service must not interrupt learning.
    });
  } catch {
    // Tracking is optional, including when blocked by browser privacy tools.
  }
}
