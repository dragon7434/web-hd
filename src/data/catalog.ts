export interface VideoItem {
  id: string;
  title: string;
  src: string;
  poster: string;
  category: string;
  year: number;
  duration: string;
  views: string;
  quality: string;
  codec: string;
  director: string;
  description: string;
  tags: string[];
  local?: boolean;
  size?: string;
}

const BUCKET = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/";

export const CATEGORIES = ["All", "Animation", "Sci-Fi", "Shorts", "Fantasy", "Drive"];

export const CATALOG: VideoItem[] = [
  {
    id: "big-buck-bunny",
    title: "Big Buck Bunny",
    src: `${BUCKET}BigBuckBunny.mp4`,
    poster:
      "https://images.pexels.com/photos/16166873/pexels-photo-16166873.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Animation",
    year: 2008,
    duration: "9:56",
    views: "12.4M",
    quality: "1080p",
    codec: "H.264 / AAC",
    director: "Blender Studio",
    description:
      "A giant rabbit takes revenge on three bullying forest characters in this open-source animated short — the perfect 1080p test piece for any HD pipeline. Butter-smooth motion, rich color grading and a playful score make it a favorite of streamers and engineers alike.",
    tags: ["Open Source", "Comedy", "Family"],
  },
  {
    id: "sintel",
    title: "Sintel",
    src: `${BUCKET}Sintel.mp4`,
    poster:
      "https://images.pexels.com/photos/37047696/pexels-photo-37047696.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Fantasy",
    year: 2010,
    duration: "14:48",
    views: "9.8M",
    quality: "4K UHD",
    codec: "H.265 / AAC",
    director: "Blender Studio",
    description:
      "A lonely young woman searches across frozen wastelands for the dragon she once befriended. Sintel pairs sweeping alpine cinematography with a haunting score — ideal for HDR and color-depth testing.",
    tags: ["Epic", "HDR", "Adventure"],
  },
  {
    id: "tears-of-steel",
    title: "Tears of Steel",
    src: `${BUCKET}TearsOfSteel.mp4`,
    poster:
      "https://images.pexels.com/photos/29356751/pexels-photo-29356751.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Sci-Fi",
    year: 2012,
    duration: "12:14",
    views: "15.1M",
    quality: "4K UHD",
    codec: "H.265 / Dolby Atmos",
    director: "Blender Studio",
    description:
      "In a future Amsterdam, a group of scientists attempts to rewrite history to stop a robot uprising. A VFX showcase built on real-world plates — neon night shots, water and steel in glorious 4K.",
    tags: ["VFX", "Robots", "Future"],
  },
  {
    id: "elephants-dream",
    title: "Elephants Dream",
    src: `${BUCKET}ElephantsDream.mp4`,
    poster:
      "https://images.pexels.com/photos/18261765/pexels-photo-18261765.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Animation",
    year: 2006,
    duration: "10:53",
    views: "6.3M",
    quality: "1080p",
    codec: "H.264 / AAC",
    director: "Orange Studio",
    description:
      "The first open movie ever made. Proog and Emo wander an infinite machine in a dreamlike abstract world — a surreal trip through geometry, light and sound.",
    tags: ["Surreal", "Abstract", "Classic"],
  },
  {
    id: "for-bigger-blazes",
    title: "For Bigger Blazes",
    src: `${BUCKET}ForBiggerBlazes.mp4`,
    poster:
      "https://images.pexels.com/photos/1597347/pexels-photo-1597347.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Shorts",
    year: 2015,
    duration: "0:15",
    views: "3.2M",
    quality: "720p",
    codec: "H.264 / AAC",
    director: "Google Chromecast",
    description: "A 15-second burst of fire and neon — built to test fast-start playback, instant buffering and ultra-low latency on mobile networks.",
    tags: ["15s", "Test Clip", "Neon"],
  },
  {
    id: "for-bigger-escapes",
    title: "For Bigger Escapes",
    src: `${BUCKET}ForBiggerEscapes.mp4`,
    poster:
      "https://images.pexels.com/photos/16158304/pexels-photo-16158304.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Shorts",
    year: 2015,
    duration: "0:15",
    views: "2.9M",
    quality: "720p",
    codec: "H.264 / AAC",
    director: "Google Chromecast",
    description: "Wet pavement, neon reflections and a getaway in the rain. A quick-fire short for testing skip-ahead and picture-in-picture.",
    tags: ["15s", "Test Clip", "Night"],
  },
  {
    id: "for-bigger-fun",
    title: "For Bigger Fun",
    src: `${BUCKET}ForBiggerFun.mp4`,
    poster:
      "https://images.pexels.com/photos/31783345/pexels-photo-31783345.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Shorts",
    year: 2015,
    duration: "1:00",
    views: "4.1M",
    quality: "1080p",
    codec: "H.264 / AAC",
    director: "Google Chromecast",
    description: "A minute of pure play — one of the most downloaded demo clips on the planet. Great for validating codec fallback and adaptive bitrate.",
    tags: ["60s", "Test Clip", "Fun"],
  },
  {
    id: "for-bigger-joyrides",
    title: "For Bigger Joyrides",
    src: `${BUCKET}ForBiggerJoyrides.mp4`,
    poster:
      "https://images.pexels.com/photos/36806859/pexels-photo-36806859.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Shorts",
    year: 2015,
    duration: "0:15",
    views: "2.4M",
    quality: "720p",
    codec: "H.264 / AAC",
    director: "Google Chromecast",
    description: "Neon portraits and a joyride through the night — a compact stress test for color saturation and dynamic range.",
    tags: ["15s", "Test Clip", "Portrait"],
  },
  {
    id: "for-bigger-meltdowns",
    title: "For Bigger Meltdowns",
    src: `${BUCKET}ForBiggerMeltdowns.mp4`,
    poster:
      "https://images.pexels.com/photos/20278553/pexels-photo-20278553.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Shorts",
    year: 2015,
    duration: "0:15",
    views: "1.8M",
    quality: "720p",
    codec: "H.264 / AAC",
    director: "Google Chromecast",
    description: "A meltdown, a cat, and an empty street at 2 AM. Fifteen seconds of chaos for testing error recovery and retry logic.",
    tags: ["15s", "Test Clip", "Chaos"],
  },
  {
    id: "subaru-outback",
    title: "Subaru Outback — Street & Dirt",
    src: `${BUCKET}SubaruOutbackOnStreetAndDirt.mp4`,
    poster:
      "https://images.pexels.com/photos/8193927/pexels-photo-8193927.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    category: "Drive",
    year: 2016,
    duration: "9:56",
    views: "5.6M",
    quality: "1080p",
    codec: "H.264 / AAC",
    director: "Subaru Motorsports",
    description: "From alpine passes to muddy trails — a full off-road drive through snow-covered mountains, shot to test motion handling, shake and wide dynamic range.",
    tags: ["Automotive", "4x4", "Alpine"],
  },
];

export const SUBTITLE_LINES = [
  "[wind rushing through the valley]",
  "You promised you'd come back.",
  "Look at that light — it's calling us home.",
  "We survived the storm. We survived everything.",
  "The mountain doesn't care who you are.",
  "Stay close. The night is not kind here.",
  "I can hear it again... that distant engine.",
  "This place remembers every traveler.",
  "One more step. One more breath.",
  "The city sleeps, but the neon never does.",
  "We made it further than anyone expected.",
  "Hold on. Just a little longer.",
];

export function cueFor(video: VideoItem, time: number): string | null {
  if (!isFinite(time) || time <= 0) return null;
  const idx = Math.floor(time / 5);
  if (time % 5 > 4.3) return null;
  const seed = video.id.length + video.year % 7;
  return SUBTITLE_LINES[(idx + seed) % SUBTITLE_LINES.length];
}

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export interface CodeFile {
  path: string;
  name: string;
  lang: string;
  content: string;
}

export const PROJECT_FILES: CodeFile[] = [
  {
    path: ".github/workflows/web-ci-cd.yml",
    name: "web-ci-cd.yml",
    lang: "YAML",
    content: `name: Web CI/CD — Build & Deploy

on:
  push:
    branches: ["main"]
    paths:
      - "src/**"
      - "public/**"
      - "index.html"
      - "package.json"
      - "package-lock.json"
      - "vite.config.ts"
      - ".github/workflows/web-ci-cd.yml"
  pull_request:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "web-pages-\${{ github.ref }}"
  cancel-in-progress: true

jobs:
  build:
    name: Typecheck & Build Web
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: TypeScript type check
        run: npx tsc --noEmit

      - name: Build production bundle
        run: npm run build

      - name: Upload Pages artifact
        if: github.event_name != 'pull_request'
        uses: actions/upload-pages-artifact@v3
        with:
          path: dist

      - name: Save dist bundle artifact
        uses: actions/upload-artifact@v4
        with:
          name: nova-web-dist
          path: dist/
          retention-days: 14

  deploy:
    name: Deploy to GitHub Pages
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy artifact to Pages
        id: deployment
        uses: actions/deploy-pages@v4`,
  },
  {
    path: ".github/workflows/android-build.yml",
    name: "android-build.yml",
    lang: "YAML",
    content: `name: Android CI — Build APK & AAB

on:
  push:
    branches: ["main", "develop"]
    paths:
      - "app/**"
      - "gradle/**"
      - "build.gradle.kts"
      - "settings.gradle.kts"
      - ".github/workflows/android-build.yml"
  pull_request:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: "android-\${{ github.ref }}"
  cancel-in-progress: true

jobs:
  test-and-build:
    name: Test & Assemble Android
    runs-on: ubuntu-latest
    timeout-minutes: 25
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup JDK 17 (Temurin)
        uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"

      - name: Setup Gradle with caching
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-home-cache-cleanup: true

      - name: Grant execute permission for gradlew
        run: chmod +x gradlew

      - name: Run Kotlin unit tests
        run: ./gradlew testDebugUnitTest --stacktrace

      - name: Run Android Lint
        run: ./gradlew lintDebug

      - name: Assemble Debug APK
        run: ./gradlew assembleDebug

      - name: Assemble Release AAB (unsigned check)
        run: ./gradlew bundleRelease

      - name: Upload Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: nova-hd-player-debug-apk
          path: app/build/outputs/apk/debug/*.apk
          retention-days: 14

      - name: Upload Lint Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: android-lint-report
          path: app/build/reports/lint-results-debug.html
          retention-days: 7`,
  },
  {
    path: ".github/workflows/release.yml",
    name: "release.yml",
    lang: "YAML",
    content: `name: Release — Web + Signed Android APK

on:
  push:
    tags:
      - "v*.*.*"
  workflow_dispatch:
    inputs:
      tag:
        description: "Release tag (e.g. v3.2.2)"
        required: true
        type: string

permissions:
  contents: write

jobs:
  web-bundle:
    name: Package Web Bundle
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - name: Archive web dist
        run: cd dist && zip -r ../nova-hd-web-\${{ github.ref_name }}.zip .
      - uses: actions/upload-artifact@v4
        with:
          name: web-release-zip
          path: nova-hd-web-*.zip

  android-signed:
    name: Build & Sign Release APK
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"
      - uses: gradle/actions/setup-gradle@v4

      - name: Decode signing keystore
        env:
          KEYSTORE_BASE64: \${{ secrets.ANDROID_KEYSTORE_BASE64 }}
        run: echo "$KEYSTORE_BASE64" | base64 --decode > app/release.jks

      - name: Build signed Release APK & AAB
        env:
          KEYSTORE_PASSWORD: \${{ secrets.KEYSTORE_PASSWORD }}
          KEY_ALIAS: \${{ secrets.KEY_ALIAS }}
          KEY_PASSWORD: \${{ secrets.KEY_PASSWORD }}
        run: |
          chmod +x gradlew
          ./gradlew assembleRelease bundleRelease \\
            -Pandroid.injected.signing.store.file=release.jks \\
            -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \\
            -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \\
            -Pandroid.injected.signing.key.password="$KEY_PASSWORD"

      - name: Compute SHA-256 checksum
        run: |
          sha256sum app/build/outputs/apk/release/*.apk > SHA256SUMS.txt

      - uses: actions/upload-artifact@v4
        with:
          name: android-release-assets
          path: |
            app/build/outputs/apk/release/*.apk
            app/build/outputs/bundle/release/*.aab
            SHA256SUMS.txt

      - name: Clean up keystore
        if: always()
        run: rm -f app/release.jks

  publish:
    name: Publish GitHub Release
    needs: [web-bundle, android-signed]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          merge-multiple: true
          path: release-assets

      - name: Create Release with notes & assets
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ inputs.tag || github.ref_name }}
          name: "NOVA HD Player \${{ inputs.tag || github.ref_name }}"
          generate_release_notes: true
          files: |
            release-assets/*.zip
            release-assets/*.apk
            release-assets/*.aab
            release-assets/SHA256SUMS.txt`,
  },
  {
    path: ".github/dependabot.yml",
    name: "dependabot.yml",
    lang: "YAML",
    content: `version: 2

updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
      - "web"

  - package-ecosystem: "gradle"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
      - "android"

  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "monthly"
    open-pull-requests-limit: 5
    labels:
      - "ci"
      - "github-actions"`,
  },
  {
    path: "app/src/main/java/com/nova/hdplayer/MainActivity.kt",
    name: "MainActivity.kt",
    lang: "Kotlin",
    content: `package com.nova.hdplayer

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.nova.hdplayer.ui.NovaApp
import com.nova.hdplayer.ui.theme.NovaTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            NovaTheme(darkTheme = true) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    NovaApp()
                }
            }
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/nova/hdplayer/player/PlayerActivity.kt",
    name: "PlayerActivity.kt",
    lang: "Kotlin",
    content: `package com.nova.hdplayer.player

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.*
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import com.nova.hdplayer.data.VideoRepository

class PlayerActivity : ComponentActivity() {

    private lateinit var player: ExoPlayer
    private val repo = VideoRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        player = ExoPlayer.Builder(this)
            .setSeekBackIncrementMs(10_000L)
            .setSeekForwardIncrementMs(10_000L)
            .build()

        val mediaId = intent.getStringExtra(EXTRA_MEDIA_ID) ?: return
        val item = repo.findById(mediaId) ?: return

        player.setMediaItem(
            MediaItem.Builder()
                .setUri(item.uri)
                .setMediaMetadata(
                    MediaMetadata.Builder()
                        .setTitle(item.title)
                        .setArtist(item.director)
                        .setArtworkUri(item.posterUri)
                        .build()
                )
                .build()
        )
        player.prepare()
        player.play()
    }

    override fun onDestroy() {
        player.release()
        super.onDestroy()
    }

    companion object {
        const val EXTRA_MEDIA_ID = "extra_media_id"
    }
}`,
  },
  {
    path: "app/src/main/java/com/nova/hdplayer/player/PlayerService.kt",
    name: "PlayerService.kt",
    lang: "Kotlin",
    content: `package com.nova.hdplayer.player

import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class PlayerService : ExoPlayer.Listener {

    private val _state = MutableStateFlow(PlayerUiState())
    val state: StateFlow<PlayerUiState> = _state

    private lateinit var player: ExoPlayer
    private lateinit var session: MediaSession

    fun bind(player: ExoPlayer) {
        this.player = player
        player.addListener(this)
        session = MediaSession.Builder(this@PlayerService, player).build()
    }

    override fun onPlaybackStateChanged(state: Int) {
        _state.value = _state.value.copy(
            isPlaying = state == Player.STATE_READY && player.isPlaying,
            bufferedPercent = computeBufferedPercent()
        )
    }

    override fun onPlayerError(error: androidx.media3.common.PlaybackException) {
        _state.value = _state.value.copy(error = error.message)
    }

    fun seekBy(deltaMs: Long) = player.seekTo(player.currentPosition + deltaMs)

    fun setSpeed(multiplier: Float) = player.setPlaybackSpeed(multiplier)

    fun computeBufferedPercent(): Int {
        val duration = player.duration.takeIf { it > 0 } ?: return 0
        return ((player.bufferedPosition * 100f) / duration).toInt().coerceIn(0, 100)
    }
}`,
  },
  {
    path: "app/src/main/java/com/nova/hdplayer/data/VideoRepository.kt",
    name: "VideoRepository.kt",
    lang: "Kotlin",
    content: `package com.nova.hdplayer.data

import com.nova.hdplayer.model.VideoItem

object VideoRepository {

    private val remote = listOf(
        VideoItem(
            id = "sintel",
            title = "Sintel",
            uri = "https://commondatastorage.googleapis.com/" +
                "gtv-videos-bucket/sample/Sintel.mp4",
            category = "Fantasy",
            quality = "4K UHD"
        ),
        VideoItem(
            id = "tears-of-steel",
            title = "Tears of Steel",
            uri = "https://commondatastorage.googleapis.com/" +
                "gtv-videos-bucket/sample/TearsOfSteel.mp4",
            category = "Sci-Fi",
            quality = "4K UHD"
        )
    )

    fun catalog(): List<VideoItem> = remote

    fun findById(id: String): VideoItem? = remote.firstOrNull { it.id == id }
}`,
  },
  {
    path: "app/build.gradle.kts",
    name: "build.gradle.kts",
    lang: "Gradle",
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.nova.hdplayer"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nova.hdplayer"
        minSdk = 24
        targetSdk = 35
        versionCode = 32
        versionName = "3.2.1"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}

dependencies {
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.media3:media3-exoplayer:1.5.1")
    implementation("androidx.media3:media3-session:1.5.1")
    implementation("androidx.media3:media3-cast:1.5.1")
}`,
  },
  {
    path: "app/src/main/AndroidManifest.xml",
    name: "AndroidManifest.xml",
    lang: "XML",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:label="NOVA HD Player"
        android:icon="@mipmap/ic_launcher"
        android:theme="@style/Theme.Nova"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".player.PlayerActivity"
            android:exported="false"
            android:configChanges="orientation|screenSize|smallestScreenSize"
            android:screenOrientation="landscape" />
    </application>
</manifest>`,
  },
  {
    path: "web/src/components/Player.tsx",
    name: "Player.tsx",
    lang: "TypeScript",
    content: `import { useEffect, useRef, useState } from "react";
import type { VideoItem } from "../data/catalog";

export function Player({ video, onNext }: { video: VideoItem; onNext: () => void }) {
    const ref = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.load();
        el.play().catch(() => setPlaying(false));
    }, [video.src]);

    return (
        <div className="relative aspect-video bg-black">
            <video
                ref={ref}
                src={video.src}
                poster={video.poster}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onEnded={onNext}
                className="h-full w-full"
            />
        </div>
    );
}`,
  },
  {
    path: "web/src/App.tsx",
    name: "App.tsx",
    lang: "TypeScript",
    content: `import { useState } from "react";
import { CATALOG, type VideoItem } from "./data/catalog";
import { Player } from "./components/Player";
import { PlaylistPanel } from "./components/PlaylistPanel";

export default function App() {
    const [videos, setVideos] = useState<VideoItem[]>(CATALOG);
    const [activeId, setActiveId] = useState(CATALOG[0].id);
    const [favorites, setFavorites] = useState<string[]>([]);

    const active = videos.find((v) => v.id === activeId) ?? videos[0];

    const next = () => {
        const i = videos.findIndex((v) => v.id === activeId);
        setActiveId(videos[(i + 1) % videos.length].id);
    };

    return (
        <main className="min-h-screen bg-void text-white">
            <header>NOVA HD PLAYER</header>
            <section className="grid gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                    <Player video={active} onNext={next} />
                </div>
                <PlaylistPanel
                    videos={videos}
                    activeId={activeId}
                    onSelect={setActiveId}
                    favorites={favorites}
                    toggleFavorite={(id) =>
                        setFavorites((f) => f.includes(id) ? f.filter((x) => x !== id) : [...f, id])
                    }
                    onAddLocal={(items) => setVideos((v) => [...v, ...items])}
                />
            </section>
        </main>
    );
}`,
  },
];
