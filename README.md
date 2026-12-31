# Keyboard Kintsugi

Mend the broken keys. Make the whole keyboard stronger.

**Use it now: https://drpiyushent.github.io/key-rescue/**

Keyboard Kintsugi is a free, open-source web page that does two jobs:

1. **Repair.** It finds the keys on your keyboard that have stopped working and gives each one a replacement, for example Caps Lock + W to type Q.
2. **Power up.** It adds up to 62 shortcuts to any keyboard, broken or not.

Both jobs end up in one small file, `KeyboardKintsugi.ahk`, which runs with [AutoHotkey v2](https://www.autohotkey.com/), a free and open-source program for Windows.

Kintsugi is the Japanese craft of mending broken pottery with gold. This project was called Key Rescue until version 3.0.

## How to use it

1. **Test.** Open the page and press every key once. Working keys turn green.
2. **Repair.** Click "I have pressed every key". Each dead key gets a replacement, shown in plain words.
3. **Power up.** Tick the power-ups you want. Skip this step if you only want the repair.
4. **Get your file.** Install AutoHotkey v2 once, download `KeyboardKintsugi.ahk`, double-click it. A green H appears near the clock.

To keep it after a restart, right-click the green H and choose **Start with Windows**. To stop it, choose **Exit**.

Nothing is uploaded. Your choices are saved in your browser only.

## The power-ups

Repair combinations and one-press shortcuts can be changed on the page: click and press the keys you prefer. Built-in short codes, the Caps Lock layer and the mouse wheel actions are fixed. Anything that needs one of your dead keys is flagged or left out automatically.

### Type less

| Power-up | Shortcut |
|---|---|
| My email address | `;em` |
| My phone number | `;ph` |
| My address | `;ad` |
| My sign-off | `;sig` |
| A phrase I type a lot | `;ty` |
| My own short codes |  |
| Today's date | `;dd` |
| Today's date for file names | `;ds` |
| The time now | `;tt` |
| Date and time together | `;dt` |
| Tomorrow's date | `;tom` |
| The day of the week | `;day` |
| A greeting that fits the hour | `;hi` |
| Symbols pack |  |
| Fix common typos as I type |  |
| Add the apostrophe for me |  |

### Fix text in one press

| Power-up | Shortcut |
|---|---|
| MAKE IT UPPERCASE | `Ctrl + Alt + U` |
| make it lowercase | `Ctrl + Alt + L` |
| Make It Title Case | `Ctrl + Alt + K` |
| Make it sentence case | `Ctrl + Alt + S` |
| Join broken lines | `Ctrl + Alt + J` |
| Remove extra spaces | `Ctrl + Alt + R` |
| Sort lines A to Z | `Ctrl + Alt + Shift + S` |
| Remove duplicate lines | `Ctrl + Alt + Shift + D` |
| Number the lines | `Ctrl + Alt + Shift + N` |
| Bullet the lines | `Ctrl + Alt + Shift + B` |
| Wrap in "quotes" | `Ctrl + Alt + 8` |
| Wrap in (brackets) | `Ctrl + Alt + 9` |
| Count words and characters | `Ctrl + Alt + W` |

### Clipboard

| Power-up | Shortcut |
|---|---|
| Paste as plain text | `Ctrl + Alt + V` |
| A second clipboard | `Ctrl + Alt + C / Ctrl + Alt + B` |
| Add to what I copied | `Ctrl + Alt + A` |

### Search

| Power-up | Shortcut |
|---|---|
| Search the web for the selected text | `Ctrl + Alt + G` |
| Search box from anywhere | `Ctrl + Alt + Space` |

### Windows and screen

| Power-up | Shortcut |
|---|---|
| Pin this window on top | `Ctrl + Alt + T` |
| Make this window see-through | `Ctrl + Alt + O` |
| Centre this window | `Ctrl + Alt + Enter` |
| Minimise this window | `Ctrl + Alt + M` |
| Make this window full size, or back | `Ctrl + Alt + Z` |
| Close this window | `Ctrl + Alt + X` |
| Turn the screen off now | `Ctrl + Alt + Backspace` |
| Screenshot part of the screen | `Ctrl + Alt + P` |

### Open things fast

| Power-up | Shortcut |
|---|---|
| Open my favourite 1 | `Ctrl + Alt + 1` |
| Open my favourite 2 | `Ctrl + Alt + 2` |
| Open my favourite 3 | `Ctrl + Alt + 3` |
| Open my favourite 4 | `Ctrl + Alt + 4` |
| Open my favourite 5 | `Ctrl + Alt + 5` |
| Open my Downloads folder | `Ctrl + Alt + D` |
| Open Notepad | `Ctrl + Alt + N` |
| Open the calculator | `Ctrl + Alt + =` |
| Open Windows Settings | `Ctrl + Alt + ,` |
| Save a quick note | `Ctrl + Alt + I / Ctrl + Alt + Shift + I` |

### Caps Lock becomes a power key

| Power-up | Shortcut |
|---|---|
| Arrow keys under my right hand | `Caps Lock + I, J, K, L` |
| Jump to the start or end | `Caps Lock + U, O, Y, H` |
| Delete forwards | `Caps Lock + ⌫` |
| Volume and music keys | `Caps Lock + ↑, ↓, →, ←, Space, M, Wheel up, Wheel down` |
| F1 to F12 on the number row | `Caps Lock + 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, -, =` |
| When I press Caps Lock on its own |  |

### Mouse

| Power-up | Shortcut |
|---|---|
| Scroll over the taskbar to change volume |  |
| Shift + wheel scrolls sideways |  |

### Focus and breaks

| Power-up | Shortcut |
|---|---|
| Remind me to take a break |  |
| Focus timer | `Ctrl + Alt + F` |

The page also has an on-screen keyboard and a list of 22 tricks that are already built into Windows.

## What it cannot do

- It does not fix the hardware. You get another way to type the dead key.
- The file works after you sign in to Windows. On the sign-in screen use the Windows on-screen keyboard, or the registry option on the Repair step (single-key replacements only).
- Shortcuts do not reach programs running as administrator unless the file also runs as administrator.
- The Fn key and laptop media buttons cannot be seen or remapped.
- The repair file is for Windows. The tester and on-screen keyboard work on any computer.

## Is it safe?

The generated file is plain text. Read it on the last step of the page, or open it in Notepad, before you run it. On a work computer, check that you are allowed to install software.

## How it was tested (version 3.0, 31 Dec 2026)

- Browser: 52 automated checks in headless Chromium (test flow, repair plan, shortcut clashes, dead-key handling, re-chosen shortcuts, download, phone width).
- Syntax: 69 generated files, including every power-up on its own, pass AutoHotkey's own validator.
- Behaviour on real Windows 11 with AutoHotkey 2.0.36: a 41-check self-test presses synthetic keys against a generated file with every power-up switched on, and compares what comes out. It covers the repair combinations, short codes, typo and apostrophe fixes, symbols, twelve text shortcuts, the Caps Lock layer, the clipboard shortcuts, pin on top, pause and resume, and the shortcut list.
- Not covered by automated tests: power-ups that open a program, folder, website or timer, the mouse-wheel power-ups, and the registry files.

## Build from source

The page is a single file with no dependencies. The source is in `src/` and `python3 build.py` joins it into `index.html`.

- `src/page.html`: layout and styles
- `src/app.js`: keyboard test, repair planner, power-up catalogue, file generator
- `src/ahk.txt`: the AutoHotkey snippets the generator draws on

## Licence

MIT. See `LICENSE`.
