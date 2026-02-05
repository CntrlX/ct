# Countdown Timer Shopify App

A Shopify App that allows merchants to create and display countdown timers on product pages to drive urgency.

## Features

- **Timer Types**: Fixed Date/Time and Evergreen (Session-based).
- **Targeting**: Specific Products, Collections, or All Products.
- **Customization**: Colors, Position, Text.
- **Analytics**: Basic impression tracking.
- **AI Assistant**: Generates timer configuration from merchant intent.

## Architecture

- **Backend**: Node.js, Express, Mongoose (MongoDB).
  - RESTful API for Timer CRUD.
  - Public API for Storefront Widget (CORS enabled).
- **Frontend (Admin)**: React, Polaris, React Query.
  - Dashboard for managing timers.
  - Editor for creating/editing timers.
- **Storefront**: Theme App Extension.
  - Lightweight Preact widget (~15KB).
  - Bundled with Vite.
  - Cached polling logic.

## AI Implementation

The "Generate with AI" feature is implemented as a **heuristic-based stub** for this demonstration. It analyzes key terms in the merchant's intent (e.g., "flash", "urgent", "holiday") to suggest appropriate timer settings. In a production environment, this would call an LLM API (e.g., OpenAI) to generate more context-aware suggestions.

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Database**:
   - Ensure MongoDB is running locally or set `MONGO_URI` environment variable.

3. **Run App**:
   ```bash
   npm run dev
   ```

4. **Testing**:
   - Backend unit tests are located in `web/tests`.
   - Run `cd web && npm test`.

## Trade-offs & Future Improvements

- **AI**: Currently heuristic. improved with real LLM integration.
- **App Proxy**: Public API exposes direct endpoint. Using App Proxy would be more secure and handle valid shop context better.
- **Analytics**: Currently writes to DB on read. Should use a queue or separate analytics write endpoint to avoid read latency.
- **Session**: Using Default SQLite for Shopify Auth, MongoDB for app data. Could unify to MongoDB.
