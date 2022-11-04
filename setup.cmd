echo call npm installquasar
call npm install
Call quasar build -m pwa --fix  --debug
xcopy /E /Y \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar\* \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\savequasar\*
del  /Q /F /S   \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar\*
Xcopy /s /Y C:\stefans\vscode\stefsquasar\stefsvue3\dist\spa\*  \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar
pause
