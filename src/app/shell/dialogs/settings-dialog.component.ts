import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/translations/en';
import { isOneOf } from '@core/storage/storage.service';
import {
  FONT_SCALES,
  type FontScale,
  type Language,
  LANGUAGES,
  MOTION_PREFERENCES,
  type MotionPreference,
  SettingsStore,
  type ThemeId,
  THEMES,
} from '@core/settings/settings.store';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'ide-settings-dialog',
  imports: [ModalComponent, TranslatePipe],
  template: `
    <ide-modal
      [open]="workbench.dialog() === 'settings'"
      [heading]="'settings.title' | t"
      [closeLabel]="'dialog.close' | t"
      (closed)="workbench.closeDialog()"
    >
      <form class="form" (submit)="$event.preventDefault()">
        <fieldset>
          <legend>{{ 'settings.theme' | t }}</legend>
          <div class="themes">
            @for (theme of themes; track theme) {
              <label class="theme" [attr.data-preview]="theme">
                <input
                  type="radio"
                  name="theme"
                  [value]="theme"
                  [checked]="settings.theme() === theme"
                  (change)="setTheme(theme)"
                />
                <span class="swatch" aria-hidden="true"><span></span><span></span><span></span></span>
                <span>{{ labels.theme[theme] | t }}</span>
              </label>
            }
          </div>
        </fieldset>

        <label class="field">
          <span>{{ 'settings.language' | t }}</span>
          <select #language [value]="settings.language()" (change)="setLanguage(language.value)">
            @for (option of languages; track option) {
              <option [value]="option" [selected]="settings.language() === option">
                {{ labels.language[option] | t }}
              </option>
            }
          </select>
        </label>

        <fieldset>
          <legend>{{ 'settings.fontScale' | t }}</legend>
          <div class="segmented">
            @for (scale of fontScales; track scale) {
              <label>
                <input
                  type="radio"
                  name="fontScale"
                  [value]="scale"
                  [checked]="settings.fontScale() === scale"
                  (change)="setFontScale(scale)"
                />
                <span>{{ labels.fontScale[scale] | t }}</span>
              </label>
            }
          </div>
        </fieldset>

        <fieldset>
          <legend>{{ 'settings.motion' | t }}</legend>
          <div class="segmented">
            @for (motion of motions; track motion) {
              <label>
                <input
                  type="radio"
                  name="motion"
                  [value]="motion"
                  [checked]="settings.motion() === motion"
                  (change)="setMotion(motion)"
                />
                <span>{{ labels.motion[motion] | t }}</span>
              </label>
            }
          </div>
        </fieldset>

        <label class="check">
          <input #crt type="checkbox" [checked]="settings.crt()" (change)="settings.update({ crt: crt.checked })" />
          <span>{{ 'settings.crt' | t }}</span>
        </label>

        <button type="button" class="reset" (click)="settings.reset()">{{ 'settings.reset' | t }}</button>
      </form>
    </ide-modal>
  `,
  styleUrl: './settings-dialog.component.scss',
})
export class SettingsDialogComponent {
  protected readonly settings = inject(SettingsStore);
  protected readonly workbench = inject(WorkbenchStore);

  protected readonly themes = THEMES;
  protected readonly languages = LANGUAGES;
  protected readonly fontScales = FONT_SCALES;
  protected readonly motions = MOTION_PREFERENCES;

  protected readonly labels: {
    readonly theme: Readonly<Record<ThemeId, TranslationKey>>;
    readonly language: Readonly<Record<Language, TranslationKey>>;
    readonly fontScale: Readonly<Record<FontScale, TranslationKey>>;
    readonly motion: Readonly<Record<MotionPreference, TranslationKey>>;
  } = {
    theme: {
      midnight: 'theme.midnight',
      'dark-plus': 'theme.dark-plus',
      light: 'theme.light',
      'high-contrast': 'theme.high-contrast',
    },
    language: { en: 'language.en', pt: 'language.pt', pl: 'language.pl' },
    fontScale: { sm: 'fontScale.sm', md: 'fontScale.md', lg: 'fontScale.lg' },
    motion: { system: 'motion.system', reduce: 'motion.reduce', full: 'motion.full' },
  };

  protected setTheme(theme: ThemeId): void {
    this.settings.update({ theme });
  }
  protected setLanguage(value: string): void {
    if (isOneOf(LANGUAGES)(value)) {
      this.settings.update({ language: value });
    }
  }
  protected setFontScale(fontScale: FontScale): void {
    this.settings.update({ fontScale });
  }
  protected setMotion(motion: MotionPreference): void {
    this.settings.update({ motion });
  }
}
