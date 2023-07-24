echo call npm installquasar
rem call npx npm-check-updates -u
rem call npm install --force
Call quasar build -m pwa
xcopy /E /Y \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\* \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\savequasar\*
del  /Q /F /S   \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar\*
Xcopy /s /Y C:\stefans\vscode\stefsquasar\stefsvue3\dist\pwa\*  \\DESKTOP-15VPMLH\stefans\Web\stefhorst.de\quasar
pause
