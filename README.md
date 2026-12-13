<p align="center"><img src="docs/banner.png" alt="XTREME HUD" width="100%"></p>

<p align="center">
  <b>Free HUD for FiveM, full source included</b><br>
  QBox · QBCore · ESX · Standalone<br><br>
  <a href="https://github.com/XTREME-SCRIPTS/xtreme-hud/releases/latest">⬇ Download</a> ·
  <a href="https://discord.gg/xtremescripts">💬 Discord</a> ·
  <a href="https://xtremescripts.com">🛒 More scripts</a>
</p>

Every player restyles it in-game with `/hud`: 7 status styles, 2 speedometers, live colours and a drag-and-drop layout, saved on their own PC. **0.03 ms idle · ~0.08 ms driving.**

> ⚠️ **Important**
> - Download the zip from [Releases](https://github.com/XTREME-SCRIPTS/xtreme-hud/releases/latest) and don't rename the folder: exports use `xtreme-hud`.
> - Full source included, no obfuscation. Free to use and edit; reselling is not allowed (see LICENSE).
> - Replacing ps-hud? Its events still work, so no other changes are needed.

## Features
- 7 status styles: ring circles, percent circles, fill circles, bars grid, rounded squares, single pill, minimal
- Dark or light theme, 8 accent colours plus a custom colour picker, size slider
- Square or round minimap
- Arc or digital speedometer, MPH / KM/H, gear, fuel, seatbelt, engine and lights warnings
- Top-right info: server logo (image or lettering), mic indicator, player ID, clock, job & grade, cash, bank
- Street bar above the minimap, as wide as the map, in two styles (Boxed / Gradient)
- Top compass that follows the camera
- Health, armor, hunger, thirst, stress, stamina, voice range (pma-voice)
- Weapon & ammo chip when on foot
- Show/hide any part by clicking a live preview of it in `/hud`, hide stats that are full, minimap on foot or only in vehicles
- Drag-and-drop layout editor; every player's settings are saved on their own PC
- Replaces the GTA cash, street and vehicle-name HUD and the health bars under the map

## Install
1. Drop the `xtreme-hud` folder into your `resources`.
2. Add `ensure xtreme-hud` to `server.cfg` (after your framework).
3. Remove or stop your old HUD (for example ps-hud or qb-hud).
   Using pma-voice? Set `setr voice_enableUi 0` in your voice config, since the HUD already shows voice range.
4. Edit `config.lua`: server name, logo, defaults.

## Commands
| Command | What it does |
|---|---|
| `/hud` | Opens the settings menu |
| `/togglehud` | Hides / shows the HUD |

## Coming from ps-hud
These events still work, so your needs, stress and seatbelt scripts don't need changes:
`hud:client:UpdateNeeds`, `hud:client:UpdateStress`, `seatbelt:client:ToggleSeatbelt`.

## Exports (client)
```lua
exports['xtreme-hud']:SetSeatbelt(true)        -- for custom seatbelt scripts
exports['xtreme-hud']:ToggleHud(false)         -- hide during cutscenes etc.
exports['xtreme-hud']:SetStatus('stress', 40)  -- standalone or custom data: cash, bank, job, hunger, thirst, stress
```
`LocalPlayer.state.seatbelt = true` also works.

## Round minimap
A round map needs a circle mask texture. Put a `circlemap.ytd` (with a `radarmasksm` texture) in a `stream/` folder inside this resource. Without it, the map stays square and the status icons still use the round-map layout.

## Logo
The default is `web/logo.png`. Replace that file, or set `Config.Server.logo` to another file in `web/` or an `https://` link.
Set it to `nil` (or pick **Text only** in `/hud`) to show `Config.Server.name` as lettering instead.
Players can paste their own logo link in `/hud`; a link that doesn't load falls back to the lettering.

## Showcase
| 7 status styles | Your colours |
|---|---|
| <img src="docs/1-status-styles.gif" width="100%"> | <img src="docs/6-colours.gif" width="100%"> |
| **Drag & drop layout** | **Arc or digital speedo** |
| <img src="docs/8-layout-editor.gif" width="100%"> | <img src="docs/9-speedometer.gif" width="100%"> |

## Support
[Discord](https://discord.gg/xtremescripts) · [More scripts](https://xtremescripts.com)

## License
Free to use and modify on any server. Reselling or charging for it is not allowed. See [LICENSE](LICENSE).
