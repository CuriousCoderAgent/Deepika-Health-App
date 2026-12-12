/**
 * What a member's browser may hold of her own document.
 *
 * Her record is one JSON document, and it also carries things that are
 * Deepika's, not hers: her private coach notes, her private notes on each
 * session, and unpublished plan drafts. The interface hides them — "she never
 * sees this" — but hiding a field in the UI while sending it over the wire is
 * not privacy: it is in the network response of anyone who opens developer
 * tools. So the server enforces it.
 *
 *   forMember        what she is sent
 *   acceptFromMember what is kept when she saves
 *
 * The second matters as much as the first. She never receives these fields, so
 * her next save arrives without them — and a naive write would delete
 * Deepika's notes. Anything coach-private is therefore taken only from what is
 * already stored, never from what a member sends.
 *
 * Pure and dependency-free so it can be tested on its own.
 */

import type { MemberDoc } from "./persist";

export function forMember(doc: MemberDoc): MemberDoc {
  const { notes, draftWeekPlans, ...member } = doc.member;
  return {
    ...doc,
    member,
    sessions: (doc.sessions ?? []).map(({ privateNotes, ...session }) => session),
  };
}

export function acceptFromMember(incoming: MemberDoc, existing: MemberDoc | null): MemberDoc {
  const member = keepWearable({ ...incoming.member }, existing);
  // Whatever she sent for these is ignored outright.
  delete member.notes;
  delete member.draftWeekPlans;
  if (existing?.member.notes) member.notes = existing.member.notes;
  if (existing?.member.draftWeekPlans) member.draftWeekPlans = existing.member.draftWeekPlans;

  const stored = new Map((existing?.sessions ?? []).map((s) => [s.id, s]));
  const sessions = (incoming.sessions ?? []).map((s) => {
    const { privateNotes, ...rest } = s;
    const kept = stored.get(s.id)?.privateNotes;
    return kept ? { ...rest, privateNotes: kept } : rest;
  });

  return { ...incoming, member, sessions };
}

/**
 * Data from her watch is written only by the phone's own change
 * (app/api/member/ops, "wearable" and "wearable-off"), which reads the stored
 * record under a lock. A whole-record save — the website's, or Deepika's
 * console's — carries whatever copy that screen loaded, possibly older than
 * the phone's last sync, so it never writes it: what is stored stays.
 */
export function keepWearable<M extends MemberDoc["member"]>(member: M, existing: MemberDoc | null): M {
  const kept = { ...member };
  delete kept.wearable;
  if (existing?.member.wearable) kept.wearable = existing.member.wearable;
  return kept;
}
