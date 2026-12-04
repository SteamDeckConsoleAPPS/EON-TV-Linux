# EON TV for Linux

Compatibility prototype for running the original EON television interface on Linux, Steam Deck, Steam Machine and other Linux handheld gaming consoles.

![Original EON provider selection on Linux](docs/screenshots/provider-selection.png)

## Current checkpoint

The original LG package delegates to EON's remotely delivered TV frontend. Its current v3 interface now opens on Linux and shows the original service-provider selection screen. Login, catalogue access and video playback remain unverified. This is an early research prototype, not a stable release.

The first white screen was traced to the original application's platform startup: a missing `getSystemInfo` service causes the app to clear its own document. A small asynchronous adapter now returns Linux metadata for that request and browser network availability. It identifies the host as Linux, advertises no UHD capability, and leaves unknown, privileged and DRM services unavailable.

The host includes remote-style controller input, a logical 1920 × 1080 viewport, resizing, F11 fullscreen, and a separate persistent profile. The renderer keeps sandboxing, context isolation, web security and disabled Node integration.

## Local development

```sh
npm test
npm run configure -- /absolute/path/to/privately-retained/readable-app-assets
npm run check
TV_ELECTRON_PATH=/absolute/path/to/verified/electron npm start
```

The private `build/runtime-entry.json` pins the acquired package assets. The host reads the original bootstrap parameters locally and opens only the provider's HTTPS TV service. Those parameters and original packages are not part of this source tree. Runtime and FFmpeg checksums are pinned in `scripts/runtime.json`.

The current launcher depends on an existing administrator-owned Chrome sandbox helper. Portable packaging, account activation and playback verification are next steps.

## Verification

- Original provider selection rendered, with 421 DOM elements after the platform fix.
- No private device keys or account sessions were copied. Only the selected package's HTML/JS resources were returned by the normal application-resource reader.
- Four automated checks pass: asset integrity/path bounds, viewport sizing, asynchronous Linux metadata, and explicit failure/cancellation of unsupported DRM methods.
- Catalogue and playback: not verified. Green host tests do not establish service compatibility.

See [research checkpoint](docs/RESEARCH.md) for artifact identities and analysis limits.

## Credits

EON and its TV frontend remain the property of United Group and the respective service providers. The Linux host uses Electron for Content Security and existing MIT-licensed SteamDeckConsoleAPPS controller/runtime components. This independent prototype is not an official EON application.
