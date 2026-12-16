!macro customUnInstall
  MessageBox MB_YESNO|MB_ICONQUESTION "Delete CircleCam settings and cached data for this Windows user? Choose No to keep them for a future reinstall." IDNO keepCircleCamData
  RMDir /r "$APPDATA\circlecam"
  RMDir /r "$APPDATA\CircleCam"
  RMDir /r "$LOCALAPPDATA\CircleCam"
  keepCircleCamData:
!macroend
