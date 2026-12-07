// Public settings for the browser (the Supabase anon key is meant to be public; data is protected by row level security).
// Fallbacks: this project's public Supabase address and publishable key (safe to publish).
const URL_DEFAULT = "https://fpubxathnklmglnsmagv.supabase.co";
const KEY_DEFAULT = "sb_publishable_9A1aoFDdF4Ga6-iYVYtaXA_6f6ItI6N";

export default function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  res.status(200).json({
    supabaseUrl: process.env.SUPABASE_URL || URL_DEFAULT,
    aiReady: Boolean(process.env.ANTHROPIC_API_KEY),
    supabaseAnonKey: process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || KEY_DEFAULT,
  });
}
