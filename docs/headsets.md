# Headsets and native builds

The released game runs in a WebXR browser. Its simulation, interaction rules, visibility, animation and instanced draw list are written in Blood. The Blood XR host collects tracking input and draws the views in WebGL 2. Both the web and native builds consume the same game package.

## Play in a browser

1. Open [Shrunk](https://nearbycoder.github.io/shrunk-vr/) in Meta Quest Browser or Chrome on an Android XR headset. Use HTTPS. Local development on the headset can use a loopback URL via ADB reverse.
2. Choose **Play now**, a mode, and then **Enter VR**. **Tabletop** places the world on a desk in mixed reality. The buttons only appear for sessions that the browser advertises. Allow tracking in the browser and in the OS. On Android XR, switch to hands or controllers if prompted by the system.
3. Sit or stand with room to stretch your arms. A new Story starts with a tutorial: Pip shows one move at a time, with translucent hands acting it out, and waits until you have done it. Hold **Hold to skip** to leave it. **Replay the tour** is in the menu.
4. Everything after that is done by hand. See the table below. The menu (**Y**, or a tap on the wrist dial) is only for the map, journal and settings.

| To do this | Controllers | Tracked hands |
| --- | --- | --- |
| Walk | Left stick, click it to run | Pinch towards the ground, aim the arc, let go |
| Blink | Right stick forward, let go | Same as walking |
| Turn | Right stick left or right | Pinch in the air and slide sideways |
| Pick up | Grab it, or point, squeeze and pull | Grab it, or point, pinch and pull |
| Stow | Let go over your shoulder | Same |
| Open the workshop | Grab over your shoulder and swing forward, or **B** | Grab over your shoulder and swing forward |
| Craft | Pick a model on the belt, then put its parts on the round pad | Same |
| Turn a wheel | Hold the rim and turn it, or twist your wrist from afar | Same |
| Climb | Grab an edge and pull yourself up, hand over hand | Same |
| Change size | Grab the rim of the wrist dial and twist | Same |
| Eat, feed, give | Bring a seed to your mouth, or hold a thing out and let go | Same |
| Take a photo | Lift the camera from your chest, frame, let go | Same |
| Jump, glide, get off | **A** | Pinch towards the ground to get off a mount |

If tracking drops, walking and smooth turning slow or stop until the controller comes back into view. To Blink or snap turn again, centre the stick first. If you were pinching, open your hand and start a new gesture.

The **Comfort** page has your height, arm reach (how far your hands stretch past your own), grab distance, walking speed, snap angle, blink-only movement, how rides and the grapple move, a vignette and the primary hand. Holding both arms out with both hands closed during the tutorial measures your reach. Room-scale steps move the game's body, and the separation of the virtual eyes scales with it.

5. If there is no tracked pointer, hold your head still over **Enable aim**. A ring shows how long remains before selection. Look away before repeating. The strip has buttons for turning and **Blink** for teleport. The option can also be set in **Comfort** before entering XR. Head pointing uses the view direction. It needs no eye data.
6. In Tabletop, aim at a desk or floor. A detected horizontal plane or a hit test sets the position. With neither, choose a floating tray. Select to place. If permitted, an XR anchor follows the surface during the session. The pack lets you move and resize the board or display wildlife and buildings without terrain. The camera in the field pack renders the virtual scene only. No camera feed or room mesh is stored in a save or sent to the other player.

Tracking and anchors depend on the browser and on permission. Surfaces are placements for the simulation. Furniture geometry does not become a custom collision mesh. Session anchors are released on exit. The [Android XR browser guide](https://developer.android.com/develop/xr/web) describes the runtime APIs.

In **Comfort → Audio**, set the overall volume or switch **Pip’s voice**, **Score** and **Sound effects** on and off separately. **Captions & radio** shows Pip’s words even when muted. The opening garden tune, *The Leaf Post*, plays after your first interaction and ends on its own. Listen for the ratchet as you turn the sprinkler and a different click when the ferry has power.

## A low-motion route to the Sun lens

In **Comfort**, set **Movement** to **Blink only** and **Rides and grapple** to **Blink**. Aim for the mint rings. A red cross means you need another landing spot. **Gentle** keeps the ride in view and eases you on and off the vehicle.

Blink towards the red sprinkler wheel. Grab the rim and turn the white marker to the gold stop, or point and squeeze twice. Wait for **Ferry ready**. Blink to the bank, point at the leaf ferry and squeeze to cross. Follow the brass marker to the Sun lens, pull it towards you and put it over your shoulder.

On a screen, press **T** or tap **Blink**. Look down for a shorter step. Use **E** or the hand button to turn the wheel, board and recover the lens. Turn off **Animated rides** for a quick crossing. The game also follows your device’s reduced motion setting.

## Returning to the trail

Grab the lantern at Pip’s camp to set a checkpoint. If you leave during a crossing, you’ll return to safe ground with your repairs intact. Each of the six side letters unlocks a postal hatch. Open the journal to see your reward and take the shortcut to the hatch on the main trail. Choose the room itself on the map to visit its usual entrance.

## Test coverage

| Test bed | Exercises | Limit |
| --- | --- | --- |
| Chromium and IWER with Quest 3 and 3S profiles | The whole tutorial, stereo, walking, running, turning, blinking, calibration, pulling, stowing, crafting, feeding, climbing, the grapple, throwing, photos, the scale dial, building, comfort and exit | Injected WebXR sessions |
| Chromium and IWER with a hands-only Android XR profile | Pulling, eating, moving, turning, the pack and the valve with bare hands, the tabletop, controller-free head pointing | Synthetic tracking |
| Android XR ARM64 AVD, API 34, Chrome 138 | Browser launch, immersive VR and AR, two views, WebGL submission, placement, session anchor, returning to flat mode and manually steering head pointing through a scale change | Virtual headset. This image granted hand tracking but exposed no tracked hand in Chrome. Plane detection was unavailable. |
| macOS ARM64 and Android XR ARM64 AVD | The C replay host runs a native library and compares the simulation and stereo draw streams with Wasm | No native graphics submission |
| Physical Quest 3, Quest 3S, Android XR | Hardware test plan below | No hardware result claimed |

```sh
npm run build
npm test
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

* Play the tutorial from a cold start with someone new to VR, seated and standing, with controllers and with hands. Check that each demonstration is understood without help, and that the shoulder pack, chest camera and wrist dial fall where the hand expects them.
* Check display comfort and collision at all five sizes. Verify standing resets, seated recentering, turning, tracking interruptions and resuming with permissions denied.
* Play the sprinkler, train, mirror and garage puzzles with each input type. Check that the optional spider filter also hides the album art. Exit and re-enter both XR modes twice.
* In a clear space, compare floating, hit-test and plane placement, then move and resize the world. Check anchor stability with a head turn. Test when no surfaces are reported.
* Test a cold start, a network interruption, and at least 20 minutes of traversal through dense foliage, moving water and a full settlement on each physical headset. Log browser build, quality, thermals, refresh, skipped frames and CPU/GPU time. The game requests 90 Hz where offered. At 90 Hz a frame has 11.1 ms. Emulator rates do not establish sustained headset performance.
