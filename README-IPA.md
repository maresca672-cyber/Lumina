# LUMINA — iOS `.ipa` build (no Mac required)

You said you have iOS only. This is the honest shape of that constraint:

> **KSign signs an IPA — it does not build one.** Compiling Swift/CocoaPods
> needs Xcode, and Xcode needs macOS. With no Mac, the binary has to come
> from a cloud macOS runner. Everything below is set up so you never touch a
> Mac: you press one button in a browser and get an `.ipa` back.

---

## 1. Get the code onto GitHub

**On iOS, with no desktop git.** Three routes, best first.

### Route C — CodeSandbox export (recommended: one ZIP, one button)

1. Unzip the LUMINA project in the **Files** app. Delete the `node_modules`
   folder if it is inside — GitHub rejects any file over 100 MB.
2. **codesandbox.io** → sign in with GitHub → **Create → Upload** → pick the ZIP.
3. It unpacks into a real project with a file tree.
4. Sidebar → **GitHub icon → Export to GitHub** → authorise → pick your repo →
   **Export**. CodeSandbox writes the commit *and* pushes every subfolder.

### Route A — github.com file upload (fallback)

1. `github.com` → **New repository** → **Public** → create it.
2. **uploading an existing file** → drop the unzipped contents in.
3. Safari drops the connection past ~100 files, so do it folder by folder:
   `src/`, then `public/`, then `ios/`, then `.github/`.
4. **Commit changes** after each batch.

> Never upload `node_modules/`, `.next/`, `out/` or `.env`. A root
> `.gitignore` already excludes them — but the web uploader ignores
> `.gitignore`, so exclude them by hand.

### Verify before building

Open these three in Safari and confirm they render as text, not a 404:

```
github.com/you/lumina/blob/main/.github/workflows/ios-ipa.yml
github.com/you/lumina/blob/main/ios/App/App.xcodeproj/project.pbxproj
github.com/you/lumina/blob/main/ios/App/Podfile
```

If you *do* have a terminal or desktop available, the whole thing is:

```bash
git add -A && git commit -m "ios shell" && git push
```

The repo already contains:

| Path | What it is |
|---|---|
| `capacitor.config.ts` | app id `app.lumina.console`, `webDir: out` |
| `ios/` | generated Xcode project + `LuminaPlayer.swift` + `Podfile` |
| `.github/workflows/ios-ipa.yml` | cloud build → unsigned `.ipa` artifact |
| `.gitignore` | keeps `node_modules/`, `out/`, `.env` out of the push |
| `out/` | produced by `LUMINA_STATIC=1 npx next build` |

> App features, settings and integrations are documented in
> **[README.md](./README.md)**. This file is only about the `.ipa`.

## 2. Build (in a browser, not on a phone)

GitHub → **Actions** → **Build iOS IPA** → **Run workflow**.

The workflow does, on `macos-14`:

```
npm ci
LUMINA_STATIC=1 npx next build     # static export → out/
npx cap sync ios                    # copies out/ into the app bundle
cd ios/App && pod install           # MobileVLCKit (+ mpv when ENABLE_MPV=1)
xcodebuild … CODE_SIGNING_ALLOWED=NO archive
zip -r LUMINA.ipa Payload           # unsigned IPA
```

Then: **Artifacts → LUMINA-ipa → LUMINA.ipa**.

To include mpv as well, edit the workflow env `ENABLE_MPV: "1"` (see
`ios/App/Podfile`). The player code is written with `#if canImport(…)`, so
the app compiles and still plays through `AVPlayer` if a pod ever fails to
resolve — a pod problem can never break the build.

## 3. Sign and install (on your iPhone)

1. Get the `.ipa` onto the phone (AirDrop, Files, Safari download).
2. Open **KSign** → `+` → **Import IPA** → pick `LUMINA.ipa`.
3. Choose your certificate (personal team / free Apple ID works).
4. **Sign** → **Install**. iOS will ask to trust the developer profile:
   *Settings → General → VPN & Device Management → trust it*.
5. Launch **LUMINA**.

Re-signing later is the same three taps — KSign keeps the IPA in its list.

> If you'd rather sign in the cloud too, add your `.p12` + provisioning
> profile as repository secrets and change the workflow's packaging step to
> `xcodebuild -exportArchive` with `method: app-store`. KSign is simpler and
> needs no Apple developer account.

## 4. What the native shell adds

`ios/App/App/LuminaPlayer.swift` registers a `WKScriptMessageHandler`
named `luminaPlayer`, installed from `SceneDelegate` once the Capacitor web
view exists.

The page calls:

```js
window.webkit.messageHandlers.luminaPlayer.postMessage(JSON.stringify({
  url, title, engine: "mpv" | "vlc", startTime: 0
}))
```

Renderer order: **mpv** (if `ENABLE_MPV=1`) → **MobileVLCKit** →
**AVPlayer** (always available). Each is behind `#if canImport`, so no
combination of pods can produce a compile error.

`src/components/lumina/native.ts` is the web-side wrapper:
`isNativeShell()`, `nativeEngine()`, `playNatively()`. In a browser all
three degrade cleanly to the in-page player or a new tab.

### mpvkit

`ios/App/Podfile` reads `ENABLE_MPV`. The pod line is:

```ruby
pod 'mpv', '~> 0.35.0'
```

If your preferred mpv distribution uses a different podspec or a Swift
package, change that one line — `LuminaPlayer.swift` already imports
`mpv` under `#if canImport(mpv)` and exposes an `MPVPlayerViewController`
entry point you can point at your own player class.

## 5. Where things live now

| Feature | Owner |
|---|---|
| Homepage, discovery, search, details, watchlist, history, player, downloads | everyone |
| Subtitles, playback prefs, theme, language, personal add-ons | **user — Settings view** |
| Servers, DDL providers, global Stremio repos, branding, logs | **admin — Control Room** (tap the logo 5×) |
| API keys, database, backup/restore | **super admin** |

Personal add-ons live in `lumina_myaddons` (localStorage); global
repositories live in `settings.repos`. The two are never mixed, exactly as
the access matrix in the Control Room states.

## 6. Adding Supabase later

`src/components/lumina/auth.ts` exposes `setAuthBackend({ load, save })`.
Call it once at boot with your Supabase-backed implementation and every
permission check, the Control Room and Settings pick it up with no other
change. No Supabase code ships today, as requested.

## 7. Known limitations (stated, not hidden)

- I cannot run Xcode or CocoaPods in this environment, so the workflow is
  **not executed here**. It is deliberately conservative: no signing, no
  provisioning, no third-party action beyond `checkout` / `setup-node` /
  `upload-artifact`, and every native dependency is compile-guarded.
- Stream resolution from a third-party Stremio add-on is a cross-origin
  request. In WKWebView it usually works; in a desktop browser it often does
  not, and the UI says so instead of pretending.
- Only lawful, authorised sources are supported. No DRM or access-control
  circumvention is implemented.
