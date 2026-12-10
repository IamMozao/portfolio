import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, InjectionToken, PLATFORM_ID } from '@angular/core';
import type { KeyPlatform } from '@domain/keyboard/key-chord';

export const IS_BROWSER = new InjectionToken<boolean>('IS_BROWSER', {
  providedIn: 'root',
  factory: () => isPlatformBrowser(inject(PLATFORM_ID)),
});

export const KEY_PLATFORM = new InjectionToken<KeyPlatform>('KEY_PLATFORM', {
  providedIn: 'root',
  factory: () => {
    if (!inject(IS_BROWSER)) {
      return 'other';
    }
    const navigator = inject(DOCUMENT).defaultView?.navigator;
    return /mac|iphone|ipad/i.test(navigator?.userAgent ?? '') ? 'mac' : 'other';
  },
});

export const WINDOW = new InjectionToken<Window | null>('WINDOW', {
  providedIn: 'root',
  factory: () => (inject(IS_BROWSER) ? inject(DOCUMENT).defaultView : null),
});
