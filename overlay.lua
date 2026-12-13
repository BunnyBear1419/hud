-- Off-MapText overlay engine, adapted for Fjord.
-- Copyright (C) OffSey. Licensed under GPL-3.0; see licenses/OFF-MAPTEXT-GPL-3.0.txt.
-- Fjord modifications: delayed initialization, timeout handling, and resource-stop cleanup.

PostalMapTextOverlay = {}

local state = {
    handle = 0,
    indices = {},
    tags = {},
    runtimeTxd = {}
}

local initializing = false

local function loadTxd(name)
    if not HasStreamedTextureDictLoaded(name) then
        RequestStreamedTextureDict(name, false)
        local waited = 0
        while not HasStreamedTextureDictLoaded(name) and waited < 10000 do
            Wait(50)
            waited = waited + 50
        end
    end
    return HasStreamedTextureDictLoaded(name)
end

local function initOverlay()
    if state.handle ~= 0 or initializing then
        return
    end

    initializing = true
    CreateThread(function()
        local waited = 0
        while (not NetworkIsGameInProgress() or not IsMinimapRendering()) and waited < 120000 do
            Wait(250)
            waited = waited + 250
        end

        if not NetworkIsGameInProgress() or not IsMinimapRendering() then
            print('[postal_map_text] Minimap was not ready; overlay initialization will retry when requested.')
            initializing = false
            return
        end

        -- Avoid racing FiveM's map-store initialization during connection/reconnect.
        Wait(3000)

        local handle = AddMinimapOverlay('MINIMAP_LOADER.gfx')
        if not handle or handle == 0 then
            print('[postal_map_text] ERROR: AddMinimapOverlay could not load MINIMAP_LOADER.gfx')
            initializing = false
            return
        end

        local loaded = false
        for _ = 1, 200 do
            if HasMinimapOverlayLoaded(handle) then
                loaded = true
                break
            end
            Wait(50)
        end

        if not loaded then
            RemoveMinimapOverlay(handle)
            print('[postal_map_text] ERROR: MINIMAP_LOADER.gfx did not finish loading.')
            initializing = false
            return
        end

        SetMinimapOverlayDisplay(handle, 0.0, 0.0, 100.0, 100.0, 100.0)
        state.handle = handle
        initializing = false
        print('[postal_map_text] Map text overlay is ready.')
    end)
end

local function removeIndex(overlayIndex)
    if state.handle == 0 then return end

    CallMinimapScaleformFunction(state.handle, 'REM_OVERLAY')
    ScaleformMovieMethodAddParamInt(overlayIndex)
    EndScaleformMovieMethod()

    for i = 1, #state.indices do
        if state.indices[i] == overlayIndex then
            table.remove(state.indices, i)
            break
        end
    end

    for i = 1, #state.indices do
        if state.indices[i] > overlayIndex then
            state.indices[i] = state.indices[i] - 1
        end
    end

    for tag, index in pairs(state.tags) do
        if index == overlayIndex then
            state.tags[tag] = nil
        elseif index > overlayIndex then
            state.tags[tag] = index - 1
        end
    end
end

function PostalMapTextOverlay.isReady()
    initOverlay()
    return state.handle ~= 0
end

function PostalMapTextOverlay.removeByTag(tag)
    if state.handle == 0 or not tag then return end
    local index = state.tags[tostring(tag)]
    if index ~= nil then removeIndex(index) end
end

function PostalMapTextOverlay.clear()
    if state.handle == 0 then return end
    for i = #state.indices, 1, -1 do
        CallMinimapScaleformFunction(state.handle, 'REM_OVERLAY')
        ScaleformMovieMethodAddParamInt(state.indices[i])
        EndScaleformMovieMethod()
    end
    state.indices = {}
    state.tags = {}
end

function PostalMapTextOverlay.bindDui(duiHandle, txd, txn)
    if not duiHandle then return false end

    local runtimeTxd = state.runtimeTxd[txd]
    if not runtimeTxd then
        runtimeTxd = CreateRuntimeTxd(txd)
        state.runtimeTxd[txd] = runtimeTxd
    end

    CreateRuntimeTextureFromDuiHandle(runtimeTxd, txn, duiHandle)
    if not loadTxd(txd) then return false end

    for _ = 1, 80 do
        local width, height = table.unpack(GetTextureResolution(txd, txn))
        if width and height and width >= 32 and height >= 32 then
            return true
        end
        Wait(200)
    end

    return false
end

function PostalMapTextOverlay.addSprite(txd, txn, posX, posY, width, height, alpha, centered, rotation, tag)
    if not PostalMapTextOverlay.isReady() then return false end

    local textureWidth, textureHeight = table.unpack(GetTextureResolution(txd, txn))
    if not textureWidth or textureWidth == 0 or not textureHeight or textureHeight == 0 then
        return false
    end

    local scaleX = width / textureWidth * 100.0
    local scaleY = height / textureHeight * 100.0
    alpha = math.floor(math.abs(alpha or 100))
    centered = centered ~= false
    rotation = (rotation or 0.0) * 1.0

    if tag ~= nil then
        local oldIndex = state.tags[tostring(tag)]
        if oldIndex ~= nil then removeIndex(oldIndex) end
    end

    CallMinimapScaleformFunction(state.handle, 'ADD_SCALED_OVERLAY')
    ScaleformMovieMethodAddParamTextureNameString(txd)
    ScaleformMovieMethodAddParamTextureNameString(txn)
    ScaleformMovieMethodAddParamFloat(posX)
    ScaleformMovieMethodAddParamFloat(posY)
    ScaleformMovieMethodAddParamFloat(rotation)
    ScaleformMovieMethodAddParamFloat(scaleX)
    ScaleformMovieMethodAddParamFloat(scaleY)
    ScaleformMovieMethodAddParamInt(alpha)
    ScaleformMovieMethodAddParamBool(centered)
    EndScaleformMovieMethod()

    local newIndex = #state.indices
    table.insert(state.indices, newIndex)
    if tag ~= nil then state.tags[tostring(tag)] = newIndex end
    return true
end

function PostalMapTextOverlay.shutdown()
    PostalMapTextOverlay.clear()
    if state.handle ~= 0 then
        RemoveMinimapOverlay(state.handle)
        state.handle = 0
    end
end

CreateThread(function()
    initOverlay()
end)
