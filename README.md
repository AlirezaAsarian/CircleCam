# CircleCam

A lightweight, transparent, always-on-top webcam overlay for Windows 10 and Windows 11.

CircleCam is designed for screen recording, streaming, and presentations. It displays a selected webcam in a movable overlay window.

## Features

- Transparent window around the camera view.
- Always-on-top window.
- Select and refresh available video devices.
- Pause the camera preview.
- Move and resize the overlay; hold Ctrl while resizing to maintain a perfect circular shape, or resize normally to create an elliptical shape.
- Remember the selected camera and window bounds.
- Portable mode stores its data beside the portable executable.

## Downloads

Download the Windows installer or portable executable from the **Releases** page:

- `CircleCam-1.0.0-x64.exe` — Windows installer.
- `CircleCam-1.0.0-Portable.exe` — portable version.
- `CircleCam-Cleanup-Portable.bat` — optional helper to remove the portable `data` folder.

The application bundles Electron. End users do not need to install Node.js.

## Requirements

- Windows 10 or Windows 11, 64-bit.
- A working webcam or compatible virtual camera device.
- If using DroidCam or OBS Virtual Camera, install and configure its Windows client/driver separately.

## Install and run

### Installer

1. Download `CircleCam-1.0.0-x64.exe` from Releases.
2. Run the installer and choose an installation folder.
3. Launch CircleCam from the Start menu or desktop shortcut.

### Portable

1. Download `CircleCam-1.0.0-Portable.exe`.
2. Place it in a folder where you have write permission.
3. Run it. CircleCam creates a `data` folder beside the portable executable.
4. Keep the executable and its `data` folder together when moving the portable copy.

To remove portable settings and cache, close CircleCam and run `CircleCam-Cleanup-Portable.bat` from the same folder. Review the folder path shown by the script before confirming; it permanently deletes that `data` folder.

## Build from source (developers)

Requirements: Windows 10/11, Node.js 22 LTS, and npm.

```powershell
npm ci
npm start
npm run dist
```

Build outputs are written to `release/`. The `dist` command builds both the NSIS installer and portable executable. The portable cleanup helper is copied into `release/` after a successful build.

Useful commands:

```powershell
npm run dist:installer
npm run dist:portable
```

## Privacy

CircleCam accesses the video device selected by the user through the local Windows camera stack. The current application code does not upload camera video or audio to a CircleCam server. Camera access may be subject to Windows privacy permissions and to the privacy behavior of any third-party camera driver or virtual-camera software installed by the user.

CircleCam does not require a CircleCam account.

## Security

Please read [SECURITY.md](SECURITY.md) for reporting security issues. Do not publish an unpatched vulnerability in a public issue.

## License

CircleCam is released under the MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Alireza Asarian.
