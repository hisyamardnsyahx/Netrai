<div align="center">
  <img src="apps/mobile/assets/images/logo.svg" alt="Netrai Logo" width="160"/>
  <h1>Netrai</h1>
  <p><em>Empowering the visually impaired with real-time multimodal AI, web automation, and remote caregiver assistance.</em></p>
  <p>
    <a href="https://github.com/hisyamardnsyahx/Netrai/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/hisyamardnsyahx/Netrai/ci.yml?branch=main&label=CI&logo=github" alt="CI Status"></a>
    <a href="https://github.com/hisyamardnsyahx/Netrai/blob/main/LICENSE"><img src="https://img.shields.io/github/license/hisyamardnsyahx/Netrai?color=blue" alt="License"></a>
    <img src="https://img.shields.io/badge/Flutter-3.5%2B-02569B?logo=flutter" alt="Flutter">
    <img src="https://img.shields.io/badge/Python-3.9%2B-3776AB?logo=python&logoColor=white" alt="Python">
    <img src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white" alt="Node.js">
  </p>
</div>

---

## Overview

**Netrai** is an assistive ecosystem built to help visually impaired users navigate daily life—both in the physical world and on the web—through real-time multimodal AI and remote caregiver support.

The monorepo unifies four core components:

- **Mobile App (`apps/mobile`)** — Cross-platform Flutter application for visually impaired users and their caregivers.
- **Browser Extension (`apps/extension`)** — Manifest V3 Chrome extension for AI-assisted web automation and LiveKit sessions.
- **Vision AI Agent (`backend/agent`)** — Python LiveKit agent powered by Google Gemini Realtime API for real-time voice and camera understanding.
- **Token Server (`backend/token-server`)** — Lightweight Express API that mints signed LiveKit access tokens and manages room state.

---

## Architecture

```mermaid
flowchart LR
    Mobile["Flutter Mobile App<br/>(apps/mobile)"] -->|WebRTC Audio/Video| LiveKit["LiveKit Cloud"]
    Ext["Chrome Extension<br/>(apps/extension)"] -->|POST /api/livekit/token| Token["Token Server<br/>(backend/token-server)"]
    Ext -->|WebRTC| LiveKit
    Token -->|Signs JWT| LiveKit
    LiveKit -->|Multimodal Stream| Agent["Python Vision Agent<br/>(backend/agent)"]
    Agent -->|Realtime Voice + Vision| Gemini["Google Gemini API"]
    Mobile -->|Auth & Live Location| Firebase["Firebase Auth & Firestore"]
```

---

## Key Features

### For Visually Impaired Users
- **Real-Time Environmental Description** — Streams camera video and audio over LiveKit WebRTC to a Gemini-powered `VisionAssistant` that verbally describes surroundings, objects, obstacles, and text in Indonesian.
- **Background & Multitasking Support** — Continues voice conversations and screen-sharing assistance via foreground services.
- **Web Task Automation** — Chrome extension side-panel with AI web agent capabilities.

### For Caregivers (Supporters)
- **Live Location Tracking** — Real-time location updates synced via Firebase.
- **Navigation Assistance** — Route guidance powered by Google Maps & Directions API.
- **Role-Based Onboarding** — Dedicated flows for *"I Need Visual Assistance"* and *"I'm Supporting a Loved One"*.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Mobile Frontend** | Flutter, Dart, Provider, LiveKit Client, Google Maps Flutter, Firebase Auth & Cloud Firestore |
| **Browser Extension** | Chrome Extension (Manifest V3), Side Panel API |
| **AI Vision Agent** | Python, LiveKit Agents SDK, LiveKit Noise Cancellation, Google Gemini Realtime API |
| **Token Server** | Node.js, Express 5, LiveKit Server SDK, Zod |
| **CI/CD** | GitHub Actions (Flutter Analyze & Test, Ruff, Node syntax check) |

---

## Repository Structure

```text
Netrai/
├── apps/
│   ├── mobile/                 # Flutter cross-platform app (Android, iOS, macOS, Web)
│   │   ├── android/            # Android native configuration
│   │   ├── assets/             # Icons and vector/raster images
│   │   ├── ios/                # iOS native configuration
│   │   ├── lib/                # Application source (screens, services, utils, widgets)
│   │   ├── macos/              # macOS native configuration
│   │   ├── test/               # Widget and unit tests
│   │   ├── web/                # Web platform entry
│   │   ├── .env.example        # Sample environment variables
│   │   └── pubspec.yaml        # Flutter dependencies
│   └── extension/              # Chrome Extension (MV3) build & assets
│       ├── _locales/           # Extension localization
│       ├── content/            # Content scripts
│       ├── options/            # Options page
│       ├── permission/         # Permission prompt page
│       ├── side-panel/         # Side panel UI
│       └── manifest.json       # Extension manifest
├── backend/
│   ├── agent/                  # Python LiveKit + Gemini Multimodal Vision Agent
│   │   ├── .env.example        # Sample environment variables
│   │   ├── main.py             # Agent entrypoint
│   │   ├── requirements.txt    # Python dependencies
│   │   └── ruff.toml           # Ruff linter/formatter config
│   └── token-server/           # Node.js Express LiveKit Token Server
│       ├── src/server.js       # Express API (/health, /api/livekit/token, /api/livekit/rooms)
│       ├── .env.example        # Sample environment variables
│       ├── package.json        # Node dependencies
│       └── README.md           # Token server API docs
├── .github/
│   ├── assets/                 # Repository icons and screenshots
│   └── workflows/ci.yml        # GitHub Actions CI workflow
├── .gitignore
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- **Flutter SDK** `>= 3.5.1`
- **Python** `>= 3.9`
- **Node.js** `>= 20`
- A [LiveKit Cloud](https://livekit.io/) project (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)
- A [Google Gemini API Key](https://ai.google.dev/) (`GOOGLE_API_KEY`)
- A Firebase project (for mobile authentication and location sync)

### 1. Clone the Repository

```bash
git clone https://github.com/hisyamardnsyahx/Netrai.git
cd Netrai
```

### 2. Run the Python Vision Agent

```bash
cd backend/agent
cp .env.example .env
# Fill in LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and GOOGLE_API_KEY

python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python main.py dev
```

### 3. Run the LiveKit Token Server

```bash
cd backend/token-server
cp .env.example .env
# Fill in LIVEKIT_SERVER_URL, LIVEKIT_HOST, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET

npm install
npm run dev
```

The server exposes `http://localhost:3001` with `GET /health`, `POST /api/livekit/token`, and `GET /api/livekit/rooms`. See [`backend/token-server/README.md`](backend/token-server/README.md) for request examples.

### 4. Run the Flutter Mobile App

```bash
cd apps/mobile
cp .env.example .env
# Fill in LIVEKIT_SANDBOX_ID (for sandbox dev) or configure TokenService

flutter pub get
flutter run
```

> **Firebase Setup:** Enable Google Sign-In in Firebase Auth and add your `google-services.json` (`apps/mobile/android/app/`) and `GoogleService-Info.plist` (`apps/mobile/ios/Runner/`). These files are gitignored by default.

### 5. Load the Chrome Extension

1. Open `chrome://extensions/` in Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select `apps/extension/`.
4. Ensure the Token Server (`backend/token-server`) is running on `http://localhost:3001`.

---

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes (`git commit -m "Add your feature"`).
4. Push to the branch (`git push origin feature/your-feature`).
5. Open a Pull Request.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Acknowledgements

- [Flutter](https://flutter.dev/)
- [LiveKit](https://livekit.io/) & [LiveKit Agents](https://docs.livekit.io/agents/)
- [Google Gemini](https://ai.google.dev/)
- [Firebase](https://firebase.google.com/)
