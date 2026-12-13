fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'xtreme-hud'
description 'Free, fully customizable HUD for ESX / QBCore / QBox / standalone'
version '1.0.0'

ui_page 'web/index.html'

files {
    'web/**',
}

client_scripts {
    'config.lua',
    'client/framework.lua',
    'client/main.lua',
}
