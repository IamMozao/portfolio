import { computed, Service, signal } from '@angular/core';
import type { IssueSeverity } from '@domain/portfolio/content-validator';

export interface Problem {
  readonly id: number;
  readonly severity: IssueSeverity;
  readonly source: string;
  readonly message: string;
  readonly at: Date;
}

@Service()
export class ProblemsStore {
  private nextId = 1;
  private readonly items = signal<readonly Problem[]>([]);

  readonly problems = computed(() =>
    [...this.items()].sort((a, b) => severityRank(a.severity) - severityRank(b.severity) || b.id - a.id),
  );
  readonly count = computed(() => this.items().filter((problem) => problem.severity !== 'info').length);

  report(severity: IssueSeverity, source: string, message: string): void {
    if (this.items().some((problem) => problem.source === source && problem.message === message)) {
      return;
    }
    const problem: Problem = { id: this.nextId++, severity, source, message, at: new Date() };
    this.items.update((current) => [...current, problem].slice(-100));
  }

  dismiss(id: number): void {
    this.items.update((current) => current.filter((problem) => problem.id !== id));
  }

  clear(): void {
    this.items.set([]);
  }
}

const severityRank = (severity: IssueSeverity): number => ({ error: 0, warning: 1, info: 2 })[severity];
