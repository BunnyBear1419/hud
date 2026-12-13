-- Keep the configured radar zoom. This native must be applied each frame
-- while the fixed zoom is desired; avoid redundant ped-state checks.
CreateThread(function()
    while true do
        SetRadarZoom(1100)
        Wait(0)
    end
end)
