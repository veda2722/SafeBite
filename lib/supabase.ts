import "react-native-url-polyfill/auto";
import Constants from "expo-constants";

// Try to read config from Expo constants first, fall back to environment vars
const supabaseUrl =
  Constants.expoConfig?.extra?.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey =
  Constants.expoConfig?.extra?.SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

// If the required values are present, import createClient and AsyncStorage and create the client.
// Otherwise export a minimal mock so bundlers (Metro/web) won't throw at module-eval time.
let supabase: any = null;

if (supabaseUrl && supabaseAnonKey) {
  // dynamic import to avoid Metro trying to resolve node-only dependencies during web bundling
  // (keeps the top-level module lightweight until runtime)
  // Use eval('require') to avoid Metro static analysis trying to resolve node-only modules
  // at bundle-time. This defers resolution to runtime when env vars are present.
  // eslint-disable-next-line no-eval
  const req = eval("require");
  const { createClient } = req("@supabase/supabase-js");
  const AsyncStorage = req("@react-native-async-storage/async-storage").default;

  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
} else {
  // Minimal mock implementation used during development / bundling when Supabase isn't configured.
  // This prevents bundlers from failing while still allowing the app to run in dev without backend keys.
  // Methods return neutral values or simple error objects so callers can handle absence gracefully.
  console.warn(
    "Supabase not configured (SUPABASE_URL / SUPABASE_ANON_KEY missing). Using a mock client for dev/bundling.",
  );

  supabase = {
    auth: {
      signUp: async () => ({ data: null, error: { message: "Supabase not configured" } }),
      signInWithPassword: async () => ({ data: null, error: { message: "Supabase not configured" } }),
      signOut: async () => ({ error: { message: "Supabase not configured" } }),
      // Provide getUser/getSession so callers that expect these methods don't crash when using the mock
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
    },
    from: (tableName: string) => {
      // Return a chainable query builder mimic
      const builder = {
        select: (cols?: string) => {
          return {
            // eq should return an object that has single(), maybe also returns for other filters
            eq: (col: string, val: any) => ({
              single: async () => ({ data: null, error: null }),
              // allow chaining further filters if needed
              eq: (c: string, v: any) => ({ single: async () => ({ data: null, error: null }) }),
            }),
            // support single() directly after select()
            single: async () => ({ data: null, error: null }),
          };
        },
        insert: async (payload: any) => ({ data: null, error: null }),
        upsert: async (payload: any) => ({ data: null, error: null }),
        // allow .delete(), .update() stubs if code uses them
        delete: async () => ({ data: null, error: null }),
        update: async (payload: any) => ({ data: null, error: null }),
      };
      return builder;
    },
  };
}

export { supabase };
