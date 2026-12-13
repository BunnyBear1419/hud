-- Player data the HUD shows. Kept up to date by the framework bridge below or by exports.
PData = { cash = 0, bank = 0, job = 'Unemployed', hunger = 100, thirst = 100, stress = 0 }
-- false while on loading / character select, so the HUD stays hidden there
PlayerLoaded = true

local fw = Config.Framework
if fw == 'auto' then
    if GetResourceState('qbx_core') == 'started' then fw = 'qbox'
    elseif GetResourceState('qb-core') == 'started' then fw = 'qb'
    elseif GetResourceState('es_extended') == 'started' then fw = 'esx'
    else fw = 'standalone' end
end

-- ps-hud / qb events, so needs and stress scripts that targeted ps-hud keep working
RegisterNetEvent('hud:client:UpdateNeeds', function(hunger, thirst)
    PData.hunger, PData.thirst = hunger or PData.hunger, thirst or PData.thirst
end)
RegisterNetEvent('hud:client:UpdateStress', function(stress)
    PData.stress = stress or PData.stress
end)

if fw == 'qb' or fw == 'qbox' then
    local function getData()
        if fw == 'qbox' then return exports.qbx_core:GetPlayerData() end
        return exports['qb-core']:GetCoreObject().Functions.GetPlayerData()
    end

    local function fromQB(pd)
        if type(pd) ~= 'table' then return end
        if pd.money then PData.cash, PData.bank = pd.money.cash or 0, pd.money.bank or 0 end
        if pd.job then
            local grade = type(pd.job.grade) == 'table' and pd.job.grade.name or nil
            PData.job = grade and ('%s - %s'):format(pd.job.label, grade) or pd.job.label
        end
        local m = pd.metadata
        if m then
            PData.hunger = m.hunger or PData.hunger
            PData.thirst = m.thirst or PData.thirst
            PData.stress = m.stress or PData.stress
        end
    end

    PlayerLoaded = LocalPlayer.state.isLoggedIn == true
    fromQB(getData())
    RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function() PlayerLoaded = true; fromQB(getData()) end)
    RegisterNetEvent('QBCore:Client:OnPlayerUnload', function() PlayerLoaded = false end)
    RegisterNetEvent('QBCore:Player:SetPlayerData', fromQB)
    RegisterNetEvent('QBCore:Client:OnJobUpdate', function(job) fromQB({ job = job }) end)

elseif fw == 'esx' then
    local ESX = exports['es_extended']:getSharedObject()

    local function setAccount(acc)
        if acc.name == 'money' then PData.cash = acc.money
        elseif acc.name == 'bank' then PData.bank = acc.money end
    end
    local function setJob(job)
        PData.job = job.grade_label and job.grade_label ~= '' and ('%s - %s'):format(job.label, job.grade_label) or job.label
    end
    local function fromESX(pd)
        if type(pd) ~= 'table' then return end
        for _, acc in ipairs(pd.accounts or {}) do setAccount(acc) end
        if pd.job then setJob(pd.job) end
    end

    PlayerLoaded = ESX.IsPlayerLoaded()
    if PlayerLoaded then fromESX(ESX.GetPlayerData()) end
    RegisterNetEvent('esx:playerLoaded', function(pd) PlayerLoaded = true; fromESX(pd) end)
    RegisterNetEvent('esx:onPlayerLogout', function() PlayerLoaded = false end)
    RegisterNetEvent('esx:setAccountMoney', setAccount)
    RegisterNetEvent('esx:setJob', setJob)
    AddEventHandler('esx_status:onTick', function(list)
        for _, s in ipairs(list) do
            if s.name == 'hunger' then PData.hunger = s.percent
            elseif s.name == 'thirst' then PData.thirst = s.percent
            elseif s.name == 'stress' then PData.stress = s.percent end
        end
    end)
end

-- Standalone servers or custom scripts: exports['xtreme-hud']:SetStatus('cash', 500)
exports('SetStatus', function(key, value)
    if PData[key] ~= nil then PData[key] = value end
end)
