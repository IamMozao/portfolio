export type IconShape =
  | { readonly tag: 'path'; readonly d: string }
  | { readonly tag: 'circle'; readonly cx: number; readonly cy: number; readonly r: number }
  | { readonly tag: 'line'; readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number }
  | { readonly tag: 'polyline' | 'polygon'; readonly points: string }
  | {
      readonly tag: 'rect';
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly rx: number;
    };

const path = (d: string): IconShape => ({ tag: 'path', d });
const circle = (cx: number, cy: number, r: number): IconShape => ({ tag: 'circle', cx, cy, r });
const line = (x1: number, y1: number, x2: number, y2: number): IconShape => ({ tag: 'line', x1, y1, x2, y2 });
const polyline = (points: string): IconShape => ({ tag: 'polyline', points });
const polygon = (points: string): IconShape => ({ tag: 'polygon', points });
const rect = (x: number, y: number, width: number, height: number, rx = 2): IconShape => ({
  tag: 'rect',
  x,
  y,
  width,
  height,
  rx,
});

export const ICONS = {
  user: [path('M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'), circle(12, 7, 4)],
  folder: [path('M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z')],
  'git-branch': [line(6, 3, 6, 15), circle(18, 6, 3), circle(6, 18, 3), path('M18 9a9 9 0 0 1-9 9')],
  book: [
    path('M4 19.5A2.5 2.5 0 0 1 6.5 17H20'),
    path('M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'),
  ],
  'help-circle': [circle(12, 12, 10), path('M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3'), line(12, 17, 12.01, 17)],
  settings: [
    circle(12, 12, 3),
    path(
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z',
    ),
  ],
  code: [polyline('16 18 22 12 16 6'), polyline('8 6 2 12 8 18')],
  search: [circle(11, 11, 8), line(21, 21, 16.65, 16.65)],
  x: [line(18, 6, 6, 18), line(6, 6, 18, 18)],
  'chevron-right': [polyline('9 18 15 12 9 6')],
  'chevron-down': [polyline('6 9 12 15 18 9')],
  minus: [line(5, 12, 19, 12)],
  square: [rect(3, 3, 18, 18)],
  copy: [rect(9, 9, 13, 13), path('M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1')],
  'more-horizontal': [circle(12, 12, 1), circle(19, 12, 1), circle(5, 12, 1)],
  terminal: [polyline('4 17 10 11 4 5'), line(12, 19, 20, 19)],
  play: [polygon('5 3 19 12 5 21 5 3')],
  'alert-triangle': [
    path('M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'),
    line(12, 9, 12, 13),
    line(12, 17, 12.01, 17),
  ],
  'alert-circle': [circle(12, 12, 10), line(12, 8, 12, 12), line(12, 16, 12.01, 16)],
  info: [circle(12, 12, 10), line(12, 16, 12, 12), line(12, 8, 12.01, 8)],
  download: [path('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'), polyline('7 10 12 15 17 10'), line(12, 15, 12, 3)],
  'external-link': [
    path('M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'),
    polyline('15 3 21 3 21 9'),
    line(10, 14, 21, 3),
  ],
  'maximize-2': [polyline('15 3 21 3 21 9'), polyline('9 21 3 21 3 15'), line(21, 3, 14, 10), line(3, 21, 10, 14)],
  'minimize-2': [polyline('4 14 10 14 10 20'), polyline('20 10 14 10 14 4'), line(14, 10, 21, 3), line(3, 21, 10, 14)],
  'trash-2': [
    polyline('3 6 5 6 21 6'),
    path('M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'),
    line(10, 11, 10, 17),
    line(14, 11, 14, 17),
  ],
  'file-text': [
    path('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'),
    polyline('14 2 14 8 20 8'),
    line(16, 13, 8, 13),
    line(16, 17, 8, 17),
    polyline('10 9 9 9 8 9'),
  ],
  'bar-chart': [line(12, 20, 12, 10), line(18, 20, 18, 4), line(6, 20, 6, 16)],
  mail: [
    path('M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z'),
    polyline('22,6 12,13 2,6'),
  ],
  link: [
    path('M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'),
    path('M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'),
  ],
  'corner-down-left': [polyline('9 10 4 15 9 20'), path('M20 4v7a4 4 0 0 1-4 4H4')],
  menu: [line(3, 12, 21, 12), line(3, 6, 21, 6), line(3, 18, 21, 18)],
  'rotate-ccw': [polyline('1 4 1 10 7 10'), path('M3.51 15a9 9 0 1 0 2.13-9.36L1 10')],
} as const satisfies Record<string, readonly IconShape[]>;

export type IconName = keyof typeof ICONS;
