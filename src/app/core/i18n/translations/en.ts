export const EN = {
  'app.title': 'Murilo Rosa · Senior front-end developer',
  'skip.link': 'Skip to content',

  'menu.file': 'File',
  'menu.download': 'Download',
  'menu.help': 'Help',
  'menu.label': 'Application menu',
  'menu.open': 'Open {page}',
  'menu.terminalCommands': 'Terminal commands',

  'search.placeholder': 'Search for anything',

  'window.hidePanel': 'Toggle panel',
  'window.fullscreen': 'Toggle full screen',
  'window.close': 'Exit',

  'activity.label': 'Pages',
  'activity.help': 'Help',
  'activity.settings': 'Settings',

  'page.welcome': 'Welcome',
  'page.about': 'About',
  'page.projects': 'Projects',
  'page.technologies': 'Technologies',
  'page.notFound': 'Not found',

  'tabs.label': 'Open editors',
  'tabs.close': 'Close {name}',
  'breadcrumbs.label': 'Breadcrumbs',

  'panel.label': 'Panel',
  'panel.terminal': 'Terminal',
  'panel.quickRun': 'Quick run',
  'panel.warnings': 'Warnings',
  'panel.options': 'Panel options',
  'panel.clear': 'Clear terminal',
  'panel.maximize': 'Maximize panel',
  'panel.restore': 'Restore panel size',
  'panel.hide': 'Hide panel',
  'panel.resize': 'Resize panel',

  'terminal.placeholder': 'Run commands...',
  'terminal.input': 'Terminal command',
  'terminal.output': 'Terminal output',
  'terminal.greeting': 'Welcome to my portfolio. Type `help` to list commands, or press Tab to autocomplete.',

  'quickRun.intro': 'Click a command to run it in the terminal.',
  'warnings.empty': 'No problems have been detected in the workspace.',

  'palette.label': 'Command palette',
  'palette.placeholder': 'Search pages, projects, technologies and commands',
  'palette.empty': 'No matching results',
  'palette.hint': 'Type > to show commands only',
  'palette.group.page': 'Pages',
  'palette.group.project': 'Projects',
  'palette.group.technology': 'Technologies',
  'palette.group.command': 'Commands',

  'settings.title': 'Settings',
  'settings.theme': 'Color theme',
  'settings.language': 'Language',
  'settings.fontScale': 'Font size',
  'settings.motion': 'Motion',
  'settings.crt': 'Retro CRT effect',
  'settings.reset': 'Reset to defaults',

  'theme.midnight': 'Midnight Teal',
  'theme.dark-plus': 'Dark+',
  'theme.light': 'Light',
  'theme.high-contrast': 'High Contrast',
  'language.en': 'English',
  'language.pt': 'Português (Brasil)',
  'language.pl': 'Polski',
  'fontScale.sm': 'Small',
  'fontScale.md': 'Medium',
  'fontScale.lg': 'Large',
  'motion.system': 'Follow system',
  'motion.reduce': 'Reduce',
  'motion.full': 'Full',

  'dialog.close': 'Close',
  'help.title': 'Help',
  'help.shortcuts': 'Keyboard shortcuts',
  'help.terminal': 'Things to try in the terminal',

  'landing.title': 'Welcome!',
  'landing.subtitle': "I'm {name}",
  'landing.tagline': 'and this is my web portfolio.',
  'landing.body.1':
    "Here you'll find information about me, my career and some of the projects I've worked on. This whole website mimics an IDE, the place we developers pretty much live in. Work with what you know, right?",
  'landing.body.2':
    "That means you can use the terminal below to move around the site, look things up and find a few easter eggs hidden along the way. Not familiar with terminals? No problem: everything also works like a regular website. And if you're curious, the list on the right shows some shortcuts to get you started.",
  'landing.shortcuts': 'Shortcuts',

  'command.goTo': 'Go to {page}',
  'command.palette': 'Show command palette',
  'command.terminal': 'Focus terminal',
  'command.panel': 'Toggle panel',
  'command.help': 'Help',
  'command.settings': 'Open settings',
  'command.downloadCv': 'Download CV',
  'command.downloadCvPrint': 'Download CV (print version)',
  'command.downloadContent': 'Download portfolio as JSON',
  'command.nextTheme': 'Next color theme',
  'command.fullscreen': 'Toggle full screen',
  'command.exit': 'Exit',

  'category.go': 'Go',
  'category.view': 'View',
  'category.file': 'File',
  'category.help': 'Help',
  'category.preferences': 'Preferences',

  'projects.rail': 'Jump to year',
  'projects.heading': 'Projects',

  'tech.heading': 'Technologies',
  'tech.chart': 'Years of experience',
  'tech.hint': 'Pick a technology to see how long I have worked with it and on which projects.',
  'tech.years': '{years} yrs',
  'tech.since': 'since {year}',
  'tech.ongoing': 'still using it',
  'tech.lastUsed': 'last used {year}',
  'tech.none': 'Not used in a listed project yet.',
  'tech.projectsUsing': 'Projects using {name}',
  'tech.timeline': 'Years active',
  'tech.close': 'Close chart',
  'tech.tableCaption': 'Years of experience per technology',
  'tech.colTechnology': 'Technology',
  'tech.colYears': 'Years',

  'notFound.body': 'This file does not exist. Maybe it was renamed, or never committed.',
  'notFound.back': 'Go back home',

  'goodbye.title': 'Process exited with code 0.',
  'goodbye.body': 'Thanks for stopping by.',
  'goodbye.reopen': 'Reopen portfolio',

  'download.cvMissing': 'The CV is not published yet. Add it to public/cv/ to enable this download.',
} as const;

export type TranslationKey = keyof typeof EN;
export type Dictionary = Readonly<Record<TranslationKey, string>>;
