V69.11 Cloud Guard 3 — development package, NOT production ready.
Adds a disabled-by-default game-only backup module and additive SQL with owner RLS.
No actual Supabase change, no restore, no reset, no account switch. Existing auth/health sync files must remain untouched.
Do not enable on real accounts until current deployment source, account ownership, all storage keys and RLS have been verified. The module assumes the older daddy-sync.js session/baseline format; that assumption is not verified on production.
SQL must be reviewed and tested on a separate project first. To enable during developer testing only, set window.DADDY_GAME_BACKUP_ENABLED=true in config.js. No change is required for Dad at this stage.
New-device restore, multi-device conflict resolution, seasonal reset/gifts and cinematic are still pending. Existing Gallery & Water 2 assets retained.
