import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SettingsStore } from './settings.store';

describe('SettingsStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mirrors settings onto <html> and persists them', () => {
    const store = TestBed.inject(SettingsStore);
    store.update({ theme: 'light', language: 'pt' });
    TestBed.tick();

    const root = TestBed.inject(DOCUMENT).documentElement;
    expect(root.dataset['theme']).toBe('light');
    expect(root.lang).toBe('pt-BR');
    expect(localStorage.getItem('ide.v1.settings')).toContain('"theme":"light"');
  });

  it('ignores invalid stored values', () => {
    localStorage.setItem('ide.v1.settings', JSON.stringify({ theme: 'hotdog-stand', fontScale: 'lg' }));
    const store = TestBed.inject(SettingsStore);
    expect(store.theme()).toBe('midnight');
    expect(store.fontScale()).toBe('lg');
  });

  it('cycles through themes', () => {
    const store = TestBed.inject(SettingsStore);
    expect(store.cycleTheme()).toBe('dark-plus');
    expect(store.cycleTheme()).toBe('light');
  });
});
