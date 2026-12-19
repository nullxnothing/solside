#Requires -Version 7.4
# Install a portable, unbound copy. No game discovery, execution or server registration.
param(
    [string]$Archive = "$PSScriptRoot/../.local/releases/ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip",
    [switch]$VerifyOnly
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if (!$IsWindows) { throw 'Windows only' }

# GitHub release v0.1.173-l4.1.22. The archive and its inner manifest are read under one lock.
$pin = '9c5ccb9551722b0bc7afa2ec522544cae678ecb943f01dea9eaad1fae6f30760'
$prefix = 'ReVIved-0.1.173/'
$files = @(
    'ReVIved-Launcher.exe', 'WebView2Loader.dll', 'revived-loadscreen.exe',
    'mods/revived-0.1.173-lan.dll', 'presets/locations.tsv', 'server/revived-server.exe'
)
$local = [Environment]::GetFolderPath('LocalApplicationData')
if (!$local -or $local -notmatch '^[A-Za-z]:\\') { throw 'Local application storage is required' }
$root = Join-Path $local 'Solside/ReVIvedMP/0.1.173-L4.1.22'

function Assert-PlainPath([string]$Path) {
    $parents = [Collections.Generic.Stack[string]]::new()
    for ($p = [IO.Path]::GetFullPath($Path); $p; $p = [IO.Path]::GetDirectoryName($p)) {
        $parents.Push($p)
    }
    foreach ($p in $parents) {
        if ([IO.Path]::Exists($p) -and ([IO.File]::GetAttributes($p) -band [IO.FileAttributes]::ReparsePoint)) {
            throw "Linked path refused: $p"
        }
    }
}
function Get-Digest([byte[]]$Bytes) {
    [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($Bytes))
}

$archivePath = [IO.Path]::GetFullPath($Archive, $PWD.ProviderPath)
if ($archivePath -notmatch '^[A-Za-z]:\\' -or [IO.DriveInfo]::new($archivePath).DriveType -ne 'Fixed') {
    throw 'Package must be on a local fixed disk'
}
Assert-PlainPath $archivePath
$zip = $null
$inputFile = [IO.File]::OpenRead($archivePath)
try {
    if ($inputFile.Length -ne 12839100 -or [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($inputFile)) -ne $pin) {
        throw 'Release SHA-256 mismatch'
    }
    $inputFile.Position = 0
    $zip = [IO.Compression.ZipArchive]::new($inputFile, 'Read', $true)
    $hashes = @{}
    $contents = @{}
    foreach ($entry in $zip.Entries) {
        if ($entry.FullName -ceq ($prefix + 'SHA256SUMS.txt')) { continue }
        if (!$entry.FullName.StartsWith($prefix, [StringComparison]::Ordinal)) { throw 'Unexpected ZIP root' }
        $name = $entry.FullName.Substring($prefix.Length)
        $stream = $entry.Open()
        $buffer = [IO.MemoryStream]::new()
        try {
            $stream.CopyTo($buffer)
            $bytes = $buffer.ToArray()
            $hashes.Add($name, (Get-Digest $bytes))
            if ($files -ccontains $name) { $contents.Add($name, $bytes) }
        } finally { $stream.Dispose(); $buffer.Dispose() }
    }
    $reader = [IO.StreamReader]::new($zip.GetEntry($prefix + 'SHA256SUMS.txt').Open())
    try {
        while ($null -ne ($line = $reader.ReadLine())) {
            if ($line -notmatch '^([a-f0-9]{64})  (.+)$' -or $hashes[$Matches[2]] -ne $Matches[1]) {
                throw 'Package file digest mismatch'
            }
            $hashes.Remove($Matches[2])
        }
    } finally { $reader.Dispose() }
    if ($hashes.Count -or $contents.Count -ne $files.Count) { throw 'Incomplete package' }
} finally {
    if ($zip) { $zip.Dispose() }
    $inputFile.Dispose()
}

foreach ($name in 'revived-server.toml', 'graphics.json') {
    $file = "$PSScriptRoot/../configs/$name"
    Assert-PlainPath $file
    $key = if ($name -eq 'graphics.json') { $name } else { "server/$name" }
    $contents[$key] = [Text.Encoding]::UTF8.GetBytes([IO.File]::ReadAllText($file).ReplaceLineEndings("`n"))
}
# Refuse to install or certify a changed listen address, listing mode or seat limit.
if ((Get-Digest $contents['server/revived-server.toml']) -ne '1a60a603c52a7ea88f45a341f598d7960ea17d4e7d71a73b17d2dee9167cf7ca') {
    throw 'Unreviewed server configuration'
}
$dirs = @('server', 'mods', 'presets', 'profile', 'saves')
Assert-PlainPath $root
if (!$VerifyOnly -and ![IO.Path]::Exists($root)) {
    # Build beside the destination. Directory.Move never replaces an existing version.
    $stage = Join-Path (Split-Path $root) ('.install-' + [Guid]::NewGuid().ToString('N'))
    $created = [Collections.Generic.List[string]]::new()
    try {
        foreach ($dir in $dirs) { [void][IO.Directory]::CreateDirectory((Join-Path $stage $dir)) }
        foreach ($item in $contents.GetEnumerator()) {
            $dest = Join-Path $stage $item.Key
            $out = [IO.File]::Open($dest, 'CreateNew', 'Write', 'None')
            $created.Add($dest)
            try { $out.Write($item.Value, 0, $item.Value.Length) } finally { $out.Dispose() }
            if ($dest -match '\.(exe|dll)$') {
                Set-Content -LiteralPath $dest -Stream Zone.Identifier -Value "[ZoneTransfer]`r`nZoneId=3"
            }
        }
        [IO.Directory]::Move($stage, $root)
    } catch {
        # Only our new files and empty directories. Leave any unexpected contents intact.
        foreach ($dest in $created) { Assert-PlainPath $dest; [IO.File]::Delete($dest) }
        foreach ($dir in $dirs + @('.')) {
            $dest = [IO.Path]::GetFullPath((Join-Path $stage $dir))
            Assert-PlainPath $dest
            if ([IO.Directory]::Exists($dest)) { [IO.Directory]::Delete($dest, $false) }
        }
        throw
    }
}

# A changed or used directory must be reviewed separately. Never repair it in place.
Assert-PlainPath $root
foreach ($path in @($root) + @($dirs | ForEach-Object { Join-Path $root $_ })) {
    Assert-PlainPath $path
    if (![IO.Directory]::Exists($path)) { throw 'Missing installation directory' }
    foreach ($item in Get-ChildItem -LiteralPath $path -Force) {
        $name = [IO.Path]::GetRelativePath($root, $item.FullName).Replace('\', '/')
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Linked entry: $name" }
        if ($item.PSIsContainer) {
            if ($dirs -cnotcontains $name) { throw "Unexpected folder: $name" }
        } elseif (!$contents.ContainsKey($name)) { throw "Unexpected file: $name" }
    }
}
foreach ($item in $contents.GetEnumerator()) {
    $path = Join-Path $root $item.Key
    if ((Get-Item -LiteralPath $path -Force).LinkType -or (Get-FileHash -LiteralPath $path).Hash -ne (Get-Digest $item.Value)) {
        throw "Installed file mismatch: $($item.Key)"
    }
}
"Verified portable ReVIved-MP at $root. No game selected. No processes started."
