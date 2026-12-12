/**
 * Durable storage.
 *
 * Two documents per row, one row per account: a member's own record and
 * history, or Deepika's practice-level settings. Plain Postgres over
 * a connection string, so this runs on Supabase, Neon, Railway or anything
 * else that speaks the protocol — no vendor SDK, nothing to migrate off.
 *
 * Without one, every function here reports "not configured" and the app falls
 * back to browser storage. That is not a degraded mode by accident:
 * it is what lets the prototype keep being a prototype, deployable with no
 * infrastructure at all, right up until the moment real people need their data
 * to survive changing phones.
 *
 * Server only. Never import this from a client component — it would pull the
 * connection string into the browser bundle.
 */

import { Pool } from "pg";
import type { StoredAccount } from "./accounts";
import type { CoachDoc, MemberDoc } from "./persist";
import { seedCoachDoc, seedMemberDocs } from "./persist";

const BOOTSTRAP_KEY = "demo_cohort";
const BOOTSTRAP_VERSION = "1";

/**
 * The connection string, under whichever name the provider used.
 *
 * Vercel's Storage tab provisions a database and injects the variables for
 * you, which is the path most people take — but the name depends on which
 * provider is behind it: Neon writes `DATABASE_URL`, Supabase and the older
 * Vercel Postgres write `POSTGRES_URL`. Both are the pooled connection, which
 * is the one this wants. Reading only the first name would leave someone
 * staring at a correctly provisioned database and an app that says storage is
 * not configured.
 */
function connectionString(): string | undefined {
  return process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || undefined;
}

export function isConfigured(): boolean {
  return Boolean(connectionString());
}

/**
 * Managed Postgres (Supabase, Neon, Railway) presents certificates this
 * runtime has no root for, so the chain goes unverified while the connection
 * itself stays encrypted — the standard posture for those providers. A local
 * database usually speaks no TLS at all, and asking for it there fails the
 * connection outright, so honour what the URL says.
 */
function sslOption(): false | { rejectUnauthorized: boolean } {
  const url = connectionString() ?? "";
  if (/[?&]sslmode=disable/.test(url)) return false;
  try {
    const host = new URL(url).hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") return false;
  } catch {
    /* unparseable URL — let pg produce the real error */
  }
  return { rejectUnauthorized: false };
}

/**
 * One pool per process, reused across invocations.
 *
 * Serverless functions are frozen and thawed rather than torn down, so a
 * module-level pool survives between requests and a new connection is not paid
 * for on every call. Keep it small — many concurrent instances each holding a
 * handful of connections is how a free-tier database runs out of them. Point
 * the connection string at a pooled endpoint (Supabase's pooler, Neon's
 * -pooler host) and this stays comfortable. Vercel's own Storage integrations
 * inject the pooled one by default.
 */
let pool: Pool | null = null;
function db(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: connectionString(),
      max: 3,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: sslOption(),
    });
    pool.on("error", () => {
      /* an idle client dropped; the pool replaces it on the next query */
    });
  }
  return pool;
}

let ready: Promise<void> | null = null;

/**
 * Creates the schema and, on a genuinely empty database, writes the demo
 * cohort. Runs at most once per process; every entry point awaits it.
 */
export function ensureReady(): Promise<void> {
  if (!ready) {
    ready = init().catch((err) => {
      // Clear the cache so the next request retries, rather than every later
      // call inheriting one transient failure at cold start.
      ready = null;
      throw err;
    });
  }
  return ready;
}

/* Postgres runs several statements sent together as one transaction, so a
   lock taken at the top of such a batch is held to its end. Two servers
   starting at the same moment then take turns: without it, both can find a
   table missing and both try to create it, and "if not exists" does not save
   the second one — it fails, on a fresh database, for whoever asked first. */
const SCHEMA_LOCK = "select pg_advisory_xact_lock(724310);";

async function init(): Promise<void> {
  const c = db();
  await c.query(`
    ${SCHEMA_LOCK}
    create table if not exists member_state (
      user_id    text primary key,
      name       text not null default '',
      doc        jsonb not null,
      updated_at timestamptz not null default now()
    );
    create table if not exists coach_state (
      user_id    text primary key,
      doc        jsonb not null,
      updated_at timestamptz not null default now()
    );
    create table if not exists app_meta (
      key   text primary key,
      value text not null
    );
    create table if not exists account (
      user_id       text primary key,
      name          text not null,
      password_hash text not null,
      created_at    timestamptz not null default now()
    );
    -- Tombstones. A member whose login comes from the MEMBERS environment
    -- variable cannot have her credential deleted from here — it lives in the
    -- deployment config. Deleting her data while leaving her able to sign
    -- straight back in to a fresh empty account would not be a deletion at
    -- all, so the username is recorded here and login refuses it. Only the
    -- username is kept; nothing about her, and nothing that could rebuild her
    -- record.
    create table if not exists deleted_account (
      user_id    text primary key,
      deleted_at timestamptz not null default now()
    );
    -- Check-in reminders, one row per device she turned them on for. Only
    -- what a push service needs to reach that browser, and which part of the
    -- day she chose; nothing about her health. See lib/reminders.ts.
    create table if not exists push_subscription (
      endpoint     text primary key,
      user_id      text not null,
      p256dh       text not null,
      auth         text not null,
      slot         text not null default 'evening',
      created_at   timestamptz not null default now(),
      last_sent_on date
    );
    create index if not exists push_subscription_user on push_subscription (user_id);
  `);

  await migrate(c);

  // The marker, not a row count, decides whether to seed. Counting would
  // resurrect the demo cohort the day Deepika deletes it, which is exactly
  // what she would be doing on purpose before real members arrive.
  const marked = await c.query("select 1 from app_meta where key = $1", [BOOTSTRAP_KEY]);
  if (marked.rowCount) return;

  // The six fictional members are a demonstration, and a real deployment should
  // not begin by putting them in Deepika's console beside the women she is
  // actually coaching. Seeding is therefore opt-in. It used to be automatic,
  // which meant removing them with SQL before the first real member arrived.
  if (process.env.SEED_DEMO_COHORT !== "1") return;

  for (const doc of seedMemberDocs()) {
    await c.query(
      `insert into member_state (user_id, name, doc) values ($1, $2, $3)
       on conflict (user_id) do nothing`,
      [doc.member.id, doc.member.name, JSON.stringify(doc)]
    );
  }
  await c.query(
    `insert into coach_state (user_id, doc) values ($1, $2)
     on conflict (user_id) do nothing`,
    ["deepika", JSON.stringify(seedCoachDoc())]
  );
  await c.query(
    `insert into app_meta (key, value) values ($1, $2) on conflict (key) do nothing`,
    [BOOTSTRAP_KEY, BOOTSTRAP_VERSION]
  );
}

/**
 * Changes to tables that already exist somewhere.
 *
 * `create table if not exists` does nothing to a table a deployment already
 * has, so a new column needs saying separately. Each change runs once per
 * database — a row in app_meta records it — and is written so that running it
 * twice would do no harm anyway. It takes the same lock as the tables above,
 * for the same reason.
 */
const MIGRATIONS: [name: string, sql: string][] = [
  [
    // Signing in with Google (lib/google.ts). An account made that way has no
    // password, so the column may now be empty; google_sub is Google's id for
    // her account, and no two accounts here may share one.
    "account_google",
    `alter table account alter column password_hash drop not null;
     alter table account add column if not exists google_sub text;
     alter table account add column if not exists email text;
     create unique index if not exists account_google_sub on account (google_sub) where google_sub is not null;`,
  ],
  [
    // Sign in with Apple on the phone app (lib/appSignIn.ts). apple_sub is
    // Apple's id for the person, unique like google_sub. apple_email is the
    // address Apple gave, often a private relay one, kept apart from the
    // Google address. apple_refresh is the token that lets the server revoke
    // Apple's grant when the account is deleted; it is only kept once the
    // Apple key is set.
    "account_apple",
    `alter table account add column if not exists apple_sub text;
     alter table account add column if not exists apple_email text;
     alter table account add column if not exists apple_refresh text;
     create unique index if not exists account_apple_sub on account (apple_sub) where apple_sub is not null;`,
  ],
];

async function migrate(c: Pool): Promise<void> {
  for (const [name, sql] of MIGRATIONS) {
    const key = `migration:${name}`;
    const done = await c.query("select 1 from app_meta where key = $1", [key]);
    if (done.rowCount) continue;
    await c.query(
      `${SCHEMA_LOCK}
       ${sql}
       insert into app_meta (key, value) values ('${key}', '1') on conflict (key) do nothing;`
    );
  }
}

export async function readMemberDoc(userId: string): Promise<MemberDoc | null> {
  await ensureReady();
  const r = await db().query("select doc from member_state where user_id = $1", [userId]);
  return r.rows[0]?.doc ?? null;
}

export async function readAllMemberDocs(): Promise<MemberDoc[]> {
  await ensureReady();
  const r = await db().query("select doc from member_state order by name asc");
  return r.rows.map((row) => row.doc as MemberDoc);
}

export async function writeMemberDoc(userId: string, doc: MemberDoc): Promise<void> {
  await ensureReady();
  await db().query(
    `insert into member_state (user_id, name, doc, updated_at)
     values ($1, $2, $3, now())
     on conflict (user_id) do update
       set name = excluded.name, doc = excluded.doc, updated_at = now()`,
    [userId, doc.member?.name ?? "", JSON.stringify(doc)]
  );
}

/**
 * Read a member's document, change it, and write it back, with her row locked
 * in between, so two changes arriving at once cannot lose one of them. The
 * phone app's changes come through here (app/api/member/ops). A PUT from the
 * website still writes the whole document unlocked; see ADR-002 for moving the
 * website onto the same path.
 */
export async function updateMemberDoc(
  userId: string,
  change: (doc: MemberDoc | null) => MemberDoc
): Promise<MemberDoc> {
  await ensureReady();
  const client = await db().connect();
  try {
    await client.query("begin");
    const r = await client.query("select doc from member_state where user_id = $1 for update", [userId]);
    const next = change(r.rows[0]?.doc ?? null);
    await client.query(
      `insert into member_state (user_id, name, doc, updated_at)
       values ($1, $2, $3, now())
       on conflict (user_id) do update
         set name = excluded.name, doc = excluded.doc, updated_at = now()`,
      [userId, next.member?.name ?? "", JSON.stringify(next)]
    );
    await client.query("commit");
    return next;
  } catch (err) {
    await client.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export async function readCoachDoc(userId: string): Promise<CoachDoc | null> {
  await ensureReady();
  const r = await db().query("select doc from coach_state where user_id = $1", [userId]);
  return r.rows[0]?.doc ?? null;
}

export async function writeCoachDoc(userId: string, doc: CoachDoc): Promise<void> {
  await ensureReady();
  await db().query(
    `insert into coach_state (user_id, doc, updated_at)
     values ($1, $2, now())
     on conflict (user_id) do update set doc = excluded.doc, updated_at = now()`,
    [userId, JSON.stringify(doc)]
  );
}

/* ------------------------------------------------------------------ */
/* Self-created accounts. See lib/accounts.ts — passwords are hashed    */
/* before they get here and this module never sees a plaintext one.     */
/* ------------------------------------------------------------------ */

const ACCOUNT_COLUMNS = "user_id, name, password_hash, google_sub, email, apple_sub, apple_email";

function toAccount(row: any): StoredAccount | null {
  if (!row) return null;
  return {
    userId: row.user_id,
    name: row.name,
    hash: row.password_hash ?? null,
    googleSub: row.google_sub ?? null,
    email: row.email ?? null,
    appleSub: row.apple_sub ?? null,
    appleEmail: row.apple_email ?? null,
  };
}

export async function readAccount(userId: string): Promise<StoredAccount | null> {
  await ensureReady();
  const r = await db().query(`select ${ACCOUNT_COLUMNS} from account where user_id = $1`, [userId]);
  return toAccount(r.rows[0]);
}

/** The account a Google account is connected to, if any. */
export async function readAccountByGoogle(googleSub: string): Promise<StoredAccount | null> {
  await ensureReady();
  const r = await db().query(`select ${ACCOUNT_COLUMNS} from account where google_sub = $1`, [googleSub]);
  return toAccount(r.rows[0]);
}

/** The account Sign in with Apple opens, if any. Matched by Apple's id, never by email. */
export async function readAccountByApple(appleSub: string): Promise<StoredAccount | null> {
  await ensureReady();
  const r = await db().query(`select ${ACCOUNT_COLUMNS} from account where apple_sub = $1`, [appleSub]);
  return toAccount(r.rows[0]);
}

/** Keeps the token for revoking Apple's grant later. Never read back by any screen. */
export async function saveAppleRefresh(userId: string, refreshToken: string): Promise<void> {
  await ensureReady();
  await db().query("update account set apple_refresh = $2 where user_id = $1", [userId, refreshToken]);
}

/** The token for revoking Apple's grant, read once, just before the account is deleted. */
export async function readAppleRefresh(userId: string): Promise<string | null> {
  await ensureReady();
  const r = await db().query("select apple_refresh from account where user_id = $1", [userId]);
  return r.rows[0]?.apple_refresh ?? null;
}

/**
 * Connects a Google account to an existing account here.
 *
 * "in-use" when that Google account already opens a different one: one Google
 * account must only ever lead to one place, or signing in with it would be a
 * coin toss. The unique index is what enforces it; the check is what lets
 * this say so politely.
 */
export async function linkGoogle(
  userId: string,
  googleSub: string,
  email: string
): Promise<"ok" | "in-use" | "none"> {
  await ensureReady();
  try {
    const r = await db().query(
      `update account set google_sub = $2, email = $3
        where user_id = $1
          and not exists (select 1 from account where google_sub = $2 and user_id <> $1)`,
      [userId, googleSub, email]
    );
    if ((r.rowCount ?? 0) > 0) return "ok";
    return (await readAccount(userId)) ? "in-use" : "none";
  } catch (err: any) {
    if (err?.code === "23505") return "in-use";
    throw err;
  }
}

/**
 * Disconnects Google — only from an account that has a password. Taking the
 * only way in off an account is a way of losing it.
 */
export async function unlinkGoogle(userId: string): Promise<boolean> {
  await ensureReady();
  const r = await db().query(
    "update account set google_sub = null, email = null where user_id = $1 and password_hash is not null",
    [userId]
  );
  return (r.rowCount ?? 0) > 0;
}

/**
 * Insert only — never an upsert. Two people picking the same username at the
 * same moment must end with one account and one clear failure, not with the
 * second silently taking over the first one's row.
 *
 * Returns false when the name was already taken — or, for an account made by
 * signing in with Google, when that Google account already has one.
 */
export async function writeAccount(a: StoredAccount): Promise<boolean> {
  await ensureReady();
  const r = await db().query(
    `insert into account (user_id, name, password_hash, google_sub, email, apple_sub, apple_email)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict do nothing`,
    [a.userId, a.name, a.hash, a.googleSub ?? null, a.email ?? null, a.appleSub ?? null, a.appleEmail ?? null]
  );
  return (r.rowCount ?? 0) > 0;
}

/** Everyone who signed themselves up, for Deepika's roster. */
export async function readAccountNames(): Promise<{ userId: string; name: string }[]> {
  await ensureReady();
  const r = await db().query("select user_id, name from account order by created_at asc");
  return r.rows.map((row) => ({ userId: row.user_id, name: row.name }));
}

/* ------------------------------------------------------------------ */
/* Deletion. See app/api/account/route.ts for who is allowed to do it.  */
/* ------------------------------------------------------------------ */

/**
 * Removes a member's record, her history, and her credential.
 *
 * One transaction, so this cannot half-succeed and leave a login that opens
 * an empty account, or an orphaned pile of health data with no owner. The
 * tombstone goes in last and is the only thing that survives.
 */
export async function deleteMemberAccount(userId: string): Promise<void> {
  await ensureReady();
  const client = await db().connect();
  try {
    await client.query("begin");
    await client.query("delete from member_state where user_id = $1", [userId]);
    await client.query("delete from account where user_id = $1", [userId]);
    await client.query("delete from push_subscription where user_id = $1", [userId]);
    await client.query(
      `insert into deleted_account (user_id) values ($1)
       on conflict (user_id) do update set deleted_at = now()`,
      [userId]
    );
    await client.query("commit");
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** True once a username has been deleted. Checked at login. */
export async function isDeletedAccount(userId: string): Promise<boolean> {
  await ensureReady();
  const r = await db().query("select 1 from deleted_account where user_id = $1", [userId]);
  return (r.rowCount ?? 0) > 0;
}

/**
 * Frees a username again — for the case where someone deletes an account and
 * later wants back in under the same name. Not wired to any UI; it is a
 * deliberate, manual act.
 */
export async function restoreDeletedUsername(userId: string): Promise<void> {
  await ensureReady();
  await db().query("delete from deleted_account where user_id = $1", [userId]);
}

/** Replaces a self-created account's password hash. Hashing happens in
 *  lib/accounts.ts; this module never sees a plaintext password. */
export async function updateAccountHash(userId: string, hash: string): Promise<boolean> {
  await ensureReady();
  const r = await db().query("update account set password_hash = $2 where user_id = $1", [
    userId,
    hash,
  ]);
  return (r.rowCount ?? 0) > 0;
}

/**
 * Removes the fictional sample members, and only them.
 *
 * Deepika does this from her console when the pilot becomes real. It is limited
 * to the ids passed in — the seeded cohort — so it can never touch a real
 * member, and it leaves the bootstrap marker alone so they are not seeded again.
 */
export async function deleteSampleMembers(ids: string[]): Promise<number> {
  await ensureReady();
  const r = await db().query(
    // `not in account` is belt and braces: sample ids are reserved and cannot be
    // signed up, but if one ever did hold a real login its data must survive.
    `delete from member_state
      where user_id = any($1::text[])
        and user_id not in (select user_id from account)`,
    [ids]
  );
  return r.rowCount ?? 0;
}

/* ------------------------------------------------------------ app settings */

export async function readMeta(key: string): Promise<string | null> {
  await ensureReady();
  const r = await db().query("select value from app_meta where key = $1", [key]);
  return r.rows[0]?.value ?? null;
}

/** Writes a value unless one is already there; returns whichever is stored.
 *  Two cold starts racing to create the same setting both end up with one. */
export async function writeMetaOnce(key: string, value: string): Promise<string> {
  await ensureReady();
  await db().query(
    "insert into app_meta (key, value) values ($1, $2) on conflict (key) do nothing",
    [key, value]
  );
  return (await readMeta(key)) ?? value;
}

/* ---------------------------------------------------------------- reminders */

export interface PushRow {
  endpoint: string;
  userId: string;
  p256dh: string;
  auth: string;
  slot: string;
  lastSentOn: string | null;
}

/**
 * Saves a device. An endpoint is one browser on one phone; if it was
 * registered to someone else before (a shared phone, a new sign-in), it is
 * hers now. Her chosen time applies to all her devices, so she gets one
 * reminder a day, not one per phone.
 */
export async function savePushSubscription(
  userId: string,
  sub: { endpoint: string; p256dh: string; auth: string },
  slot: string
): Promise<void> {
  await ensureReady();
  await db().query(
    `insert into push_subscription (endpoint, user_id, p256dh, auth, slot)
       values ($1, $2, $3, $4, $5)
     on conflict (endpoint) do update
       set last_sent_on = case when push_subscription.user_id = excluded.user_id
                               then push_subscription.last_sent_on end,
           user_id = excluded.user_id, p256dh = excluded.p256dh,
           auth = excluded.auth, slot = excluded.slot`,
    [sub.endpoint, userId, sub.p256dh, sub.auth, slot]
  );
  await db().query("update push_subscription set slot = $2 where user_id = $1", [userId, slot]);
}

export async function pushStatusFor(userId: string): Promise<{ devices: number; slot: string | null }> {
  await ensureReady();
  const r = await db().query(
    "select count(*)::int as n, max(slot) as slot from push_subscription where user_id = $1",
    [userId]
  );
  return { devices: r.rows[0]?.n ?? 0, slot: r.rows[0]?.slot ?? null };
}

export async function hasPushEndpoint(userId: string, endpoint: string): Promise<boolean> {
  await ensureReady();
  const r = await db().query("select 1 from push_subscription where user_id = $1 and endpoint = $2", [userId, endpoint]);
  return (r.rowCount ?? 0) > 0;
}

/** One device, or — with no endpoint — every device of hers. */
export async function deletePushSubscriptions(userId: string, endpoint?: string): Promise<void> {
  await ensureReady();
  if (endpoint) {
    await db().query("delete from push_subscription where user_id = $1 and endpoint = $2", [userId, endpoint]);
  } else {
    await db().query("delete from push_subscription where user_id = $1", [userId]);
  }
}

/** A push service said the device is gone for good. */
export async function dropPushEndpoint(endpoint: string): Promise<void> {
  await ensureReady();
  await db().query("delete from push_subscription where endpoint = $1", [endpoint]);
}

export async function pushSubscriptionsFor(slot: string): Promise<PushRow[]> {
  await ensureReady();
  const r = await db().query(
    `select endpoint, user_id, p256dh, auth, slot, to_char(last_sent_on, 'YYYY-MM-DD') as last_sent_on
       from push_subscription where slot = $1`,
    [slot]
  );
  return r.rows.map((x) => ({
    endpoint: x.endpoint,
    userId: x.user_id,
    p256dh: x.p256dh,
    auth: x.auth,
    slot: x.slot,
    lastSentOn: x.last_sent_on ?? null,
  }));
}

export async function markPushSent(userId: string, day: string): Promise<void> {
  await ensureReady();
  await db().query("update push_subscription set last_sent_on = $2::date where user_id = $1", [userId, day]);
}
