import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';
import { WINDOW } from '@core/platform/platform';

@Service()
export class MatrixRainService {
  private readonly document = inject(DOCUMENT);
  private readonly window = inject(WINDOW);
  private stop: (() => void) | null = null;

  start(durationMs = 12_000): void {
    const window = this.window;
    if (!window || this.stop) {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const canvas = this.document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'matrix-rain';
    this.document.body.appendChild(canvas);
    const context = canvas.getContext('2d');
    if (!context) {
      canvas.remove();
      return;
    }

    const glyphs = 'アカサタナハマヤラワ0123456789<>{}[]()=;ngAngular';
    const fontSize = 16;
    let drops: number[] = [];
    const resize = (): void => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drops = Array.from({ length: Math.ceil(canvas.width / fontSize) }, () => Math.random() * -50);
    };
    resize();

    const accent =
      window.getComputedStyle(this.document.documentElement).getPropertyValue('--accent').trim() || '#22ecaa';
    let frame = 0;
    const draw = (): void => {
      context.fillStyle = 'rgba(0, 0, 0, 0.08)';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = accent;
      context.font = `${fontSize}px monospace`;
      drops.forEach((y, column) => {
        context.fillText(glyphs.charAt(Math.floor(Math.random() * glyphs.length)), column * fontSize, y * fontSize);
        drops[column] = y * fontSize > canvas.height && Math.random() > 0.975 ? 0 : y + 1;
      });
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);

    const timeout = window.setTimeout(() => this.stop?.(), durationMs);
    const onKey = (): void => this.stop?.();
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKey, { once: true });
    window.addEventListener('pointerdown', onKey, { once: true });

    this.stop = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onKey);
      canvas.remove();
      this.stop = null;
    };
  }
}
