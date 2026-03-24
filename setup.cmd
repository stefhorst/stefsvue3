echo call npm installquasar
call npx npm-check-updates -u
call npm install -g npm@
call npm install
echo --legacy-peer-deps
Call quasar build -m pwa
xcopy /E /Y \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\* \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\savequasar2024\*
del  /Q /F /S   \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\*
Xcopy /s /Y C:\stefans\vscode\stefsquasar\stefsvue3\dist\pwa\*  \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar
pause
