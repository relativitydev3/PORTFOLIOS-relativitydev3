param([string]$Godot = 'godot')
$ErrorActionPreference = 'Stop'
$test = Join-Path ([IO.Path]::GetTempPath()) ('jr-test-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $test | Out-Null
Write-Host "Proyecto de prueba $test"
'[application]
config/name="JR Test"
[rendering]
renderer/rendering_method="gl_compatibility"' | Set-Content -Path "$test/project.godot" -Encoding ascii
Copy-Item "$PSScriptRoot/check.gd" $test
Copy-Item "$PSScriptRoot/../../public/models/johan.glb" $test
& $Godot --headless --path $test --import
if ($LASTEXITCODE -ne 0) { throw 'Error de importación' }
& $Godot --headless --path $test --script res://check.gd
if ($LASTEXITCODE -ne 0) { throw 'Error de validación' }
