# ADR 0001: Everything is a command

**Status:** accepted

## Context

The site mimics an IDE. The same action (open a page, download the CV, open settings) is reachable from the menu bar, keyboard shortcuts, the command palette, the landing page hints and the terminal. Implementing each entry point separately would drift.

## Decision

Every user-facing action is an `IdeCommand` with an id, a translated title, optional keybindings and a `run()` function, registered once in `core/workbench/provide-workbench.ts`. Menus, shortcuts, the palette and the help dialog read from `CommandRegistry`. Terminal commands are a separate plugin system (`TERMINAL_COMMANDS` multi-provider), and they call IDE commands by id when they need to (`download cv` → `file.downloadCv`).

## Consequences

- Adding a shortcut is one string in one place; it then shows up in menus, the palette and the help dialog with the right ⌘/Ctrl label.
- Failures in any command land in the WARNINGS tab via `ErrorHandler` instead of crashing the UI.
