import { useCallback } from 'react';

import { HI } from '@/content/hi';
import { useApp } from '@/store/app';

import { translate } from './i18n';

export function useT() {
  const hindi = useApp((s) => s.lang === 'hi');
  return useCallback((text: string) => (hindi ? translate(text, HI) : text), [hindi]);
}

/** For dates shown on screen. The invoice always formats in en-IN. */
export const useLocale = () => (useApp((s) => s.lang === 'hi') ? 'hi-IN' : 'en-IN');
