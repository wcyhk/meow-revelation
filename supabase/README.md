# Player accounts and rankings

The game stays on GitHub Pages. Supabase Auth handles permanent player accounts;
PostgreSQL stores private run history and computes one best run per player per
difficulty. A local guest ID is not an authenticated cloud account.

## Provisioning

The dedicated project is `lndgnnygydivahrywqxa` (Meow Revelation, Tokyo).
The database and both authentication providers are connected. A production Google
OAuth callback, SMTP delivery and numeric email OTP login were verified on
2026-11-20. Google and email login with the same verified email resolve to the
same player account. Both public provider flags are enabled. Guest play, local
history and public leaderboard viewing remain available without signing in.
For later provider changes, enable a flag only after verifying its real callback
or email delivery and verification again.

1. Create the dedicated **Meow Revelation** project in the **Meow Revelation**
   Free organization, in Asia-Pacific. The owner enters the database password.
2. Apply `migrations/202611190001_player_rankings.sql` in the SQL editor or with
   the Supabase migration tooling. The migration creates only the `meow_*`
   application objects; it does not import game test data.
3. Put the project URL and **publishable** key in
   `eclipse/online-config.mjs`. Never put service-role/secret keys, database
   passwords or management tokens in a browser module, repository or screenshot.
4. Set Auth Site URL and allowed redirect URL to
   `https://wcy.hk/meow-revelation/`. Email OTP uses `signInWithOtp` plus
   `verifyOtp`; PKCE magic links are also supported in the same browser.
5. For email codes, include `{{ .Token }}` in the Magic Link email template.
   A minimal body is `<h2>貓貓啟示錄登入驗證碼</h2><p>{{ .Token }}</p>`.
   Configure a real SMTP sender for public/player use. Supabase's default sender
   is restricted to organization-team addresses and is not production delivery:
   https://supabase.com/docs/guides/auth/auth-smtp
   Apply `templates/login-otp.html` to **both Confirm sign up and Magic link or
   OTP**, so first-time and returning players receive a numeric code. The tested
   client uses `verifyOtp` with `type:'email'`. A 60-second resend cooldown prevents
   accidental duplicate requests; the provider's server limits remain authoritative.
6. If Google login is enabled in Supabase Auth with a valid OAuth client,
   set `google:true` in the public config. OAuth client secrets stay in Supabase.
7. Stage runtime files, run `node tools/build-offline.mjs`, archive with
   `git -c core.autocrlf=false archive`, test, then publish the Pages commit.
   Before publishing, run `node tools/cloud-tests/check-config.mjs`; an empty
   placeholder or a privileged secret must fail this deployment check.

## Record rules

- `highest_floor` and `cleared_ms` always describe the same run/checkpoint.
  Death/retreat updates total elapsed time, not the time of its last floor clear.
- Sort by completed floor descending, then time of that floor clear ascending.
  `forest-1` is the gameplay ruleset, separate from cosmetic release versions.
- Every run has a UUID and monotonic revision. Duplicate/stale submissions return
  the accepted revision, and cannot create a second row or downgrade history.
- IndexedDB persists guest/account runs, offline flags and pending revisions.
  Acknowledgements only consume the revision actually accepted. Guest claims
  are permanent; changing accounts cannot claim another player's queue.
- Requests pin the initiating account's JWT so an in-flight upload cannot attach
  a newly signed-in account's token. The server derives ownership from `auth.uid()`.
- Direct table writes are revoked. Only the validated RPC writes run data;
  private history SELECT uses owner-only RLS. Leaderboard RPC exposes names and
  performance data, never email addresses, tokens or detailed private history.
- Invincible/practice runs are not created locally and explicit such flags are
  rejected by the submit RPC. Offline browser telemetry is not tamper-proof;
  basic validation and authentication do not establish cheat-proof gameplay.
- Cross-device play uses an optional private journey checkpoint. Upload begins
  after a player explicitly chooses the device or cloud save in Journey
  Checkpoints. The service stores one checkpoint per account and uses its
  revision to stop two devices from silently overwriting each other. This is
  separate from account gold, unlocks, and leaderboard submissions.

## Verification

Install test dependencies with `npm ci --prefix tools/cloud-tests`.

```
node tools/cloud-tests/test-records.mjs
node tools/cloud-tests/test-database.mjs
node tools/cloud-tests/test-auth-callback.mjs
node tools/cloud-tests/smoke-player.cjs <absolute-deployment-tree>
node tools/cloud-tests/test-live-public.mjs
node tools/cloud-tests/check-mail-dns.mjs
node tools/cloud-tests/smoke-live-rankings.cjs <absolute-deployment-tree>
node tools/smoke-reward-music.cjs <absolute-deployment-tree>
```

The database checks execute the real migration on PGlite/PostgreSQL, with explicit
anon/authenticated roles and RLS checks. The browser test uses the bundled actual
Supabase SDK against a **local-only fake email provider** and PostgreSQL-backed
REST fixture. It sends no real email and creates no production users. It verifies
guest claiming, idempotency, offline cold launch, reconnect uploads, history
isolation, one-best ranking, invincible/practice exclusion and mobile UI.

Production release additionally needs verification against the provisioned
Supabase project's real Auth and RPC endpoints. Fixture success is not a claim
that production email delivery or OAuth has been configured.

The public draft settings for the provider rollout are in `provider-setup.json`;
the exact Resend DNS records are in `dns-records.json`. OAuth consent, restricted
credential creation and credential entry still require the account owner's
confirmation/handoff. Enable each public provider flag only after testing its
real callback (Google) or delivery and verification (email OTP).
