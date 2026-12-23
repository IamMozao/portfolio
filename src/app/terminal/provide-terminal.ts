import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  CoffeeCommand,
  ExitCommand,
  MatrixCommand,
  RmCommand,
  SudoCommand,
  VimCommand,
} from './commands/easter-egg.commands';
import { CatCommand, CdCommand, LsCommand, OpenCommand, PwdCommand, TreeCommand } from './commands/navigation.commands';
import {
  ContactCommand,
  DownloadCommand,
  EmailCommand,
  ProjectsCommand,
  TechsCommand,
  WhoamiCommand,
} from './commands/portfolio.commands';
import {
  ClearCommand,
  DateCommand,
  EchoCommand,
  HelpCommand,
  HistoryCommand,
  LangCommand,
  NeofetchCommand,
  SettingsCommand,
  ThemeCommand,
} from './commands/system.commands';
import { provideTerminalCommands } from './terminal.model';

export function provideTerminal(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideTerminalCommands(
      LsCommand,
      CdCommand,
      PwdCommand,
      CatCommand,
      TreeCommand,
      OpenCommand,
      WhoamiCommand,
      ProjectsCommand,
      TechsCommand,
      ContactCommand,
      EmailCommand,
      DownloadCommand,
      HelpCommand,
      ClearCommand,
      HistoryCommand,
      EchoCommand,
      DateCommand,
      ThemeCommand,
      LangCommand,
      SettingsCommand,
      NeofetchCommand,
      SudoCommand,
      RmCommand,
      CoffeeCommand,
      VimCommand,
      ExitCommand,
      MatrixCommand,
    ),
  ]);
}
