Unicode true
!include MUI2.nsh
Name "Bergfried"
OutFile "Bergfried-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Bergfried"
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!define MUI_ICON icon.ico
!define MUI_UNICON icon.ico
!define MUI_FINISHPAGE_RUN "$INSTDIR\Bergfried.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Bergfried jetzt starten"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Verknüpfung auf dem Desktop anlegen"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION Verknuepfung
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "German"
!define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\Bergfried"
Function Verknuepfung
  SetOutPath "$INSTDIR"
  CreateShortcut "$DESKTOP\Bergfried.lnk" "$INSTDIR\Bergfried.exe"
FunctionEnd
Section
  ; Läuft das Spiel noch, normal schließen, damit es sich ersetzen lässt
  nsExec::Exec 'taskkill /IM Bergfried.exe'
  Pop $0
  ${If} $0 == 0
    Sleep 2500
  ${EndIf}
  SetOutPath "$INSTDIR"
  File /r "win\*.*"
  WriteUninstaller "$INSTDIR\Entfernen.exe"
  CreateShortcut "$SMPROGRAMS\Bergfried.lnk" "$INSTDIR\Bergfried.exe"
  WriteRegStr HKCU "${U}" "DisplayName" "Bergfried"
  WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\Bergfried.exe"
  WriteRegStr HKCU "${U}" "Publisher" "Marco Neß"
  WriteRegStr HKCU "${U}" "DisplayVersion" "1.1.0"
  WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Entfernen.exe"'
  WriteRegDWORD HKCU "${U}" "NoModify" 1
  WriteRegDWORD HKCU "${U}" "NoRepair" 1
SectionEnd
; Spielstände liegen in %APPDATA%\Bergfried und bleiben beim Entfernen erhalten
Section "Uninstall"
  Delete "$DESKTOP\Bergfried.lnk"
  Delete "$SMPROGRAMS\Bergfried.lnk"
  RMDir /r "$INSTDIR\locales"
  RMDir /r "$INSTDIR\resources"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${U}"
SectionEnd
