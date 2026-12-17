[Setup]
AppId=GhostDesktopExplorer
AppName=Ghost Desktop Explorer
AppVersion=7.2.0
DefaultDirName={localappdata}\Programs\GhostDesktop-Explorer
DefaultGroupName=Ghost Desktop Explorer
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
WizardStyle=modern
DisableWelcomePage=no
DisableDirPage=no
OutputDir=out
OutputBaseFilename=GhostDesktop-setup
Compression=zip
UninstallDisplayIcon={app}\GhostDesktop.exe
[Tasks]
Name: desktopicon; Description: "Create a desktop shortcut"
[Dirs]
Name: "{%USERPROFILE}\GhostDesktop\Downloads"; Flags: uninsneveruninstall
[Files]
Source: "runtime\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion
[Icons]
Name: "{group}\Ghost Desktop Explorer"; Filename: "{app}\GhostDesktop.exe"
Name: "{userdesktop}\Ghost Desktop Explorer"; Filename: "{app}\GhostDesktop.exe"; Tasks: desktopicon
[Run]
Filename: "{app}\GhostDesktop.exe"; Description: "Launch Ghost Desktop Explorer"; Flags: nowait postinstall skipifsilent
