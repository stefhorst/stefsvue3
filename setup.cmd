echo call npm installquasar

rem call npm update
rem call quasar update
rem call npm install
Call quasar build -m pwa
xcopy /E /Y \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar\* \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\savequasar\*
del  /Q /F /S   \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar\*
Xcopy /s /Y C:\stefans\vscode\stefsquasar\stefsvue3\dist\pwa\*  \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\quasar
pause
