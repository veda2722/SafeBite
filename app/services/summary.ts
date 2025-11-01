import React from "react";

// This file previously exported an async helper which caused Expo Router to treat it as a route
// and fail at bundle-time. The real helper has been moved to `lib/services/summary`.
// Keep a harmless default React component here so the router won't error during bundling.

export default function SummaryService() {
  return null;
}
