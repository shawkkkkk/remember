// GENERATED from spec/cue/index.md by vibestack/spec.ts. Do not edit: change the spec and run `pnpm gen`.
//@ backend dafny

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) */
export type Position = "First" | "Second" | "Ask";
/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) */
export interface Board { position: Position; fresh: boolean }

/** One variant per transition in the spec. */
export type Event =
  | { type: "another" }
  | { type: "home" }
  | { type: "replay" }
  | { type: "setToday" }
  | { type: "expire" }
  | { type: "announceVisit" };

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) */
export const initial: Board = { position: "First", fresh: false };

/** Every `always` rule at once. Holds initially and after every transition. @throws {never} */
//@ pure
export function inv(current: Board): boolean {
  return alwaysStaleVisitIsSilent(current);
}

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) @throws {never} */
//@ pure
export function another(s: Board): Board {
  //@ ensures (inv(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s)) ==> stepReplayDoesNotAdvance(s, "another", \result)
  //@ ensures (inv(s)) ==> stepExpiryInvalidates(s, "another", \result)
  return { ...s, position: s.position === "First" ? "Second" : "Ask" };
}

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) @throws {never} */
//@ pure
export function home(s: Board): Board {
  //@ ensures (inv(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s)) ==> stepReplayDoesNotAdvance(s, "home", \result)
  //@ ensures (inv(s)) ==> stepExpiryInvalidates(s, "home", \result)
  return { ...s, position: "First" };
}

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) @throws {never} */
//@ pure
export function sometimesAsk(s: Board): boolean {
  return s.position === "Ask";
}

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) @throws {never} */
//@ pure
export function stepReplayDoesNotAdvance(before: Board, via: string, after: Board): boolean {
  return via !== "replay" || equal_cue(before, after);
}

/** Story: Recover when the first clue does not help / A second clue leads to a human-help suggestion, never a made-up third location (spec/cue/index.md) @throws {never} */
//@ pure
export function replay(s: Board): Board {
  //@ ensures (inv(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s)) ==> stepReplayDoesNotAdvance(s, "replay", \result)
  //@ ensures (inv(s)) ==> stepExpiryInvalidates(s, "replay", \result)
  return s;
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function setToday(s: Board): Board {
  //@ ensures (inv(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s)) ==> stepReplayDoesNotAdvance(s, "setToday", \result)
  //@ ensures (inv(s)) ==> stepExpiryInvalidates(s, "setToday", \result)
  return { ...s, fresh: true };
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function expire(s: Board): Board {
  //@ ensures (inv(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s)) ==> stepReplayDoesNotAdvance(s, "expire", \result)
  //@ ensures (inv(s)) ==> stepExpiryInvalidates(s, "expire", \result)
  return { ...s, fresh: false };
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function canAnnounceVisit(s: Board): boolean {
  return s.fresh;
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function announceVisit(s: Board): Board {
  //@ ensures (inv(s) && canAnnounceVisit(s)) ==> alwaysStaleVisitIsSilent(\result)
  //@ ensures (inv(s) && canAnnounceVisit(s)) ==> stepReplayDoesNotAdvance(s, "announceVisit", \result)
  //@ ensures (inv(s) && canAnnounceVisit(s)) ==> stepExpiryInvalidates(s, "announceVisit", \result)
  return s;
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function alwaysStaleVisitIsSilent(s: Board): boolean {
  return s.fresh || !canAnnounceVisit(s);
}

/** Story: Recover when the first clue does not help / An expired visit must not be spoken as today's plan (spec/cue/index.md) @throws {never} */
//@ pure
export function stepExpiryInvalidates(before: Board, via: string, after: Board): boolean {
  return via !== "expire" || !after.fresh;
}

/** Do the rules allow this event in this state? @throws {never} */
//@ pure
export function enabled(current: Board, event: Event): boolean {
  if (event.type === "another") return true;
  if (event.type === "home") return true;
  if (event.type === "replay") return true;
  if (event.type === "setToday") return true;
  if (event.type === "expire") return true;
  if (event.type === "announceVisit") return canAnnounceVisit(current);
  return false;
}

/** Apply an event. An event the rules do not allow leaves the state unchanged. @throws {never} */
//@ pure
export function step(current: Board, event: Event): Board {
  //@ requires inv(current)
  //@ ensures inv(\result)
  if (event.type === "another") return another(current);
  if (event.type === "home") return home(current);
  if (event.type === "replay") return replay(current);
  if (event.type === "setToday") return setToday(current);
  if (event.type === "expire") return expire(current);
  if (event.type === "announceVisit") return canAnnounceVisit(current) ? announceVisit(current) : current;
  return current;
}

/**
 * Turn an untrusted value into an event, or undefined if it is not one. Use it wherever events enter the program:
 * the proofs assume whole numbers and plain data, and this is what makes that true. The result is a fresh copy
 * with exactly the fields the event has, so nothing the caller keeps can change it afterwards. @throws {never}
 */
//@ skip
export function parseEvent(x: unknown): Event | undefined {
  try {
    if (typeof x !== "object" || x === null || Array.isArray(x)) return undefined;
    const raw = x as Record<string, unknown>;
    const type = Object.hasOwn(raw, "type") ? raw.type : undefined;
    if (type === "another") return { type: "another" };
    if (type === "home") return { type: "home" };
    if (type === "replay") return { type: "replay" };
    if (type === "setToday") return { type: "setToday" };
    if (type === "expire") return { type: "expire" };
    if (type === "announceVisit") return { type: "announceVisit" };
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Turn an untrusted value, such as a state loaded from storage, into a state, or undefined if it is not one. It must
 * have exactly the state's shape (no other fields, whole numbers within their declared bounds, sets that hold nothing
 * twice, prototype-free maps) and satisfy every `always` rule. The result is a fresh copy, so nothing the caller
 * keeps can change it afterwards. @throws {never}
 */
//@ skip
export function parseState(x: unknown): Board | undefined {
  try {
    const parse_Board = (v: unknown): Board | undefined => { if (typeof v !== "object" || v === null || Array.isArray(v)) return undefined; const o0 = v as Record<string, unknown>; if (Object.keys(o0).length !== 2) return undefined; const f0_r0 = Object.hasOwn(o0, "position") ? o0["position"] : undefined; const f0_v0 = (f0_r0 === "First" || f0_r0 === "Second" || f0_r0 === "Ask") ? f0_r0 : undefined; if (f0_v0 === undefined) return undefined; const f0_r1 = Object.hasOwn(o0, "fresh") ? o0["fresh"] : undefined; const f0_v1 = typeof f0_r1 === "boolean" ? f0_r1 : undefined; if (f0_v1 === undefined) return undefined; return { position: f0_v0, fresh: f0_v1 }; };
    const parsed: Board | undefined = parse_Board(x);
    return parsed !== undefined && inv(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/** Proof obligation: the initial state satisfies every `always` rule. */
export function initialHolds(): Board {
  //@ ensures inv(\result)
  return initial;
}

/** Equality by structure, as Quint and the proof compare records, lists, maps and variants (none holds a set). @throws {never} */
export function equal_cue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!equal_cue(a[i], b[i])) return false;
    return true;
  }
  if (Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length
    && keys.every((k) => Object.hasOwn(b, k) && equal_cue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}
