# Key Rescue

Free, open-source tool that finds dead keys on a Windows keyboard and works around them.

**Use it:** https://drpiyushent.github.io/key-rescue/

It does not repair hardware. It remaps working keys to do the job of dead ones, and gives you a clickable on-screen keyboard.

## Quick start

1. Open the page in Chrome or Edge. Press every key once.
2. Click **Finish test → repair**, then **Repair my keyboard**. `KeyRescue.ahk` downloads.
3. Install [AutoHotkey v2](https://www.autohotkey.com) (free, once).
4. Double-click `KeyRescue.ahk`.
5. To keep it after a restart, right-click the green **H** icon near the clock and tick **Start with Windows**.

## What the fix does

| Dead key | Fix |
|---|---|
| Letter, number, symbol, Enter, Space and similar | Hold Caps Lock and press the nearest working key. Add Shift for capitals. |
| Shift, Ctrl, Alt or Win on one side | Use the one on the other side. No remap. |
| Both sides of a modifier | A spare key (for example Right Ctrl) takes over. |

Example: with Q, `'` and `/` dead, you get Caps + W = Q, Caps + ; = `'`, Caps + . = `/`.

You can change any choice on the Repair tab.

## Undo

Right-click the tray icon, untick **Start with Windows**, then choose **Exit**. Delete `KeyRescue.ahk`.

The Advanced section can also make a registry remap (single keys only, needs administrator rights and a restart). Download the undo file with it.

## Limits

- Windows only, designed for a US QWERTY layout.
- The script does not run on the sign-in screen. If your password uses a dead key, use the Windows on-screen keyboard there.
- It does not reach apps running as administrator, and some games block it.
- A web page cannot see the Fn key.
- If many neighbouring keys fail, or after a spill, get the hardware checked.

## Privacy and safety

One HTML file, no dependencies, no server, no tracking. Key presses stay in your browser. The script is plain text: read it before running it.

## Run offline or contribute

Download `index.html` and open it. Issues and pull requests are welcome.

## Tested

Page logic tested in headless Chromium. Sample scripts pass AutoHotkey's syntax validation. Reports from real keyboards are welcome.

## Credits

Idea and testing by Dr Piyush ([@drpiyushENT](https://x.com/drpiyushENT)). Built with Claude (AI). Uses [AutoHotkey](https://www.autohotkey.com), a separate open-source project.

MIT License.
