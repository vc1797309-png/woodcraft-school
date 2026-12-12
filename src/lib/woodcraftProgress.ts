export const WOODCRAFT_PROGRESS_KEY = 'woodcraft_progress';
export const WOODCRAFT_PROGRESS_EVENT = 'woodcraft-progress-updated';
export const SHELF_CHALLENGE_ID = 'shelf-three-evenings';
export const SHELF_CHALLENGE_STEP_IDS = [
  'challenge:shelf:evening-1',
  'challenge:shelf:evening-2',
  'challenge:shelf:evening-3',
] as const;
export const BIRDHOUSE_CHALLENGE_ID = 'birdhouse-three-evenings';
export const BIRDHOUSE_CHALLENGE_STEP_IDS = [
  'challenge:birdhouse:evening-1',
  'challenge:birdhouse:evening-2',
  'challenge:birdhouse:evening-3',
] as const;
const CHALLENGE_STEPS: Record<string, readonly string[]> = {
  [SHELF_CHALLENGE_ID]: SHELF_CHALLENGE_STEP_IDS,
  [BIRDHOUSE_CHALLENGE_ID]: BIRDHOUSE_CHALLENGE_STEP_IDS,
};
const CHALLENGE_STEP_IDS = new Set(Object.values(CHALLENGE_STEPS).flat());
const LEGACY_PROGRESS_KEY = 'masterskaya-progress-v1';

export type SavedCalculation = {
  projectId: string;
  productType: 'shelf' | 'stool' | 'box';
  lengthMm: number;
  widthMm: number;
  thicknessMm: number;
  quantity: number;
  reservePercent: number;
  pricePerCubicMeter: number | null;
  netCubicMeters: number;
  reserveCubicMeters: number;
  estimatedCost: number | null;
  savedAt: number;
};

export type WoodcraftProgress = {
  version: 1;
  creditedLessons: string[];
  /** Read-only snapshot from the existing progress key; never written to woodcraft_progress. */
  legacyLessons?: string[];
  completedMiniTasks: string[];
  completedChallengeSteps: string[];
  completedChallenges: string[];
  downloadedTemplates: string[];
  calculationSignatures: string[];
  ownedTools: string[];
  readingPositions: Record<string, number>;
  lastCalculation: SavedCalculation | null;
  currentLevel: 'Новичок' | 'Подмастерье' | 'Мастер';
  lastLevelUpAt: number;
  lastLevelUpMessage: string;
};

export type WoodcraftProgressBackup = Omit<WoodcraftProgress, 'legacyLessons'>;
export type ProgressRestoreAllowlist = {
  lessonIds: ReadonlySet<string>;
  projectIds: ReadonlySet<string>;
  toolIds: ReadonlySet<string>;
  exerciseIds: ReadonlySet<string>;
};

export const emptyWoodcraftProgress: WoodcraftProgress = {
  version: 1,
  creditedLessons: [],
  completedMiniTasks: [],
  completedChallengeSteps: [],
  completedChallenges: [],
  downloadedTemplates: [],
  calculationSignatures: [],
  ownedTools: [],
  readingPositions: {},
  lastCalculation: null,
  currentLevel: 'Новичок',
  lastLevelUpAt: 0,
  lastLevelUpMessage: '',
};

export type LegacyLearningProgress = {
  lessons: string[];
  projects: string[];
  completedProjects: string[];
  completedStages: string[];
};

function stringIds(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === 'string' && item.length > 0 && item.length < 160))]
    : [];
}

function validCalculation(value: unknown): SavedCalculation | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Partial<SavedCalculation>;
  const numericValues = [
    item.lengthMm, item.widthMm, item.thicknessMm, item.quantity,
    item.reservePercent, item.netCubicMeters, item.reserveCubicMeters,
  ];
  if (
    typeof item.projectId !== 'string'
    || !['shelf', 'stool', 'box'].includes(item.productType ?? '')
    || numericValues.some(number => typeof number !== 'number' || !Number.isFinite(number) || number <= 0)
    || typeof item.savedAt !== 'number'
    || !Number.isFinite(item.savedAt)
  ) return null;
  return {
    projectId: item.projectId,
    productType: item.productType as SavedCalculation['productType'],
    lengthMm: item.lengthMm!,
    widthMm: item.widthMm!,
    thicknessMm: item.thicknessMm!,
    quantity: item.quantity!,
    reservePercent: Math.min(20, Math.max(5, item.reservePercent!)),
    pricePerCubicMeter: typeof item.pricePerCubicMeter === 'number' && item.pricePerCubicMeter >= 0 ? item.pricePerCubicMeter : null,
    netCubicMeters: item.netCubicMeters!,
    reserveCubicMeters: item.reserveCubicMeters!,
    estimatedCost: typeof item.estimatedCost === 'number' && item.estimatedCost >= 0 ? item.estimatedCost : null,
    savedAt: item.savedAt,
  };
}

export function readWoodcraftProgress(): WoodcraftProgress {
  if (typeof window === 'undefined') return { ...emptyWoodcraftProgress, legacyLessons:[] };
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(WOODCRAFT_PROGRESS_KEY) ?? 'null');
    if (!parsed || typeof parsed !== 'object') {
      return { ...emptyWoodcraftProgress, legacyLessons:readLegacyLearningProgress().lessons };
    }
    const value = parsed as Partial<WoodcraftProgress>;
    const creditedLessons = stringIds(value.creditedLessons);
    const legacyLessons = readLegacyLearningProgress().lessons.filter(id => !creditedLessons.includes(id));
    const completedMiniTasks = stringIds(value.completedMiniTasks);
    const completedChallengeSteps = stringIds(value.completedChallengeSteps)
      .filter(id => CHALLENGE_STEP_IDS.has(id));
    const completedChallenges = stringIds(value.completedChallenges)
      .filter(id => Object.hasOwn(CHALLENGE_STEPS, id));
    const readingPositions = Object.fromEntries(
      Object.entries(value.readingPositions ?? {}).filter(([id, position]) =>
        typeof id === 'string' && id.length > 0 && typeof position === 'number'
        && Number.isFinite(position) && position >= 0 && position < 10_000_000,
      ),
    );
    const savedLevel = value.currentLevel === 'Подмастерье' || value.currentLevel === 'Мастер'
      ? value.currentLevel
      : 'Новичок';
    const calculatedLevel = levelForActions(
      new Set([...creditedLessons, ...legacyLessons]).size + completedMiniTasks.length + completedChallenges.length,
    );
    return {
      version: 1,
      creditedLessons,
      legacyLessons,
      completedMiniTasks,
      completedChallengeSteps,
      completedChallenges,
      downloadedTemplates: stringIds(value.downloadedTemplates),
      calculationSignatures: stringIds(value.calculationSignatures),
      ownedTools: stringIds(value.ownedTools),
      readingPositions,
      lastCalculation: validCalculation(value.lastCalculation),
      currentLevel:rankForLevel(savedLevel) >= rankForLevel(calculatedLevel) ? savedLevel : calculatedLevel,
      lastLevelUpAt: typeof value.lastLevelUpAt === 'number' && Number.isFinite(value.lastLevelUpAt) ? value.lastLevelUpAt : 0,
      lastLevelUpMessage: typeof value.lastLevelUpMessage === 'string' ? value.lastLevelUpMessage.slice(0, 200) : '',
    };
  } catch {
    return { ...emptyWoodcraftProgress, legacyLessons:readLegacyLearningProgress().lessons };
  }
}

export function readLegacyLearningProgress(): LegacyLearningProgress {
  if (typeof window === 'undefined') return { lessons: [], projects: [], completedProjects: [], completedStages: [] };
  try {
    const value = JSON.parse(window.localStorage.getItem(LEGACY_PROGRESS_KEY) ?? '{}') as Partial<LegacyLearningProgress>;
    return {
      lessons: stringIds(value.lessons),
      projects: stringIds(value.projects),
      completedProjects: stringIds(value.completedProjects),
      completedStages: stringIds(value.completedStages),
    };
  } catch {
    return { lessons: [], projects: [], completedProjects: [], completedStages: [] };
  }
}

export function levelForActions(actionCount: number): WoodcraftProgress['currentLevel'] {
  if (actionCount >= 15) return 'Мастер';
  if (actionCount >= 5) return 'Подмастерье';
  return 'Новичок';
}

export function rankForLevel(level: WoodcraftProgress['currentLevel']): number {
  return level === 'Мастер' ? 2 : level === 'Подмастерье' ? 1 : 0;
}

export function pointsForProgress(progress: WoodcraftProgress): number {
  return lessonActionsForProgress(progress) * 10
    + progress.completedMiniTasks.length * 20
    + progress.completedChallenges.length * 30
    + progress.downloadedTemplates.length * 15
    + progress.calculationSignatures.length * 25;
}

export function lessonActionsForProgress(progress: WoodcraftProgress): number {
  return new Set([...progress.creditedLessons, ...(progress.legacyLessons ?? [])]).size;
}

function saveProgress(next: WoodcraftProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const { legacyLessons: _legacyLessons, ...persisted } = next;
    window.localStorage.setItem(WOODCRAFT_PROGRESS_KEY, JSON.stringify(persisted));
  } catch {
    // Keep the current interaction usable even when browser storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent<WoodcraftProgress>(WOODCRAFT_PROGRESS_EVENT, { detail: readWoodcraftProgress() }));
}

/** Refreshes views after the existing progress key changes without copying it into the reward ledger. */
export function announceProgressChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<WoodcraftProgress>(WOODCRAFT_PROGRESS_EVENT, { detail:readWoodcraftProgress() }));
}

function withUpdatedLevel(
  previous: WoodcraftProgress,
  next: WoodcraftProgress,
  completedActionsAfter: number,
): WoodcraftProgress {
  const nextLevel = levelForActions(completedActionsAfter);
  if (rankForLevel(nextLevel) <= rankForLevel(previous.currentLevel)) {
    return { ...next, currentLevel: previous.currentLevel };
  }
  return {
    ...next,
    currentLevel: nextLevel,
    lastLevelUpAt: Math.max(Date.now(), previous.lastLevelUpAt + 1),
    lastLevelUpMessage: `Новый учебный уровень — «${nextLevel}». Продолжайте в своём темпе.`,
  };
}

export function creditLesson(id: string): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  if (!id || previous.creditedLessons.includes(id)) return previous;
  const next = withUpdatedLevel(
    previous,
    { ...previous, creditedLessons: [...previous.creditedLessons, id] },
    new Set([...previous.creditedLessons, ...(previous.legacyLessons ?? [])]).size
      + previous.completedMiniTasks.length + previous.completedChallenges.length,
  );
  saveProgress(next);
  return next;
}

export function completeMiniTask(id: string): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  if (!id || previous.completedMiniTasks.includes(id)) return previous;
  const next = withUpdatedLevel(
    previous,
    { ...previous, completedMiniTasks: [...previous.completedMiniTasks, id] },
    new Set([...previous.creditedLessons, ...(previous.legacyLessons ?? [])]).size
      + previous.completedMiniTasks.length + previous.completedChallenges.length + 1,
  );
  saveProgress(next);
  return next;
}

export function completeChallengeStep(
  id: string,
  challengeId: string,
  stepIds: readonly string[],
): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  const expectedSteps = CHALLENGE_STEPS[challengeId];
  if (
    !expectedSteps
    || !expectedSteps.includes(id)
    || expectedSteps.length !== stepIds.length
    || expectedSteps.some((stepId, index) => stepIds[index] !== stepId)
  ) return previous;

  const completedChallengeSteps = [...new Set([...previous.completedChallengeSteps, id])];
  const challengeComplete = stepIds.every(stepId => completedChallengeSteps.includes(stepId));
  const completedChallenges = challengeComplete && !previous.completedChallenges.includes(challengeId)
    ? [...previous.completedChallenges, challengeId]
    : previous.completedChallenges;
  const next = { ...previous, completedChallengeSteps, completedChallenges };
  const earnedChallengeReward = completedChallenges.length > previous.completedChallenges.length;
  const updated = earnedChallengeReward
    ? withUpdatedLevel(
      previous,
      next,
      new Set([...previous.creditedLessons, ...(previous.legacyLessons ?? [])]).size
        + previous.completedMiniTasks.length + completedChallenges.length,
    )
    : next;
  saveProgress(updated);
  return updated;
}

export function recordTemplateDownload(id: string): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  if (!id || previous.downloadedTemplates.includes(id)) return previous;
  const next = { ...previous, downloadedTemplates: [...previous.downloadedTemplates, id] };
  saveProgress(next);
  return next;
}

export function calculationSignature(parts: Array<string | number>): string {
  const value = parts.join('|');
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `calc-${(hash >>> 0).toString(36)}`;
}

export function saveCalculation(
  record: Omit<SavedCalculation, 'savedAt'>,
  signature: string,
): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  const isNew = !previous.calculationSignatures.includes(signature);
  const updated = {
    ...previous,
    calculationSignatures: isNew ? [...previous.calculationSignatures, signature] : previous.calculationSignatures,
    lastCalculation: { ...record, savedAt: Date.now() },
  };
  saveProgress(isNew
    ? { ...updated, currentLevel: previous.currentLevel }
    : updated);
  return updated;
}

export function toggleOwnedTool(id: string): WoodcraftProgress {
  const previous = readWoodcraftProgress();
  if (!id) return previous;
  const ownedTools = previous.ownedTools.includes(id)
    ? previous.ownedTools.filter(toolId => toolId !== id)
    : [...previous.ownedTools, id];
  const next = { ...previous, ownedTools };
  saveProgress(next);
  return next;
}

export function saveReadingPosition(id: string, position: number): WoodcraftProgress {
  if (!id || !Number.isFinite(position) || position < 0) return readWoodcraftProgress();
  const previous = readWoodcraftProgress();
  const next = { ...previous, readingPositions: { ...previous.readingPositions, [id]: Math.min(position, 9_999_999) } };
  saveProgress(next);
  return next;
}

/** The backup contains only gamification-owned state, never a copy of the legacy lesson list. */
export function exportWoodcraftProgress(): WoodcraftProgressBackup {
  const { legacyLessons: _legacyLessons, ...persisted } = readWoodcraftProgress();
  return persisted;
}

/** Validates an imported game snapshot against the current catalogs before saving it. */
export function restoreWoodcraftProgress(
  value: unknown,
  allowlist: ProgressRestoreAllowlist,
): WoodcraftProgress | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const source = value as Partial<WoodcraftProgressBackup>;
  if (source.version !== 1) return null;

  const creditedLessons = stringIds(source.creditedLessons)
    .filter(id => allowlist.lessonIds.has(id)).slice(0, 500);
  const completedMiniTasks = stringIds(source.completedMiniTasks).filter(id => {
    if (id.startsWith('lesson:')) return allowlist.lessonIds.has(id.slice('lesson:'.length));
    if (id.startsWith('offcut:')) return allowlist.exerciseIds.has(id.slice('offcut:'.length));
    return false;
  }).slice(0, 500);
  const completedChallengeSteps = stringIds(source.completedChallengeSteps)
    .filter(id => CHALLENGE_STEP_IDS.has(id));
  const completedChallenges = stringIds(source.completedChallenges)
    .filter(id => Object.hasOwn(CHALLENGE_STEPS, id));
  const ownedTools = stringIds(source.ownedTools)
    .filter(id => allowlist.toolIds.has(id)).slice(0, 200);
  const readingPositions = Object.fromEntries(
    Object.entries(source.readingPositions ?? {}).filter(([id, position]) =>
      allowlist.lessonIds.has(id) && typeof position === 'number'
      && Number.isFinite(position) && position >= 0 && position < 10_000_000,
    ),
  );
  const lastCalculation = validCalculation(source.lastCalculation);
  const normalized: WoodcraftProgress = {
    version: 1,
    creditedLessons,
    completedMiniTasks,
    completedChallengeSteps,
    completedChallenges,
    downloadedTemplates: stringIds(source.downloadedTemplates).slice(0, 300),
    calculationSignatures: stringIds(source.calculationSignatures).slice(0, 300),
    ownedTools,
    readingPositions,
    lastCalculation: lastCalculation && allowlist.projectIds.has(lastCalculation.projectId) ? lastCalculation : null,
    currentLevel: source.currentLevel === 'Подмастерье' || source.currentLevel === 'Мастер'
      ? source.currentLevel
      : 'Новичок',
    lastLevelUpAt: typeof source.lastLevelUpAt === 'number' && Number.isFinite(source.lastLevelUpAt)
      ? Math.max(0, source.lastLevelUpAt)
      : 0,
    lastLevelUpMessage: typeof source.lastLevelUpMessage === 'string'
      ? source.lastLevelUpMessage.slice(0, 200)
      : '',
  };
  saveProgress(normalized);
  return readWoodcraftProgress();
}
