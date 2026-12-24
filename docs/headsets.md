# Headsets and native builds

The released game runs in a WebXR browser. Its simulation, interaction rules, visibility, animation and instanced draw list are written in Blood. The Blood XR host collects tracking input and draws the views in WebGL 2. Both the web and native builds consume the same game package.

## Play in a browser

1. Open [Shrunk](https://nearbycoder.github.io/shrunk-vr/) in Meta Quest Browser or Chrome on an Android XR headset. Use HTTPS. Local development on the headset can use a loopback URL via ADB reverse.
2. Choose **Play now**, a mode, and **Enter VR** for first-person play or **Tabletop** for mixed reality. The buttons only appear for sessions that the browser advertises. Allow tracking in the browser and in the OS. On Android XR, switch to hands or controllers if prompted by the system.
3. Sit in a comfortable pose. Open **Pack → Re-centre**. Comfort settings include eye height, snap angle, reach, dominant hand, comfort travel and a vignette. Controllers can turn the view and teleport while the player remains seated. Standing and room-scale motion use the same coordinate transform. The game applies tracked horizontal movement to the collision body and scales the separation of the virtual eyes with the avatar.
4. **B** or a pinch with the other hand opens the pack. Point and select with the primary trigger or pinch. Left stick points to a destination, release to blink. Right stick turns. Hold grip to carry a loose object. Squeeze both grips and bring them together in Craft, or use the button. Point at clear ground for construction and use the other grip to rotate. See the in-game controls for the rest.
5. If there is no tracked pointer, hold your head still over **Enable aim**. A ring shows how long remains before selection. Look away before repeating. The strip has buttons for turning and **Blink** for teleport. The option can also be set in **Comfort** before entering XR. Head pointing uses the view direction. It needs no eye data.
6. In Tabletop, aim at a desk or floor. A detected horizontal plane or a hit test sets the position. With neither, choose a floating tray. Select to place. If permitted, an XR anchor follows the surface during the session. The pack lets you move and resize the board or display wildlife and buildings without terrain. The camera in the field pack renders the virtual scene only. No camera feed or room mesh is stored in a save or sent to the other player.

Tracking and anchors depend on the browser and on permission. Surfaces are placements for the simulation. Furniture geometry does not become a custom collision mesh. Session anchors are released on exit. The [Android XR browser guide](https://developer.android.com/develop/xr/web) describes the runtime APIs.

## Test coverage

| Test bed | Exercises | Limit |
| --- | --- | --- |
| Chromium and IWER with Quest 3 and 3S profiles | Stereo, controllers, turning, blink and smooth controls, calibration, building, scale, comfort and exit | Injected WebXR sessions |
| Chromium and IWER with a hands-only Android XR profile | Pinches, the tabletop, selecting objects, controller-free head pointing | Synthetic tracking |
| Android XR ARM64 AVD, API 34, Chrome 138 | Browser launch, immersive VR and AR, two views, WebGL submission, placement, session anchor, returning to flat mode and manually steering head pointing through a scale change | Virtual headset. This image granted hand tracking but exposed no tracked hand in Chrome. Plane detection was unavailable. |
| macOS ARM64 and Android XR ARM64 AVD | The C replay host runs a native library and compares the simulation and stereo draw streams with Wasm | No native graphics submission |
| Physical Quest 3, Quest 3S, Android XR | Hardware test plan below | No hardware result claimed |

```sh
npm run build
npm run test:browser
# Optional. Use a dedicated, clean ARM64 Android XR test AVD with Chrome.
export ANDROID_SERIAL=emulator-5554
node tests/android/chrome.mjs
# After deployment
node tests/android/chrome.mjs https://nearbycoder.github.io/shrunk-vr/
```

The emulator script uses an isolated AVD you select. It restarts Chrome, waits for manual permission prompts and serves a local build on a temporary reversed port if no URL is passed. Choose hand mode in the [emulator controls](https://developer.android.com/develop/xr/jetpack-xr-sdk/run/emulator/xr-headsets-glasses). The script tests the placement call during a live WebXR frame. Pinch selection has a separate test. Set `SHRUNK_CAPTURE=1` for optional system screenshots in `dist`. Capture on some emulator frames may be blank. The tests check the eye count, draw statistics, WebGL status, return to the flat HUD and release of overlay resources.

## Native investigation

```sh
npm run test:native
# Also compile Android, with an installed NDK and the same Wasm build
export ANDROID_NDK_HOME=/absolute/path/to/ndk
node tools/native.mjs --built --android
# Also replay on a selected debuggable arm64 Android target
export ANDROID_SERIAL=emulator-5554
node tools/native.mjs --built --device
```

The native target produces `dist/native/libshrunk.android.so`, `abi.h` and a small command-line player for a deterministic input recording. Tested with Android NDK r27c. Each Android binary is checked for at least 16 KiB LOAD segment alignment. `native/cc-android.sh` comes from [Blood XR](https://github.com/nearbycoder/blood-xr/blob/b2eef948a4778bc56faf9fbfa3a3d546e5b23486/native/cc-android.sh) under its [MIT license](../vendor/blood-xr/LICENSE). It accommodates old NDK versions when compiling LLVM rotate instructions.

The recorder drives the story through its first ending, visits every side room, rotates mirrors and changes size. It records commands and camera inputs. The C side loads the library, enters Blood on one thread, replays the inputs, compares rolling checksums for reported game state, instance data, draw calls, view matrices, environment, meshes and materials, and frees that instance. A difference fails the test. No precomputed answer is packaged with the game.

This verifies an ARM64 game core that could feed an OpenXR host on Android XR and Quest. It is a library and test harness. There is no standalone APK, store submission or physical-device performance certification. A full native port would need the material extensions and room generator, an OpenXR swapchain renderer, controller and hand input, audio, files and the UI. See [Android XR OpenXR setup](https://developer.android.com/develop/xr/openxr/get-started) and the [extension list](https://developer.android.com/develop/xr/openxr/extensions).

For an optional installed Quest release, Meta documents [WebXR PWAs](https://developers.meta.com/horizon/documentation/web/pwa-webxr/) and [PWA packaging](https://developers.meta.com/horizon/documentation/web/pwa-packaging/). The app manifest is part of the website. Production signing and Digital Asset Links would require control of the origin's root and a signing identity.

## Physical release checklist

* Check display comfort and collision at all five sizes. Verify standing resets, seated recentering, turning, tracking interruptions and resuming with permissions denied.
* Play the sprinkler, train, mirror and garage puzzles with each input type. Check that the optional spider filter also hides the album art. Exit and re-enter both XR modes twice.
* In a clear space, compare floating, hit-test and plane placement, then move and resize the world. Check anchor stability with a head turn. Test when no surfaces are reported.
* Test a cold start, a network interruption, and at least 20 minutes of traversal through dense foliage, moving water and a full settlement on each physical headset. Log browser build, quality, thermals, refresh, skipped frames and CPU/GPU time. The game requests 90 Hz where offered. At 90 Hz a frame has 11.1 ms. Emulator rates do not establish sustained headset performance.
