@echo off
setlocal
cd /d "%~dp0"
if not exist config.json copy config.example.json config.json
npm.cmd install --omit=dev
powershell -NoProfile -ExecutionPolicy Bypass -Command "$action = New-ScheduledTaskAction -Execute 'node' -Argument '\"%CD%\src\server.js\"'; $trigger = New-ScheduledTaskTrigger -AtLogOn; $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel LeastPrivilege; Register-ScheduledTask -TaskName 'Cheiro Print Client' -Action $action -Trigger $trigger -Principal $principal -Force"
echo Cliente instalado. Para iniciar agora: npm.cmd start
pause
