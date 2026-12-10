import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { experienceFor } from '@domain/portfolio/experience';
import type { Project, Technology } from '@domain/portfolio/portfolio.models';
import { ExperienceChartComponent } from './experience-chart.component';

const tech = (id: string, color: string): Technology => ({
  id,
  name: id,
  category: 'framework',
  color,
  monogram: id,
  description: '',
});
const projects: Project[] = [
  { id: 'a', name: 'A', summary: '', company: 'X', period: { start: '2018', end: '2023' }, technologies: ['angular'] },
  { id: 'b', name: 'B', summary: '', company: 'X', period: { start: '2022', end: '2023' }, technologies: ['react'] },
];
const now = new Date(2026, 0, 1);

describe('ExperienceChartComponent', () => {
  it('renders one linked bar per used technology and marks the selected one', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ExperienceChartComponent);
    fixture.componentRef.setInput('experience', [
      experienceFor(tech('angular', '#f00'), projects, now),
      experienceFor(tech('react', '#0ff'), projects, now),
      experienceFor(tech('cobol', '#000'), projects, now),
    ]);
    fixture.componentRef.setInput('selectedId', 'react');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const rows = element.querySelectorAll<HTMLAnchorElement>('a.row');
    expect(rows.length).toBe(2);
    expect(rows[0]?.getAttribute('href')).toBe('/technologies/angular');
    expect(element.querySelector('[aria-current="true"]')?.textContent).toContain('react');
  });
});
