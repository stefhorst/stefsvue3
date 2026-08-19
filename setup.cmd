echo call npm installquasar
rem Run `npx npm-check-updates` manually and review updates before changing package.json.
call npm install
call npm install -g npm@
rem call npm install --legacy-peer-deps
Call quasar build -m pwa
xcopy /E /Y \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\* \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\savequasar2026\*
del  /Q /F /S   \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\*
Xcopy /s /Y C:\stefans\vscode\stefsquasar\stefsvue3\dist\pwa\*  \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar
pause
