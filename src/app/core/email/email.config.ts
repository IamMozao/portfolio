import { InjectionToken } from '@angular/core';

export const WEB3FORMS_ACCESS_KEY = '22d86ee3-b057-4b8e-973f-2fab15d34ba8';

export const EMAIL_ACCESS_KEY = new InjectionToken<string>('EMAIL_ACCESS_KEY', {
  providedIn: 'root',
  factory: () => WEB3FORMS_ACCESS_KEY,
});
