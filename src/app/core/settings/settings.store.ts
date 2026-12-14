import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Service, signal } from '@angular/core';
import { IS_BROWSER } from '../platform/platform';
import { isOneOf, isRecord, StorageService } from '../storage/storage.service';

export const THEMES = ['midnight', 'dark-plus', 'light', 'high-contrast'] as const;
export const LANGUAGES = ['en', 'pt', 'pl'] as const;
export const FONT_SCALES = ['sm', 'md', 'lg'] as const;
export const MOTION_PREFERENCES = ['system', 'reduce', 'full'] as const;

export type ThemeId = (typeof THEMES)[number];
export type Language = (typeof LANGUAGES)[number];
export type FontScale = (typeof FONT_SCALES)[number];
export type MotionPreference = (typeof MOTION_PREFERENCES)[number];

export interface Settings {
  readonly theme: ThemeId;
  readonly language: Language;
  readonly fontScale: FontScale;
  readonly motion: MotionPreference;
  readonly crt: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'midnight',
  language: 'en',
  fontScale: 'md',
  motion: 'system',
  crt: false,
};

const STORAGE_KEY = 'settings';

function sanitize(value: unknown): Settings {
  if (!isRecord(value)) {
    return DEFAULT_SETTINGS;
  }
  const { theme, language, fontScale, motion, crt } = value;
  return {
    theme: isOneOf(THEMES)(theme) ? theme : DEFAULT_SETTINGS.theme,
    language: isOneOf(LANGUAGES)(language) ? language : DEFAULT_SETTINGS.language,
    fontScale: isOneOf(FONT_SCALES)(fontScale) ? fontScale : DEFAULT_SETTINGS.fontScale,
    motion: isOneOf(MOTION_PREFERENCES)(motion) ? motion : DEFAULT_SETTINGS.motion,
    crt: typeof crt === 'boolean' ? crt : DEFAULT_SETTINGS.crt,
  };
}

@Service()
export class SettingsStore {
  private readonly storage = inject(StorageService);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = inject(IS_BROWSER);

  private readonly state = signal<Settings>(
    this.isBrowser ? sanitize(this.storage.read(STORAGE_KEY, isRecord)) : DEFAULT_SETTINGS,
  );

  readonly settings = this.state.asReadonly();
  readonly theme = computed(() => this.state().theme);
  readonly language = computed(() => this.state().language);
  readonly fontScale = computed(() => this.state().fontScale);
  readonly motion = computed(() => this.state().motion);
  readonly crt = computed(() => this.state().crt);

  constructor() {
    effect(() => {
      const settings = this.state();
      const root = this.document.documentElement;
      root.setAttribute('data-theme', settings.theme);
      root.setAttribute('data-font-scale', settings.fontScale);
      root.setAttribute('data-motion', settings.motion);
      root.setAttribute('data-crt', String(settings.crt));
      root.setAttribute('lang', settings.language === 'pt' ? 'pt-BR' : settings.language);
      if (this.isBrowser) {
        this.storage.write(STORAGE_KEY, settings);
      }
    });
  }

  update(patch: Partial<Settings>): void {
    this.state.update((current) => ({ ...current, ...patch }));
  }

  cycleTheme(): ThemeId {
    const next = THEMES[(THEMES.indexOf(this.theme()) + 1) % THEMES.length] ?? DEFAULT_SETTINGS.theme;
    this.update({ theme: next });
    return next;
  }

  reset(): void {
    this.state.set(DEFAULT_SETTINGS);
  }
}
