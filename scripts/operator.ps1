param([Parameter(Mandatory)][ValidateSet('protect','check','scan','migrate','status','qa-init','qa-security','qa-browser','qa-verify','qa-serve','enroll','snapshot','restore','bootstrap','bootstrap-check')][string]$Action)
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type -AssemblyName System.Security
$vault = Join-Path (Resolve-Path '..').Path '.missing-era-private'
function Save-LocalSecret([string]$Name,[string]$Value) {
 if(!$Value){throw 'Missing input'}
 $path=Join-Path $vault $Name
 $cipher=[Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($Value),$null,'CurrentUser')
 $file=[IO.File]::Open($path,'CreateNew','Write','None')
 try{$file.Write($cipher,0,$cipher.Length)}finally{$file.Dispose()}
}
function Read-LocalSecret([string]$Name){
 $cipher=[IO.File]::ReadAllBytes((Join-Path $vault $Name))
 return [Text.Encoding]::UTF8.GetString([Security.Cryptography.ProtectedData]::Unprotect($cipher,$null,'CurrentUser'))
}
function Get-LocalValue([string]$Key){
 $line=Get-Content -LiteralPath .env | Where-Object {$_.StartsWith($Key+'=')}
 if(@($line).Count -ne 1){throw 'Missing or duplicate setting'}
 return $line.Substring($Key.Length+1).Trim().Trim('"').Trim("'")
}
if($Action -eq 'protect'){
 if(!(Test-Path $vault)){
 [void][IO.Directory]::CreateDirectory($vault)
 $acl=Get-Acl -LiteralPath $vault
 $acl.SetAccessRuleProtection($true,$false)
 $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.WindowsIdentity]::GetCurrent().User,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
 Set-Acl -LiteralPath $vault -AclObject $acl
 }
 if(!(Test-Path (Join-Path $vault 'migration.bin'))){Save-LocalSecret migration.bin (Get-LocalValue DIRECT_URL)}
 if(!(Test-Path (Join-Path $vault 'factor.bin'))){Save-LocalSecret factor.bin (Get-LocalValue MFA_KEY)}
 if(!(Test-Path (Join-Path $vault 'restore.bin'))){
 $bytes=New-Object byte[] 32
 [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
 Save-LocalSecret restore.bin ([Convert]::ToBase64String($bytes))
 }
}
if($Action -in 'protect','check'){
 if((Read-LocalSecret factor.bin) -cne (Get-LocalValue MFA_KEY)){throw 'MFA backup mismatch'}
 if($Action -eq 'protect' -and (Read-LocalSecret migration.bin) -cne (Get-LocalValue DIRECT_URL)){throw 'Migration backup mismatch'}
 if($Action -eq 'check' -and ([Uri](Read-LocalSecret migration.bin)).UserInfo.Split(':')[0] -eq ([Uri](Get-LocalValue DIRECT_URL)).UserInfo.Split(':')[0]){throw 'Role separation missing'}
 Write-Output 'Protected credential check passed'
 exit 0
}
try{
 if($Action -in 'snapshot','restore'){
 $env:RECOVERY_KEY=Read-LocalSecret restore.bin
 $env:SNAPSHOT_DIR=$vault
 node scripts/recovery.cjs $Action
 }elseif($Action -eq 'scan'){
 $env:DIRECT_URL=Read-LocalSecret migration.bin
 node tests/helpers/secret-check.mjs
 }else{
 $env:DIRECT_URL=Read-LocalSecret migration.bin
 $env:DATABASE_URL=$env:DIRECT_URL
 switch($Action){
 'migrate' {npm.cmd run db:migrate}
 'status' {node node_modules/prisma/build/index.js migrate status}
 'bootstrap-check' {node --import tsx prisma/bootstrap.ts --check; exit $LASTEXITCODE}
 'bootstrap' {
 $env:ADMIN_BOOTSTRAP_USERNAME='mahmoud.founder@missingera.com'
 node --import tsx prisma/bootstrap.ts --check
 if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
 Write-Host 'Avoid password, 123456, qwerty and missingera anywhere in the passphrase.'
 $first=Read-Host 'Mahmoud password (14-128 characters, at least 7 distinct)' -AsSecureString
 $second=Read-Host 'Repeat password' -AsSecureString
 try{
 $env:ADMIN_BOOTSTRAP_PASSWORD=[System.Net.NetworkCredential]::new('', $first).Password
 if(!$env:ADMIN_BOOTSTRAP_PASSWORD -or $env:ADMIN_BOOTSTRAP_PASSWORD -cne [System.Net.NetworkCredential]::new('', $second).Password){Write-Host 'Passwords do not match. Please try again.'; exit 1}
 node --import tsx prisma/bootstrap.ts
 exit $LASTEXITCODE
 }finally{$env:ADMIN_BOOTSTRAP_PASSWORD=$null;$first.Dispose();$second.Dispose()}
 }
 'enroll' {node --import tsx prisma/enroll.ts}
 'qa-security' {node tests/helpers/sandbox.mjs security}
 'qa-init' {node tests/helpers/sandbox.mjs init}
 'qa-browser' {node tests/helpers/sandbox.mjs browser}
 'qa-verify' {node tests/helpers/sandbox.mjs verify}
 'qa-serve' {node tests/helpers/sandbox.mjs serve}
 }
 }
 if($LASTEXITCODE -ne 0){throw 'Operator command failed'}
}finally{
 $env:DATABASE_URL=$null
 $env:DIRECT_URL=$null
 $env:RECOVERY_KEY=$null
}
