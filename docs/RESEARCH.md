# EON TV research checkpoint — 4 December 2026

## Artifact identity

- LG package app ID: `eon`.
- Original IPK: 1,220,106 bytes; SHA-256 `7b7b9348e9c0e35ca65e50491fc638eb8078f09538769a8f25d299d4735b1cac`.
- Store/download metadata reported **1.83.0**, while the acquired package manifest is **1.73.966**. The mismatch is not treated as an installed update or a frontend version.
- Safe extraction: 24 regular files, 1,260,599 bytes; links/traversal rejected; no native ELF payload found.

## Original entry flow

The first protected-resource REA pass parsed zero JS files: parent `ev_22eddacb917d134e830c46fef82212eddb6a9923b4e44bb63ad584dfbffce344`.

The paired-TV application-resource reader returned the two selected application bootstrap files, totalling 494 plaintext bytes. No keys, account sessions or raw device logs were exported. The owned process terminated and its temporary workspace was removed.

Readable-bootstrap REA parent: `ev_c1966896b20099e36d5d90e928caec2908315f60c29c6872ee972609f37d7b40`. The bootstrap delegates to `lg.global.united.cloud`. Its shipped parameters remain in private local assets. The Linux host uses the verified HTTPS endpoint. The current service selects `/v3/index.html` for modern Chromium; its remote TV interface may change independently from the small package.

Selected current remote webOS library REA parent: `ev_caab221619c415deef95bb245828c222ad8bc53baa1ee4a281b458201c79f5f9`. That pass selected one 23,984-byte JS resource and left other remote source relationships unexamined. Native decompilation is not applicable to these JS/bootstrap files.

## White-screen diagnosis and fix

Runtime observations established that HTTPS navigation and the v3 scripts loaded, but the platform startup reported a missing `PalmServiceBridge`. Focused static string-table inspection found that the original `getSystemInfo` failure callback deliberately clears `document.body.innerHTML`.

The Linux adapter implements asynchronous callbacks for the two observed startup requests: system metadata and browser network availability. It reports `Linux compatibility host`, Linux kernel metadata, SDK `0.0.0` and UHD `false`. Device-ID, launch, privileged and DRM service methods remain explicitly unsupported. It does not import an LG identity or account profile.

After the fix, the original provider-selection screen rendered with 421 DOM elements. Screenshot: `screenshots/provider-selection.png`. Login, catalogue and playback are not yet established. The legacy EON provider list does not prove the availability of the separately announced new Nova TV app; that catalogue question is tracked separately.

## Verification and next action

Four host checks pass: pinned-asset tampering/path bounds, 1920 × 1080 logical scaling, asynchronous Linux metadata, and failure/cancellation of unsupported DRM methods. Select the intended provider and complete normal service sign-in in the original UI. Do not infer DRM compatibility from a rendered login screen or green unit tests.
