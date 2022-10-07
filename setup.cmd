echo call npm installvue 
call npm install
Call npm run build
xcopy /E /Y \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\vue\* \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\savevue\*
del  /Q /F /S   \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\vue\*
Xcopy /s /Y C:\stefans\vscode\vue\stefvue\deploy\*  \\DESKTOP-USLQMND\stefans\Web\stefhorst.de\vue
pause