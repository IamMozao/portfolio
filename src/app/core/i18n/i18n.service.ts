import { computed, inject, Pipe, type PipeTransform, Service } from '@angular/core';
import { type Language, SettingsStore } from '../settings/settings.store';
import { type Dictionary, EN, type TranslationKey } from './translations/en';
import { PL } from './translations/pl';
import { PT } from './translations/pt';

const DICTIONARIES: Readonly<Record<Language, Dictionary>> = { en: EN, pt: PT, pl: PL };

export type TranslationParams = Readonly<Record<string, string | number>>;

@Service()
export class I18n {
  private readonly settings = inject(SettingsStore);
  private readonly dictionary = computed(() => DICTIONARIES[this.settings.language()]);

  readonly language = this.settings.language;

  t(key: TranslationKey, params?: TranslationParams): string {
    const template = this.dictionary()[key];
    return params ? template.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match)) : template;
  }
}

@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18n);

  transform(key: TranslationKey, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }
}
