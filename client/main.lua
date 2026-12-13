local settings
local hudVisible = true
local seatbelt = false
local maskReplaced = false

local function copy(t)
    if type(t) ~= 'table' then return t end
    local r = {}
    for k, v in pairs(t) do r[k] = copy(v) end
    return r
end

-- Saved settings on top of server defaults; unknown keys or wrong types are dropped
-- (except inside `positions`, whose keys come from the layout editor).
local function merge(base, saved, free)
    local out = copy(base)
    if type(saved) ~= 'table' then return out end
    for k, v in pairs(saved) do
        if type(out[k]) == 'table' and type(v) == 'table' then out[k] = merge(out[k], v, free or k == 'positions')
        elseif out[k] == nil and free and type(k) == 'string' then out[k] = copy(v)
        elseif out[k] ~= nil and type(out[k]) == type(v) then out[k] = v end
    end
    return out
end

local function loadSettings()
    local ok, saved = pcall(json.decode, GetResourceKvpString('settings') or '{}')
    settings = merge(Config.Defaults, ok and saved or {})
end

-- Keep NUI's rectangle in true screen-space percentages while converting
-- horizontal offsets for GTA's height-normalized minimap coordinates.
local function mapRect()
    local safe = math.abs(GetSafeZoneSize() - 1.0) * 0.5
    local aspect = GetAspectRatio(false)
    local xFactor = (16.0 / 9.0) / math.max(0.1, aspect)
    -- Return the unmodified base rectangle. NUI applies saved layout exactly once.
    local left = safe - 0.0045 * xFactor
    local bottom = 1.0 - safe + (0.002 - Config.MapLift)
    local width = 0.150 * xFactor
    local height = 0.188888
    return { left = left, top = bottom - height, width = width, bottom = bottom }
end

local function setMapComponents()
    local lift = Config.MapLift
    local layout = settings.mapLayout or {}
    local aspect = GetAspectRatio(false)
    local xFactor = (16.0 / 9.0) / math.max(0.1, aspect)
    -- Layout offsets are viewport percentages; convert X to GTA's native coordinate space.
    local dx = (tonumber(layout.x) or 0.0) / xFactor
    local dy = tonumber(layout.y) or 0.0
    local sx = math.max(0.65, math.min(1.6, tonumber(layout.width) or 1.0))
    local sy = math.max(0.65, math.min(1.6, tonumber(layout.height) or 1.0))
    SetMinimapComponentPosition('minimap', 'L', 'B', -0.0045 + dx, 0.002 - lift + dy, 0.150 * sx, 0.188888 * sy)
    SetMinimapComponentPosition('minimap_mask', 'L', 'B', 0.020 + dx, 0.032 - lift + dy, 0.111 * sx, 0.159 * sy)
    SetMinimapComponentPosition('minimap_blur', 'L', 'B', -0.03 + dx, 0.022 - lift + dy, 0.266 * sx, 0.237 * sy)
end

local function applyMap()
    setMapComponents()

    local round = settings.mapShape == 'round'
    if round then
        -- shortcut: round mask uses the square map's size, so it can look slightly oval; tune if you ship a custom ytd
        RequestStreamedTextureDict('circlemap', false)
        local timeout = GetGameTimer() + 2000
        while not HasStreamedTextureDictLoaded('circlemap') and GetGameTimer() < timeout do Wait(50) end
        if HasStreamedTextureDictLoaded('circlemap') then
            AddReplaceTexture('platform:/textures/graphics', 'radarmasksm', 'circlemap', 'radarmasksm')
            AddReplaceTexture('platform:/textures/graphics', 'radarmask1g', 'circlemap', 'radarmasksm')
            maskReplaced = true
        else
            round = false
            print('^3[xtreme-hud] stream/circlemap.ytd not found, minimap stays square^0')
        end
    end
    if not round and maskReplaced then
        RemoveReplaceTexture('platform:/textures/graphics', 'radarmasksm')
        RemoveReplaceTexture('platform:/textures/graphics', 'radarmask1g')
        maskReplaced = false
    end

    -- the bigmap flip makes GTA re-read the component positions; one frame is not always enough
    SetMinimapClipType(round and 1 or 0)
    SetRadarBigmapEnabled(true, false)
    Wait(50)
    SetRadarBigmapEnabled(false, false)
    -- Reapply after the bigmap transition because GTA can restore default component positions.
    setMapComponents()
    SendNUIMessage({ action = 'map', map = mapRect() })
end

local last -- last data sent to the UI; nil forces a send

local function sendInit()
    last = nil
    SendNUIMessage({
        action = 'init',
        settings = settings,
        defaults = Config.Defaults,
        server = {
            name = Config.Server.name, subtitle = Config.Server.subtitle, logo = Config.Server.logo,
            currency = Config.Currency, clock = Config.Clock,
        },
    })
    CreateThread(applyMap)
end

loadSettings()

RegisterNUICallback('ready', function(_, cb)
    sendInit()
    cb('ok')
end)

RegisterNUICallback('save', function(data, cb)
    if type(data) == 'table' then
        local shapeChanged = data.mapShape ~= settings.mapShape
        settings = merge(Config.Defaults, data)
        SetResourceKvp('settings', json.encode(settings))
        if shapeChanged then CreateThread(applyMap) end
    end
    cb('ok')
end)

RegisterNUICallback('mapLayout', function(data, cb)
    if type(data) == 'table' then
        settings.mapLayout = {
            x = math.max(-0.20, math.min(0.20, tonumber(data.x) or 0.0)),
            y = math.max(-0.20, math.min(0.20, tonumber(data.y) or 0.0)),
            width = math.max(0.65, math.min(1.6, tonumber(data.width) or 1.0)),
            height = math.max(0.65, math.min(1.6, tonumber(data.height) or 1.0)),
        }
        SetResourceKvp('settings', json.encode(settings))
        CreateThread(applyMap)
    end
    cb('ok')
end)

RegisterNUICallback('close', function(_, cb)
    SetNuiFocus(false, false)
    cb('ok')
end)

RegisterCommand(Config.Command, function()
    SetNuiFocus(true, true)
    SendNUIMessage({ action = 'menu' })
end, false)

RegisterCommand(Config.ToggleCommand, function()
    hudVisible = not hudVisible
end, false)

-- qb-smallresources / ps-hud seatbelt event, plus exports for any other seatbelt script
RegisterNetEvent('seatbelt:client:ToggleSeatbelt', function() seatbelt = not seatbelt end)
exports('SetSeatbelt', function(state) seatbelt = state == true end)
exports('ToggleHud', function(state) hudVisible = state ~= false end)

local DIRS = { 'N', 'NW', 'W', 'SW', 'S', 'SE', 'E', 'NE' }
local function direction(heading)
    return DIRS[math.floor((heading + 22.5) / 45.0) % 8 + 1]
end

local function isOn(v) return v == true or v == 1 end

-- Bikes, cycles, boats, helicopters and planes have no seatbelt
local NO_BELT = { [8] = true, [13] = true, [14] = true, [15] = true, [16] = true }

-- True if any field differs (one level of nested tables: veh, weapon). Skips NUI messages when nothing moved.
local function differs(a, b)
    if type(a) ~= 'table' or type(b) ~= 'table' then return a ~= b end
    for k, v in pairs(a) do
        local w = b[k]
        if type(v) == 'table' and type(w) == 'table' then
            for k2, v2 in pairs(v) do if w[k2] ~= v2 then return true end end
        elseif v ~= w then return true end
    end
    for k in pairs(b) do if a[k] == nil then return true end end
    return false
end

local round = function(n) return math.floor(n + 0.5) end
local minimap = RequestScaleformMovie('minimap')

-- Street/zone lookups are the most expensive natives here, so they only rerun after moving 2 m, at most once a second
local street, zone, locAt, locPos = '', '', 0, nil
local function location(c)
    local now = GetGameTimer()
    if not locPos or (now - locAt >= 1000 and #(c - locPos) > 2.0) then
        street = GetStreetNameFromHashKey(GetStreetNameAtCoord(c.x, c.y, c.z))
        zone = GetLabelText(GetNameOfZone(c.x, c.y, c.z))
        locAt, locPos = now, c
    end
    return street, zone
end

CreateThread(function()
    local wasLoaded = false
    while true do
        -- (re)apply the minimap once a character is in the world; spawn/multichar scripts reset it
        if PlayerLoaded and not wasLoaded then CreateThread(applyMap) end
        wasLoaded = PlayerLoaded
        local ped, pid = PlayerPedId(), PlayerId()
        local veh = GetVehiclePedIsIn(ped, false)
        local inVeh = veh ~= 0
        local c = GetEntityCoords(ped)
        local prox = LocalPlayer.state.proximity
        local voiceDist = prox and prox.distance or 0
        local maxHp = math.max(1, GetEntityMaxHealth(ped) - 100)
        local visible = hudVisible and PlayerLoaded and not IsPauseMenuActive()
        local streetName, zoneName = location(c)

        local data = {
            visible = visible,
            health = round(math.max(0, (GetEntityHealth(ped) - 100) / maxHp * 100)),
            armor = GetPedArmour(ped),
            hunger = PData.hunger, thirst = PData.thirst, stress = PData.stress,
            stamina = round(100 - GetPlayerSprintStaminaRemaining(pid)),
            voiceDist = voiceDist,
            voiceRange = round(math.min(100, voiceDist / Config.MaxVoiceRange * 100)),
            talking = NetworkIsPlayerTalking(pid),
            id = GetPlayerServerId(pid),
            time = ('%02d:%02d'):format(GetClockHours(), GetClockMinutes()),
            job = PData.job, cash = PData.cash, bank = PData.bank,
            street = streetName,
            zone = zoneName,
            dir = direction(GetEntityHeading(ped)),
            heading = round((360.0 - GetGameplayCamRot(2).z) % 360.0), -- compass follows the camera, 0 = north, clockwise
            veh = false,
            weapon = false,
        }

        if inVeh then
            local _, lightsOn, highbeams = GetVehicleLightsState(veh)
            data.veh = { -- speed and gear come from the fast loop below
                fuel = round(Entity(veh).state.fuel or GetVehicleFuelLevel(veh)),
                hasBelt = not NO_BELT[GetVehicleClass(veh)],
                belt = seatbelt or LocalPlayer.state.seatbelt == true,
                engine = GetVehicleEngineHealth(veh) < Config.EngineWarning,
                lights = isOn(lightsOn) or isOn(highbeams),
            }
        else
            seatbelt = false
            local weapon = GetSelectedPedWeapon(ped)
            if IsPedArmed(ped, 4) then
                local _, clip = GetAmmoInClip(ped, weapon)
                data.weapon = { clip = clip, ammo = math.max(0, GetAmmoInPedWeapon(ped, weapon) - clip) }
            end
        end

        DisplayRadar(visible and (inVeh or settings.mapOnFoot))
        -- hide the health/armour bars under the minimap (the setting sticks, so this tick rate is enough)
        BeginScaleformMovieMethod(minimap, 'SETUP_HEALTH_ARMOUR')
        ScaleformMovieMethodAddParamInt(3)
        EndScaleformMovieMethod()
        if differs(data, last) then
            SendNUIMessage({ action = 'update', data = data })
            last = data
        end
        Wait(250)
    end
end)

-- While driving, only speed and gear refresh faster, in a tiny message
CreateThread(function()
    local lastSpeed, lastGear
    while true do
        local veh = GetVehiclePedIsIn(PlayerPedId(), false)
        if veh ~= 0 then
            local speed = math.floor(GetEntitySpeed(veh) * 10 + 0.5) / 10 -- m/s, converted in the UI
            local gear = GetVehicleCurrentGear(veh)
            if speed ~= lastSpeed or gear ~= lastGear then
                SendNUIMessage({ action = 'speed', speed = speed, gear = gear })
                lastSpeed, lastGear = speed, gear
            end
            Wait(100)
        else
            lastSpeed, lastGear = nil, nil
            Wait(500)
        end
    end
end)

-- Hide the GTA HUD parts we replace (these natives only last one frame)
CreateThread(function()
    local hide = Config.HideComponents
    while true do
        for i = 1, #hide do HideHudComponentThisFrame(hide[i]) end
        Wait(0)
    end
end)

-- Keep the native minimap position authoritative. Other HUD/map resources and
-- GTA radar transitions can reset component positions after our initial apply.
-- Three native calls every 500ms are inexpensive and avoid per-frame work.
CreateThread(function()
    while true do
        Wait(500)
        if PlayerLoaded then setMapComponents() end
    end
end)

-- Re-anchor the UI when resolution, aspect ratio or safezone changes
CreateThread(function()
    local lastKey
    while true do
        Wait(2000)
        local x, y = GetActiveScreenResolution()
        local key = ('%d:%d:%.3f'):format(x, y, GetSafeZoneSize())
        if lastKey and key ~= lastKey then SendNUIMessage({ action = 'map', map = mapRect() }) end
        lastKey = key
    end
end)
