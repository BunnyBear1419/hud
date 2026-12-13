-- Loads the existing Mainland postal dataset into the map-text atlas.
-- The existing postal_hud.lua remains enabled for the nearest-postal HUD display.

local resourceName = GetCurrentResourceName()
local postalFile = 'oulsen_satmap_postals.json'

CreateThread(function()
    local raw = LoadResourceFile(resourceName, postalFile)
    if not raw then
        print(('[postal_map_text] ERROR: Could not load %s'):format(postalFile))
        return
    end

    local ok, decoded = pcall(json.decode, raw)
    if not ok or type(decoded) ~= 'table' then
        print(('[postal_map_text] ERROR: %s is not valid JSON'):format(postalFile))
        return
    end

    local added = 0
    for _, entry in ipairs(decoded) do
        if type(entry) == 'table'
            and type(entry.code) == 'string'
            and type(entry.x) == 'number'
            and type(entry.y) == 'number' then
            PostalMapText.addText({
                text = entry.code,
                x = entry.x,
                y = entry.y,
                font = 'Arial',
                size = 16,
                bold = true,
                color = { 255, 255, 255 },
                alpha = 240,
                align = 'center',
                outline = true,
                outlineColor = { 0, 0, 0 },
                outlineAlpha = 245,
                outlineWidth = 3
            })
            added = added + 1
        end
    end

    print(('[postal_map_text] Queued %d Mainland postal labels.'):format(added))
end)
