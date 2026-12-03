SOLE STUDIO - SUPABASE MIGRATION NOTES

This package includes a safer Supabase schema baseline in SUPABASE_SETUP.sql.
It removes the old demo policies that allowed anonymous visitors to modify products.

Important status:
- Existing website app.js still uses localStorage for accounts, cart, orders,
  reviews, feedback, promotions, settings and subscribers.
- Existing app.js has a product-only REST sync block.
- The new SQL creates profiles, products and sole_store_state tables with RLS.
- The SQL is a schema/security foundation, NOT a claim that all app features are
  already synchronized. The frontend needs a coordinated conversion before the
  remaining collections can be read/written remotely.
- The JSON export is preserved separately as sole-studio-data.json.

Before using:
1. Back up the Supabase project and the current website folder.
2. Run SUPABASE_SETUP.sql in Supabase SQL Editor.
3. Verify the final query shows quandepzaivaio@gmail.com with role=admin.
4. Do not expose a service_role or secret key in app.js.
5. Do not delete localStorage or the JSON export until a tested import and
   multi-device verification has been completed.

Auth migration caveat:
Supabase Auth passwords cannot be reconstructed from the legacy app's custom
hash values. Existing users must set/reset passwords through Supabase Auth.
The old users array must not be copied into profiles with password fields.
