# Slovíčkovo (web)

Hravý tréner slovíčok pre deti. Každý si založí vlastný účet (meno a heslo), súťaží v týždennom rebríčku, odfotí slovíčka z učebnice a Claude z nich spraví lekciu.

## Ako je to poskladané
- `index.html` – celá aplikácia (statická stránka).
- `api/config.js` – posiela prehliadaču verejnú adresu a kľúč Supabase.
- `api/ai.js` – volá Claude (čítanie fotiek, preklady, vety). Len pre prihlásených, s denným limitom na účet.
- `supabase.sql` – tabuľky a pravidlá prístupu. Každý účet vidí iba svoje deti.

## Nastavenie
1. **Supabase**: nový projekt → SQL Editor → vlož obsah `supabase.sql` → Run.
   V Authentication → URL Configuration nastav *Site URL* na adresu webu z Vercelu.
2. **Vercel**: Add New → Project → vyber tento repozitár → Environment Variables:
   - `SUPABASE_URL` – Project URL zo Supabase (Settings → API)
   - `SUPABASE_PUBLISHABLE_KEY` – publishable key zo Supabase (sb_publishable_…; funguje aj starší anon key pod názvom `SUPABASE_ANON_KEY`)
   - `ANTHROPIC_API_KEY` – kľúč z console.anthropic.com
   - `AI_DAILY_LIMIT` (nepovinné) – koľko AI volaní denne na účet, predvolene 120
   → Deploy.
