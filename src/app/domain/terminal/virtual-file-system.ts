export interface VfsFile {
  readonly kind: 'file';
  readonly name: string;
  readonly content: string;
  readonly route?: string;
}

export interface VfsDirectory {
  readonly kind: 'dir';
  readonly name: string;
  readonly children: readonly VfsNode[];
}

export type VfsNode = VfsFile | VfsDirectory;

export const file = (name: string, content: string, route?: string): VfsFile =>
  route === undefined ? { kind: 'file', name, content } : { kind: 'file', name, content, route };

export const dir = (name: string, children: readonly VfsNode[]): VfsDirectory => ({
  kind: 'dir',
  name,
  children: [...children].sort(
    (a, b) => Number(b.kind === 'dir') - Number(a.kind === 'dir') || a.name.localeCompare(b.name),
  ),
});

export class VirtualFileSystem {
  constructor(
    private readonly root: VfsDirectory,
    readonly home: string,
  ) {}

  resolve(path: string, cwd: string): string {
    const trimmed = path.trim();
    let base: string;
    let rest: string;
    if (trimmed === '' || trimmed === '~') {
      return this.home;
    } else if (trimmed.startsWith('~/')) {
      base = this.home;
      rest = trimmed.slice(2);
    } else if (trimmed.startsWith('/')) {
      base = '/';
      rest = trimmed;
    } else {
      base = cwd;
      rest = trimmed;
    }

    const segments = base.split('/').filter(Boolean);
    for (const segment of rest.split('/')) {
      if (segment === '' || segment === '.') {
        continue;
      }
      if (segment === '..') {
        segments.pop();
      } else {
        segments.push(segment);
      }
    }
    return `/${segments.join('/')}`;
  }

  stat(absolutePath: string): VfsNode | undefined {
    let node: VfsNode = this.root;
    for (const segment of absolutePath.split('/').filter(Boolean)) {
      if (node.kind !== 'dir') {
        return undefined;
      }
      const child: VfsNode | undefined = node.children.find((candidate) => candidate.name === segment);
      if (!child) {
        return undefined;
      }
      node = child;
    }
    return node;
  }

  list(absolutePath: string, all = false): readonly VfsNode[] | undefined {
    const node = this.stat(absolutePath);
    if (node?.kind !== 'dir') {
      return undefined;
    }
    return all ? node.children : node.children.filter((child) => !child.name.startsWith('.'));
  }

  display(absolutePath: string): string {
    if (absolutePath === this.home) {
      return '~';
    }
    return absolutePath.startsWith(`${this.home}/`) ? `~${absolutePath.slice(this.home.length)}` : absolutePath;
  }

  complete(partial: string, cwd: string, filter: (node: VfsNode) => boolean = () => true): string[] {
    const slash = partial.lastIndexOf('/');
    const typedDir = slash === -1 ? '' : partial.slice(0, slash + 1);
    const prefix = slash === -1 ? partial : partial.slice(slash + 1);
    const directory = typedDir === '' ? cwd : this.resolve(typedDir, cwd);
    const children = this.list(directory, prefix.startsWith('.')) ?? [];
    return children
      .filter((child) => child.name.toLowerCase().startsWith(prefix.toLowerCase()))
      .filter((child) => child.kind === 'dir' || filter(child))
      .map((child) => `${typedDir}${child.name}${child.kind === 'dir' ? '/' : ''}`);
  }

  *walk(absolutePath = '/', depth = 0): Generator<{ path: string; node: VfsNode; depth: number }> {
    const node = this.stat(absolutePath);
    if (!node) {
      return;
    }
    yield { path: absolutePath, node, depth };
    if (node.kind === 'dir') {
      for (const child of node.children) {
        yield* this.walk(absolutePath === '/' ? `/${child.name}` : `${absolutePath}/${child.name}`, depth + 1);
      }
    }
  }
}
