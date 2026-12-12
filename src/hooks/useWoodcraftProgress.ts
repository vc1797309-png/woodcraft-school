import { useEffect, useState } from 'react';
import {
  emptyWoodcraftProgress,
  readWoodcraftProgress,
  WOODCRAFT_PROGRESS_EVENT,
  type WoodcraftProgress,
} from '../lib/woodcraftProgress';

export function useWoodcraftProgress() {
  const [progress, setProgress] = useState<WoodcraftProgress>(emptyWoodcraftProgress);
  const [levelUpNotice, setLevelUpNotice] = useState('');

  useEffect(() => {
    const initial = readWoodcraftProgress();
    setProgress(initial);
    let lastSeenLevelUpAt = initial.lastLevelUpAt;
    let noticeTimer = 0;

    const update = (event?: Event) => {
      const detail = event instanceof CustomEvent ? event.detail as WoodcraftProgress | undefined : undefined;
      const next = detail ?? readWoodcraftProgress();
      setProgress(next);
      if (next.lastLevelUpAt > lastSeenLevelUpAt) {
        lastSeenLevelUpAt = next.lastLevelUpAt;
        setLevelUpNotice(next.lastLevelUpMessage);
        window.clearTimeout(noticeTimer);
        noticeTimer = window.setTimeout(() => setLevelUpNotice(''), 6500);
      }
    };

    window.addEventListener(WOODCRAFT_PROGRESS_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(WOODCRAFT_PROGRESS_EVENT, update);
      window.removeEventListener('storage', update);
      window.clearTimeout(noticeTimer);
    };
  }, []);

  return { progress, levelUpNotice };
}
