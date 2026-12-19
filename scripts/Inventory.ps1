# Requires PowerShell 7 and ripgrep. Read-only scan. Keep local roots out of source.
#Requires -Version 7
$ErrorActionPreference = 'Stop'
$private = Join-Path $PSScriptRoot '../.local'
$roots = @(Get-Content -LiteralPath (Join-Path $private 'roots.txt') | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Container) })
if (!$roots.Count) { throw 'No review roots' }
$portable = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Solside/ReVIvedMP'
if ((Test-Path -LiteralPath $portable -PathType Container) -and $portable -notin $roots) {
    $roots += $portable
}
$out = Join-Path $private (Get-Date -Format 'yyyyMMdd-HHmmss')
New-Item -ItemType Directory -Path $out | Out-Null
$pattern = '(?i)gta[ -]?(vi|6)|vicewire|larp\b|g6mp|foxhound|victory|scarlett|revived(mp|-server|-launcher|-loadscreen)|vimp|vi-mp|sawgrass|sixng|vodka|veyra|sandbar|penthouse'
function Get-SafeFlags([string]$Arguments) {
    # Names only. Include values only for known display settings.
    ([regex]::Matches($Arguments, '(?i)(?:^|\s)(-{1,2}(?:headless|nologo|noprofile|file|game|streamline|phone|armed|fullscreen|lowmemory|frames|fps|dlss|profile|windowstyle|B)\b(?:\s+(?:\d{1,3}|quality|performance|balanced|off)\b)?)') | ForEach-Object {$_.Groups[1].Value}) -join ' '
}
$links = New-Object -ComObject WScript.Shell
$shortcuts = Get-ChildItem ([Environment]::GetFolderPath('Desktop')) -Filter '*.lnk' | Where-Object Name -Match $pattern | ForEach-Object {
    $link = $links.CreateShortcut($_.FullName)
    [ordered]@{Name=$_.BaseName; Target=$link.TargetPath; Directory=$link.WorkingDirectory; Flags=Get-SafeFlags $link.Arguments}
}
$os = Get-CimInstance Win32_OperatingSystem
$machine = [ordered]@{
    Observed=(Get-Date -AsUTC -Format o); Selected=$null; Roots=$roots
    OS=$os.Caption; Build=$os.BuildNumber; MemoryBytes=(Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory
    CPU=Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores,NumberOfLogicalProcessors
    GPU=Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion,CurrentHorizontalResolution,CurrentVerticalResolution
    Nvidia=if(Get-Command nvidia-smi -ErrorAction SilentlyContinue){nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader}
    Disks=Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID,Size,FreeSpace
    WSL=(wsl.exe --list --verbose) -replace "\x00",''
    Shortcuts=@($shortcuts)
    Processes=@(Get-CimInstance Win32_Process | Where-Object { $_.Name -match $pattern -or ($_.Name -match '^(pythonw?|pwsh|powershell|conhost)\.exe$' -and $_.ProcessId -ne $PID -and $_.CommandLine -match $pattern) } | Select-Object Name,ProcessId,ExecutablePath,CreationDate)
    Tasks=@(Get-ScheduledTask | Where-Object { $_.TaskName -match $pattern -or ($_.Actions.Execute -join ' ') -match $pattern -or ($_.Actions.Arguments -join ' ') -match $pattern } | Select-Object TaskName,State)
    Startup=@(Get-CimInstance Win32_StartupCommand | Where-Object {$_.Name -match $pattern -or $_.Command -match $pattern} | Select-Object Name,Location)
    UdpLegacy=@(Get-NetUDPEndpoint -LocalPort 47860 -ErrorAction SilentlyContinue | Select-Object LocalPort,OwningProcess)
}
$machine | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath "$out/machine.json"
Write-Output "Saved hardware and launch profiles to $out"
# rg does not follow reparse points by default. Never inspect config bodies or save contents.
$files = @(rg --files --no-ignore --hidden --no-messages --glob-case-insensitive -g '*.exe' -g '*.asi' -g '*.ini' -g '*.toml' -g '*.dll' -g '*.cfg' -g 'Play.ps1' -g 'process.json' -g 'graphics.json' -g '**/mods/**' -g '!**/.git/**' -g '!**/node_modules/**' -g '!**/deps/**' -g '!**/.keys/**' -g '!**/keys/**' @roots | Sort-Object -Unique)
$machineWarnings = @()
$reparse = foreach ($root in $roots) {
    Get-ChildItem -LiteralPath $root -Force -Recurse -Attributes ReparsePoint -ErrorAction SilentlyContinue -ErrorVariable +machineWarnings |
        Select-Object FullName,LinkType,Target
}
$reparse | Export-Csv -LiteralPath "$out/links.csv" -NoTypeInformation
$machineWarnings | ForEach-Object {$_.Exception.Message} | Sort-Object -Unique | Set-Content "$out/skipped.txt"
$paths = foreach($root in $roots) {
    Get-ChildItem -LiteralPath $root -Directory -Force -Recurse -ErrorAction SilentlyContinue |
        Where-Object Name -Match '^(saves?|mods?|profile[s]?|configs?|scripts|\.git)$' | Select-Object -ExpandProperty FullName
}
$paths | Set-Content "$out/directories.txt"
$paths | Where-Object {$_ -like '*\.git'} | ForEach-Object {
    $checkout=Split-Path $_
    $head=git -C $checkout rev-parse --verify HEAD 2>$null
    if($LASTEXITCODE -eq 0){[pscustomobject]@{Checkout=$checkout; Head=$head}}
} | Export-Csv -LiteralPath "$out/source.csv" -NoTypeInformation
Write-Output "Checking binaries from $($files.Count) file entries"
$inventory = foreach($file in $files) {
    $name = Split-Path $file -Leaf
    $role = switch -Regex ($name) {
        '^game_scarlett_master\.exe$' {'game';break}
        '^revived-(launcher|server|loadscreen)\.exe$' {'multiplayer';break}
        '^(victory|vodka|scarlettport-runtime|larp|sixng|sandbar|g6mp-relay|vimp|sawgrass|veyra|foxhound|vodka-launcher|sixng-gui)\.exe$' {'candidate';break}
        default {continue}
    }
    if(!$role){continue}
    try {
        $item=Get-Item -LiteralPath $file
        if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){continue}
        $hash=(Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
        $id=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($file.ToLowerInvariant()))).Substring(0,10)
        [pscustomobject]@{
            ID="SS-$id"; Role=$role; 'Absolute path'=$file; 'Game build'=$item.VersionInfo.FileVersion ?? 'unknown'
            'Executable SHA256'=$hash; 'Compatibility layer and version'="$name $($item.VersionInfo.ProductVersion)"
            'Multiplayer version'='unverified'; Mods='files.csv'; 'Save and config paths'='directories.txt, files.csv'
            'Last test'='none'; Result='unselected'; Notes='See machine.json, source.csv and links.csv'
        }
    } catch { Add-Content -LiteralPath "$out/skipped.txt" -Value $_.Exception.Message }
}
$inventory | Export-Csv -LiteralPath "$out/INSTALLATIONS.csv" -NoTypeInformation
$files | Where-Object {$_ -match '(\\mods?\\|\.asi$|\\(ViceHook|dinput8|version|ScriptHook\w*)\.dll$|\.(ini|cfg|toml)$|\\(Play\.ps1|process\.json|graphics\.json)$)' -and $_ -notmatch '(\\\.git\\|\\\.keys\\|\\keys\\|\\saves?\\|\.env|wallet|private|credential|keypair|secret|token|password)'} | ForEach-Object {
    $file=$_
    $hash=if($file -match '\.(asi|dll|exe)$'){(Get-FileHash -LiteralPath $file -ErrorAction SilentlyContinue).Hash}
    [pscustomobject]@{Path=$file; BinarySHA256=$hash}
} | Export-Csv -LiteralPath "$out/files.csv" -NoTypeInformation
"Executables: $($inventory.Count), distinct hashes: $(($inventory.'Executable SHA256' | Sort-Object -Unique).Count), links: $($reparse.Count)"
if(!$inventory.Count){throw 'No candidate executables found'}
