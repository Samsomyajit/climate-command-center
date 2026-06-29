# Climate Command Center Phone App User Guide

## What the Phone App Does

The phone app is a native wrapper around the Climate Command Center interface. It provides:

- global hazard overview;
- live hazard map;
- climate diagnostics;
- flood outlook;
- AI analyst chat;
- knowledge graph visualization;
- impact insights for public and academic users;
- data-source and method diagnostics.

## Important Requirement

The phone app needs a backend API server.

The app bundle does not contain the OpenRouter API key and does not run the Express backend locally. This is intentional. API keys must remain server-side.

For real users, deploy the backend first and build the app with:

```bash
VITE_API_BASE_URL=https://your-api-domain.example.com npm run build
npm run mobile:sync
```

## Android Installation

Current signed APK:

```text
dist/mobile/climate-command-center-android-release-signed.apk
```

To install manually on an Android device:

1. Copy the APK to the phone.
2. Allow installation from trusted local files if Android asks.
3. Install the APK.
4. Open Climate Command Center.
5. Confirm that the backend URL used at build time is reachable from the phone.

## iOS Installation

iOS does not use APK files.

Use the synced iOS project:

```text
dist/mobile/climate-command-center-ios-project.zip
```

To build for iOS:

1. Install full Xcode.
2. Sign in with an Apple Developer account.
3. Open the `ios/App/App.xcodeproj` project.
4. Configure bundle identifier, team, certificate, and provisioning profile.
5. Archive from Xcode.
6. Export an `.ipa` or upload through TestFlight/App Store Connect.

## Main Screens

### Global Overview

Shows the experimental Catastrophe Pressure Index and major live signal counts.

### Live Hazard Map

Shows live hazard events, earthquakes, and monitored city diagnostics.

### AI Analyst

Lets users ask questions about live hazards, anomalies, and regional risks. Responses are grounded in backend data and persistent memory.

### Knowledge Graph

Shows the complex threat graph. Users can:

- inspect nodes;
- inspect edges;
- filter by node type;
- export visible graph data;
- review event memory and impact vectors.

### Impact Insights

Turns agent outputs into actionable insights:

- common-person explanation;
- academic interpretation;
- next actions;
- uncertainty/source agreement;
- agent text evidence.

## Limitations

- This is not an official warning system.
- Always follow national and local authorities.
- Live feeds can fail, update, or revise records.
- AI responses can be incomplete and should be verified.
- Mobile users need internet access and a reachable backend.
