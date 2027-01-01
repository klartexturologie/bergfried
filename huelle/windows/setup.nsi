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
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "German"
!define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\Bergfried"
Section
  SetOutPath "$INSTDIR"
  File /r "win\*.*"
  WriteUninstaller "$INSTDIR\Entfernen.exe"
  CreateShortcut "$DESKTOP\Bergfried.lnk" "$INSTDIR\Bergfried.exe"
  CreateShortcut "$SMPROGRAMS\Bergfried.lnk" "$INSTDIR\Bergfried.exe"
  WriteRegStr HKCU "${U}" "DisplayName" "Bergfried"
  WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\Bergfried.exe"
  WriteRegStr HKCU "${U}" "Publisher" "Marco Neß"
  WriteRegStr HKCU "${U}" "DisplayVersion" "1.0.0"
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
