-- Mainland postal HUD for Oulsen's postal coordinate dataset.
-- The JSON contains mainland coordinates only; Cayo Perico intentionally has no postal label.
local RESOURCE_NAME = GetCurrentResourceName()
local POSTAL_FILE = "oulsen_satmap_postals.json"
local UPDATE_INTERVAL = 750
local MAX_POSTAL_DISTANCE = 500.0

local postals = {}
local nearestPostal = nil

CreateThread(function()
    local raw = LoadResourceFile(RESOURCE_NAME, POSTAL_FILE)
    if not raw then
        print(("[postal_hud] ERROR: Could not load %s"):format(POSTAL_FILE))
        return
    end

    local ok, decoded = pcall(json.decode, raw)
    if not ok or type(decoded) ~= "table" then
        print(("[postal_hud] ERROR: %s is not valid JSON"):format(POSTAL_FILE))
        return
    end

    for _, entry in ipairs(decoded) do
        if type(entry) == "table"
            and type(entry.code) == "string"
            and type(entry.x) == "number"
            and type(entry.y) == "number" then
            postals[#postals + 1] = {
                code = entry.code,
                x = entry.x,
                y = entry.y
            }
        end
    end

    print(("[postal_hud] Loaded %d mainland postal locations"):format(#postals))

    -- Recalculate the nearest postal on a timer, not every rendered frame.
    CreateThread(function()
        while true do
            local ped = PlayerPedId()
            if ped ~= 0 and DoesEntityExist(ped) then
                local coords = GetEntityCoords(ped)
                local bestDistanceSquared = MAX_POSTAL_DISTANCE * MAX_POSTAL_DISTANCE
                local bestPostal = nil

                for i = 1, #postals do
                    local postal = postals[i]
                    local dx = coords.x - postal.x
                    local dy = coords.y - postal.y
                    local distanceSquared = (dx * dx) + (dy * dy)

                    if distanceSquared < bestDistanceSquared then
                        bestDistanceSquared = distanceSquared
                        bestPostal = postal
                    end
                end

                nearestPostal = bestPostal
            else
                nearestPostal = nil
            end

            Wait(UPDATE_INTERVAL)
        end
    end)

    -- Drawing is frame-based; the nearest-postal search above is not.
    while true do
        if nearestPostal and not IsPauseMenuActive() then
            SetTextFont(4)
            SetTextProportional(true)
            SetTextScale(0.0, 0.32)
            SetTextColour(255, 255, 255, 235)
            SetTextOutline()
            SetTextDropShadow()
            BeginTextCommandDisplayText("STRING")
            AddTextComponentSubstringPlayerName(("~b~POSTAL~s~  %s"):format(nearestPostal.code))
            EndTextCommandDisplayText(0.158, 0.875)
            Wait(0)
        else
            Wait(250)
        end
    end
end)
