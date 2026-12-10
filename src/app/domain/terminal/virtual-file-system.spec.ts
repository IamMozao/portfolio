import { dir, file, VirtualFileSystem } from './virtual-file-system';

describe('VirtualFileSystem', () => {
  const vfs = new VirtualFileSystem(
    dir('', [
      dir('home', [
        dir('murilo', [
          file('README.md', '# hi'),
          file('.secrets', 'nope'),
          dir('projects', [file('portfolio.ts', 'code', '/projects')]),
          dir('pages', [file('about.page.mz', '', '/about')]),
        ]),
      ]),
    ]),
    '/home/murilo',
  );
  const home = '/home/murilo';

  it('resolves relative, absolute and home paths', () => {
    expect(vfs.resolve('projects', home)).toBe('/home/murilo/projects');
    expect(vfs.resolve('../..', `${home}/projects`)).toBe('/home');
    expect(vfs.resolve('~/pages/./about.page.mz', '/')).toBe('/home/murilo/pages/about.page.mz');
    expect(vfs.resolve('/', home)).toBe('/');
    expect(vfs.resolve('', '/')).toBe(home);
    expect(vfs.resolve('../../../..', home)).toBe('/');
  });

  it('stats files and directories', () => {
    expect(vfs.stat('/home/murilo/README.md')).toMatchObject({ kind: 'file', content: '# hi' });
    expect(vfs.stat('/home/murilo/projects')?.kind).toBe('dir');
    expect(vfs.stat('/home/murilo/README.md/nope')).toBeUndefined();
    expect(vfs.stat('/nope')).toBeUndefined();
  });

  it('lists directories first and hides dotfiles unless asked', () => {
    expect(vfs.list(home)?.map((node) => node.name)).toEqual(['pages', 'projects', 'README.md']);
    expect(vfs.list(home, true)?.map((node) => node.name)).toContain('.secrets');
    expect(vfs.list(`${home}/README.md`)).toBeUndefined();
  });

  it('displays paths relative to home', () => {
    expect(vfs.display(home)).toBe('~');
    expect(vfs.display(`${home}/projects`)).toBe('~/projects');
    expect(vfs.display('/home')).toBe('/home');
  });

  it('completes paths, keeping what the user typed', () => {
    expect(vfs.complete('pro', home)).toEqual(['projects/']);
    expect(vfs.complete('projects/po', home)).toEqual(['projects/portfolio.ts']);
    expect(vfs.complete('.', home)).toEqual(['.secrets']);
    expect(vfs.complete('p', home, () => false)).toEqual(['pages/', 'projects/']);
  });

  it('walks the tree depth-first', () => {
    const paths = [...vfs.walk(home)].map((entry) => entry.path);
    expect(paths[0]).toBe(home);
    expect(paths).toContain('/home/murilo/projects/portfolio.ts');
  });
});
