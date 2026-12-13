Config = {}

-- 'auto' detects qbx_core, qb-core or es_extended. Or force: 'qbox' | 'qb' | 'esx' | 'standalone'
Config.Framework = 'auto'

Config.Command = 'hud'             -- opens the settings menu
Config.ToggleCommand = 'togglehud' -- hides / shows the whole HUD

Config.Server = {
    name = 'XTREME SCRIPTS',
    subtitle = 'xtremescripts.com',
    logo = 'logo.png', -- file in web/ or an https:// link; nil = lettering only (the name above in the HUD font)
}

Config.Currency = '$'
Config.Clock = 'game'          -- 'game' (in-game time) or 'real' (player's local time)
Config.MaxVoiceRange = 15.0    -- metres, used to fill the voice-range meter (pma-voice)
Config.EngineWarning = 400.0   -- engine health below this lights the engine icon
Config.MapLift = 0.07        -- how far the minimap is moved up to make room for the status row

-- GTA HUD parts hidden every frame (3/4 cash, 6 vehicle name, 7 area, 8 vehicle class, 9 street, 13 cash change)
Config.HideComponents = { 3, 4, 6, 7, 8, 9, 13 }

-- Server-wide defaults. Every player can change these in /hud; their choice is saved on their PC.
Config.Defaults = {
    statusStyle = 'ring',   -- ring | percent | fill | bars | square | pill | minimal
    theme = 'dark',         -- dark | light
    accent = '#E8261C',     -- XTREME brand red
    mapShape = 'square',    -- square | round (round needs stream/circlemap.ytd, see README)
    speedoStyle = 'arc',    -- arc | digital
    navStyle = 'box',       -- box | fade   (street bar above the minimap)
    logoMode = 'image',     -- image | text  (players can also paste their own logo link in /hud)
    logoUrl = '',           -- empty = Config.Server.logo
    units = 'mph',          -- mph | kmh
    scale = 1.0,
    showValues = true,      -- numbers under the status icons
    hideFullStatus = false, -- hide stats that are full (or empty for armor/stress)
    mapOnFoot = true,
    show = {
        serverInfo = true, voice = true, id = true, time = true, job = true, cash = true, bank = true,
        street = true, compass = true,
        health = true, armor = true, hunger = true, thirst = true, stress = true, stamina = true, voiceRange = true,
        speedo = true, fuel = true, seatbelt = true, indicators = true, weapon = true,
    },
    positions = {}, -- filled by the in-game layout editor
    mapLayout = { x = 0.0, y = 0.0, width = 1.0, height = 1.0 }, -- minimap editor
}
