[CmdletBinding(SupportsShouldProcess)]
param()
$ErrorActionPreference = 'Stop'
$manifest = Join-Path $PSScriptRoot 'cn.edu.whut.trucli.json'
foreach ($browser in @('Google\Chrome','Microsoft\Edge')) {
    $key = "HKCU:\Software\$browser\NativeMessagingHosts\cn.edu.whut.trucli"
    if (Test-Path -LiteralPath $key) {
        if ((Get-Item -LiteralPath $key).GetValue('') -ne $manifest) { throw 'A different installation owns this registration; nothing removed' }
    }
}
foreach ($browser in @('Google\Chrome','Microsoft\Edge')) {
    $key = "HKCU:\Software\$browser\NativeMessagingHosts\cn.edu.whut.trucli"
    if ((Test-Path -LiteralPath $key) -and $PSCmdlet.ShouldProcess($key, 'Remove owned Trucli registration')) { Remove-Item -LiteralPath $key }
}
Write-Output 'Registration removed. Files and wutnet configuration are preserved.'
