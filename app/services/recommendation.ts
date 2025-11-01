import React from "react";

// This file used to export an async helper which made Expo Router treat it as a page route
// (causing the bundler error). The real helper was moved to `lib/services/recommendation`.
// Keep a harmless default component here so the route system won't error during bundling.

export default function RecommendationService() {
  return null;
}
