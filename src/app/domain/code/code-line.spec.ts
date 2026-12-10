import { blank, line, lineText, quote, toIdentifier } from './code-line';

describe('code lines', () => {
  it('builds tokens fluently', () => {
    const built = line(1).keyword('const').sp().prop('name').text(' = ').str('Murilo').punct(';').build();
    expect(built.indent).toBe(1);
    expect(built.tokens.map((token) => token.kind)).toEqual([
      'keyword',
      'plain',
      'property',
      'plain',
      'string',
      'punctuation',
    ]);
    expect(lineText(built)).toBe("  const name = 'Murilo';");
  });

  it('builds linked string arrays', () => {
    const link = { commands: ['/technologies', 'angular'] as const, label: 'Angular' };
    const built = line()
      .stringArray([{ value: 'angular', link }, { value: 'rxjs' }])
      .build();
    expect(lineText(built)).toBe("['angular', 'rxjs']");
    expect(built.tokens[1]?.link).toEqual(link);
    expect(built.tokens[3]?.link).toBeUndefined();
  });

  it('carries anchors', () => {
    expect(line().comment('// --- 2021').anchor('year-2021').build().anchor).toBe('year-2021');
    expect(blank().tokens).toHaveLength(0);
  });

  it('escapes quotes', () => {
    expect(quote("it's")).toBe("'it\\'s'");
  });

  it('turns ids into identifiers', () => {
    expect(toIdentifier('ide-portfolio')).toBe('idePortfolio');
    expect(toIdentifier('sample-trading-dashboard')).toBe('sampleTradingDashboard');
    expect(toIdentifier('3d-viewer')).toBe('_3dViewer');
  });
});
