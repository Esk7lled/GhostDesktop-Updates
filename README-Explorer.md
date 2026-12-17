# Ghost Desktop Explorer

The Windows x64 installer creates a separate app profile and a persistent Downloads folder under %USERPROFILE%\\GhostDesktop. The signed v7.2.0 update channel remains separate. This edition uses manual updates.

To build, download GhostDesktop-7.2.0.zip and GhostDesktop-setup.exe from the v7.2.0 release into a clean checkout. Run python assemble.py with Git and Node on PATH. The script verifies both SHA-256 hashes and extracts the runtime without running the old installer. Compile setup.iss using Inno Setup 6 on Windows. The resulting installer is out/GhostDesktop-setup.exe.
