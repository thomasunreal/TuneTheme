# TuneTheme for YouTube Music

**A free Chrome and Edge extension that changes the appearance of [YouTube Music](https://music.youtube.com).**

![Eight of the themes: Midnight Glass, Arctic Frost, Outrun Grid, Pocket DMG, Catppuccin Mocha, Turbo DOS, Peach Sorbet and Emerald Forest](docs/themes.webp)

| Feature | Description |
| :--- | :--- |
| **71 themes** | Dark and light |
| **Custom theme** | Your own colors, fonts and CSS, or the colors of the playing album cover |
| **Two layouts** | New Glass or the standard layout |
| **14 extras** | Timed lyrics, mini player, large cover view and more |
| **Privacy** | No account, tracking or advertisements |

*Beta version. Unofficial: not made by, connected to or approved by YouTube or Google.*

## Screenshots

| Cinema Mode | Album Palette |
| :---: | :---: |
| ![Cinema Mode: a music video lights up the page](docs/cinema.jpg) | ![Album Palette: the page in the colors of the playing cover](docs/home.jpg) |
| **Immersive Player Page** | **Settings panel** |
| ![Immersive Player Page: a large cover](docs/player.jpg) | ![The settings panel on the page](docs/panel.jpg) |

*The songs, artists and covers shown are fictional.*

## Installation

1. Download the zip file from [Releases](../../releases) and unzip it to a permanent folder.
2. Open `chrome://extensions` or `edge://extensions` and turn on **Developer mode**.
3. Select **Load unpacked** and choose the unzipped folder that contains `manifest.json`.
4. Refresh YouTube Music and select the palette button at the top of the page.

Requires Chrome or Edge 111 or newer. Tested on Windows.

**To update,** replace the files in the same folder, reload the extension and refresh YouTube Music.

## Extras

| Group | Extras |
| :--- | :--- |
| **Pages & lists** | Page Transitions, Glass Section Cards, Album Art Hover Glow, Compact Playlist & Queue, Hide Scrollbars |
| **Now playing** | Mini Player Button, Scroll to Change Volume, Synced Lyrics, Immersive Player Page, Spinning Vinyl Cover |
| **Reactive** | Beat Pulse (glow on the bass), Cinema Mode (page lights up with the music video) |
| **Performance** | Smooth Wheel Scrolling, Lite Glass While Scrolling |

## Privacy

- Runs only on `music.youtube.com`. Settings are saved in your browser, and in your browser account if sync is on.
- **Synced Lyrics** (off by default) sends the song title, artist and length, and the name of this extension, to [LRCLIB](https://lrclib.net), which can also see your IP address.
- Only paste **Custom CSS** from people you trust. It can change the page and load pictures from other websites.

## Troubleshooting

- **Looks wrong:** refresh the page. If that does not help, report it with your browser version and theme.
- **Feels slow:** turn on Lite Glass While Scrolling or select Old Look, the standard layout.

## Credits

Lyrics: [LRCLIB](https://lrclib.net). Icons: [Feather](https://github.com/feathericons/feather) and [Material Icons](https://github.com/google/material-design-icons), see [THIRD-PARTY.md](THIRD-PARTY.md).

Color schemes: [Catppuccin](https://github.com/catppuccin/catppuccin), [Dracula](https://github.com/dracula/dracula-theme), [Everforest](https://github.com/sainnhe/everforest), [Gruvbox](https://github.com/morhetz/gruvbox), [Kanagawa](https://github.com/rebelot/kanagawa.nvim), [Monokai](https://monokai.pro) by Wimer Hazenberg, [Nord](https://github.com/nordtheme/nord), [One Dark Pro](https://github.com/Binaryify/OneDark-Pro), [Rosé Pine](https://github.com/rose-pine/rose-pine-theme), [Solarized](https://github.com/altercation/solarized) and [Tokyo Night](https://github.com/tokyo-night/tokyo-night-vscode-theme). Not made by those projects.

This extension was developed with the help of AI.

YouTube and YouTube Music are trademarks of Google LLC. License: [MIT](LICENSE).
