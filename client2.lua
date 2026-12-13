-- Off-MapText label atlas, adapted for Fjord.
-- Copyright (C) OffSey. Licensed under GPL-3.0; see licenses/OFF-MAPTEXT-GPL-3.0.txt.
-- Fjord modification: all labels are sent to the DUI in one batch so the canvas is
-- drawn once at startup instead of once for each of the 947 postal entries.

local resourceName = GetCurrentResourceName()
local config = PostalMapTextConfig

local texts = {}
local textSequence = 0

local atlas = {
    dui = nil,
    handle = nil,
    ready = false,
    bounds = nil,
    dirty = false
}

local ATLAS_TXD = 'fjord_postal_atlas_txd'
local ATLAS_TXN = 'fjord_postal_atlas_txn'
local ATLAS_TAG = 'fjord_postal_atlas'

local function computeBounds()
    local minX, minY = math.huge, math.huge
    local maxX, maxY = -math.huge, -math.huge
    local maxSize = 0
    local any = false

    for _, data in pairs(texts) do
        minX = math.min(minX, data.x)
        minY = math.min(minY, data.y)
        maxX = math.max(maxX, data.x)
        maxY = math.max(maxY, data.y)
        maxSize = math.max(maxSize, data.size or config.DefaultSize)
        any = true
    end

    if not any then return nil end

    local k = maxSize * config.TextPadFactor
    local span = math.max(maxX - minX, maxY - minY)
    local textPad = 0.0
    if config.AtlasSize - 2 * k > 0 then
        textPad = (k * span) / (config.AtlasSize - 2 * k)
    end

    local pad = math.max(config.Pad, textPad)
    return {
        minX = minX - pad,
        minY = minY - pad,
        maxX = maxX + pad,
        maxY = maxY + pad
    }
end

local function projectPoint(data, bounds)
    local worldWidth = bounds.maxX - bounds.minX
    local worldHeight = bounds.maxY - bounds.minY
    local px = (data.x - bounds.minX) / worldWidth * config.AtlasSize
    local py

    if config.FlipY == false then
        py = (data.y - bounds.minY) / worldHeight * config.AtlasSize
    else
        py = (bounds.maxY - data.y) / worldHeight * config.AtlasSize
    end

    return px, py
end

local function makeLabel(id, data, bounds)
    local px, py = projectPoint(data, bounds)
    local outline = config.DefaultOutline
    if data.outline ~= nil then outline = data.outline end

    return {
        id = tostring(id),
        text = data.text or '',
        x = px,
        y = py,
        font = data.font or config.DefaultFont,
        size = data.size or config.DefaultSize,
        bold = data.bold == true,
        color = data.color or config.DefaultColor,
        alpha = data.alpha ~= nil and data.alpha or config.DefaultAlpha,
        align = data.align or config.DefaultAlign,
        rot = data.rotation or 0,
        outline = outline,
        outlineColor = data.outlineColor or config.DefaultOutlineColor,
        outlineAlpha = data.outlineAlpha ~= nil and data.outlineAlpha or config.DefaultOutlineAlpha,
        outlineWidth = data.outlineWidth or config.DefaultOutlineWidth
    }
end

local function ensureAtlas()
    if atlas.dui then return atlas.ready end

    local size = config.AtlasSize
    local url = ('nui://%s/html/map_text.html?w=%d&h=%d'):format(resourceName, size, size)
    atlas.dui = CreateDui(url, size, size)
    if not atlas.dui then
        print('[postal_map_text] ERROR: Could not create the map-text DUI.')
        return false
    end

    atlas.handle = GetDuiHandle(atlas.dui)
    local tries = 0
    while not IsDuiAvailable(atlas.dui) and tries < 200 do
        Wait(10)
        tries = tries + 1
    end

    if not IsDuiAvailable(atlas.dui) then
        DestroyDui(atlas.dui)
        atlas.dui = nil
        atlas.handle = nil
        print('[postal_map_text] ERROR: Map-text DUI did not become available.')
        return false
    end

    Wait(250)
    if not PostalMapTextOverlay.bindDui(atlas.handle, ATLAS_TXD, ATLAS_TXN) then
        DestroyDui(atlas.dui)
        atlas.dui = nil
        atlas.handle = nil
        print('[postal_map_text] ERROR: Could not bind the postal atlas texture.')
        return false
    end

    atlas.ready = true
    return true
end

local function rebuildAtlas()
    if not ensureAtlas() then return end

    local bounds = computeBounds()
    if not bounds then
        SendDuiMessage(atlas.dui, json.encode({ action = 'replaceAll', labels = {} }))
        PostalMapTextOverlay.removeByTag(ATLAS_TAG)
        atlas.bounds = nil
        return
    end

    atlas.bounds = bounds
    local batch = {}

    for id, data in pairs(texts) do
        batch[#batch + 1] = makeLabel(id, data, bounds)
    end

    -- One message and one canvas redraw for the entire postal dataset.
    SendDuiMessage(atlas.dui, json.encode({
        action = 'replaceAll',
        labels = batch
    }))

    local worldWidth = bounds.maxX - bounds.minX
    local worldHeight = bounds.maxY - bounds.minY
    local centerX = (bounds.minX + bounds.maxX) / 2.0
    local centerY = (bounds.minY + bounds.maxY) / 2.0

    if not PostalMapTextOverlay.addSprite(
        ATLAS_TXD, ATLAS_TXN,
        centerX, centerY, worldWidth, worldHeight,
        100, true, 0.0, ATLAS_TAG
    ) then
        print('[postal_map_text] ERROR: Could not place the postal atlas on the map.')
    end
end

local function markDirty()
    if atlas.dirty then return end
    atlas.dirty = true

    CreateThread(function()
        local waited = 0
        while not PostalMapTextOverlay.isReady() do
            Wait(250)
            waited = waited + 250
            if waited >= 120000 then
                atlas.dirty = false
                print('[postal_map_text] ERROR: Map overlay did not initialize; postal labels were not drawn.')
                return
            end
        end

        Wait(0)
        atlas.dirty = false
        rebuildAtlas()
    end)
end

local function validLabel(data)
    return type(data) == 'table'
        and type(data.text) == 'string'
        and type(data.x) == 'number'
        and type(data.y) == 'number'
end

local function addText(data)
    if not validLabel(data) then return nil end

    textSequence = textSequence + 1
    texts[textSequence] = data
    markDirty()
    return textSequence
end

local function removeText(id)
    if not texts[id] then return false end
    texts[id] = nil
    markDirty()
    return true
end

local function clearTexts()
    texts = {}
    markDirty()
end

local function updateText(id, data)
    if not texts[id] or not validLabel(data) then return false end
    texts[id] = data
    markDirty()
    return true
end

PostalMapText = {
    addText = addText,
    removeText = removeText,
    updateText = updateText,
    clearTexts = clearTexts
}

exports('addText', addText)
exports('removeText', removeText)
exports('updateText', updateText)
exports('clearTexts', clearTexts)

AddEventHandler('onResourceStop', function(stoppedResource)
    if stoppedResource ~= resourceName then return end

    if PostalMapTextOverlay and PostalMapTextOverlay.shutdown then
        PostalMapTextOverlay.shutdown()
    end

    if atlas.dui then
        DestroyDui(atlas.dui)
        atlas.dui = nil
        atlas.handle = nil
    end
end)
