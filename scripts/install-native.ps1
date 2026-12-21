[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-p]{32}$')][string[]]$ExtensionId,
    [Parameter(Mandatory)][string]$WutnetScript
)
$ErrorActionPreference = 'Stop'
$script = (Resolve-Path -LiteralPath $WutnetScript).Path
if (-not [IO.Path]::IsPathRooted($script) -or [IO.Path]::GetExtension($script) -ne '.ps1' -or -not (Test-Path -LiteralPath $script -PathType Leaf)) { throw 'Configure an absolute trusted .ps1 path' }
$hostExe = Join-Path $PSScriptRoot 'trucli-native.exe'
if (-not (Test-Path -LiteralPath $hostExe -PathType Leaf)) { throw 'Extract the native host ZIP first' }
$origins = @($ExtensionId | Select-Object -Unique | ForEach-Object { "chrome-extension://$_/" })
$manifest = Join-Path $PSScriptRoot 'cn.edu.whut.trucli.json'
foreach ($browser in @('Google\Chrome','Microsoft\Edge')) {
    $key = "HKCU:\Software\$browser\NativeMessagingHosts\cn.edu.whut.trucli"
    if ((Test-Path -LiteralPath $key) -and (Get-Item -LiteralPath $key).GetValue('') -ne $manifest) { throw 'Another installation owns the registration; uninstall it explicitly first' }
}
if ($PSCmdlet.ShouldProcess('Current-user Chrome and Edge', 'Register optional Trucli native host')) {
    $utf8 = [Text.UTF8Encoding]::new($false)
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'native-config.json'), (@{schemaVersion=1; scriptPath=$script; allowedOrigins=$origins} | ConvertTo-Json), $utf8)
    [IO.File]::WriteAllText($manifest, (@{name='cn.edu.whut.trucli'; description='Trucli read-only wutnet status'; path=$hostExe; type='stdio'; allowed_origins=$origins} | ConvertTo-Json), $utf8)
    foreach ($browser in @('Google\Chrome','Microsoft\Edge')) {
        $key = "HKCU:\Software\$browser\NativeMessagingHosts\cn.edu.whut.trucli"
        New-Item -Path $key -Force | Out-Null
        Set-Item -LiteralPath $key -Value $manifest
    }
    Write-Output 'Registered. Queries run only after an explicit extension refresh. Keep this directory in place.'
}
