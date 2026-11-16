# Hop — Padel score keeper

> Keep the score of your padel matches from your phone, point by point.

A mobile app for iOS and Android that tracks padel matches with the official scoring rules, in singles or doubles, and keeps a history of past matches.

---

## Features

- **Official padel scoring**: 0 → 15 → 30 → 40 → game, deuce and advantage
- **Games and sets**: first to 6 games with a 2-game lead, best of 3 sets
- **Singles or doubles** mode
- **Match history** stored on the device

## Engineering highlights

- Scoring logic isolated in a dedicated engine (`src/engine/PadelScoringEngine.js`), separate from the UI
- Screens for home, live game and history

## Tech stack

React Native, Expo (Expo Router), JavaScript/TypeScript, AsyncStorage

## Getting started

```bash
npm install
npx expo start
```

Then open the app in Expo Go, an iOS simulator or an Android emulator.

## Author

Built by **Sheril Kuete Hanfo**.
