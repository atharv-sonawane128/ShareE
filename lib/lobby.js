import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export const MATCH_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const CHAT_GRACE_MS = 3 * 60 * 60 * 1000; // 3 hours
export const PLATFORM_FEE_INR = 10;
export const PLATFORM_FEE_PAISE = 1000;

export function normalizeRouteKey(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export async function findOrCreateLobby({
  uid,
  name,
  from,
  to,
  departAt,
  maxPeople,
}) {
  if (!db) throw new Error("Firebase is not configured.");
  if (!uid) throw new Error("User not signed in.");

  const fromKey = normalizeRouteKey(from);
  const toKey = normalizeRouteKey(to);
  const targetMs = departAt.getTime();
  const nowMs = Date.now();

  const q = query(
    collection(db, "lobbies"),
    where("status", "==", "open"),
    where("fromKey", "==", fromKey),
    where("toKey", "==", toKey)
  );

  const snap = await getDocs(q);
  const candidates = [];

  snap.forEach((d) => {
    const data = d.data();
    const members = Array.isArray(data.members) ? data.members : [];
    const capacity = Number(data.capacity || 0);
    const candDepartMs = data.departAt?.toMillis?.() ?? 0;

    if (members.includes(uid)) return;
    if (members.length >= capacity) return;
    if (capacity > maxPeople) return;
    if (candDepartMs <= nowMs) return;
    if (Math.abs(candDepartMs - targetMs) > MATCH_WINDOW_MS) return;

    candidates.push({
      id: d.id,
      membersCount: members.length,
      diffMs: Math.abs(candDepartMs - targetMs),
    });
  });

  // Sort by fullest lobby first, then closest departure time
  candidates.sort((a, b) => {
    if (b.membersCount !== a.membersCount) {
      return b.membersCount - a.membersCount;
    }
    return a.diffMs - b.diffMs;
  });

  // Try joining best candidate atomically
  for (const cand of candidates) {
    const lobbyRef = doc(db, "lobbies", cand.id);
    try {
      const joinedId = await runTransaction(db, async (tx) => {
        const docSnap = await tx.get(lobbyRef);
        if (!docSnap.exists()) return null;
        const data = docSnap.data();
        if (data.status !== "open") return null;

        const members = Array.isArray(data.members) ? data.members : [];
        const capacity = Number(data.capacity || 0);
        if (members.includes(uid) || members.length >= capacity) return null;

        const newCount = members.length + 1;
        tx.update(lobbyRef, {
          members: arrayUnion(uid),
          memberCount: newCount,
          status: newCount >= capacity ? "full" : "open",
          [`names.${uid}`]: name || "Buddy",
          [`times.${uid}`]: Timestamp.fromDate(departAt),
        });
        return cand.id;
      });

      if (joinedId) {
        return { lobbyId: joinedId, matched: true };
      }
    } catch {
      // Try next candidate
    }
  }

  // No match found: create a new lobby
  const endsAtDate = new Date(targetMs + MATCH_WINDOW_MS + CHAT_GRACE_MS);
  const newLobbyRef = await addDoc(collection(db, "lobbies"), {
    members: [uid],
    memberCount: 1,
    capacity: maxPeople,
    status: "open",
    from,
    fromKey,
    to,
    toKey,
    departAt: Timestamp.fromDate(departAt),
    endsAt: Timestamp.fromDate(endsAtDate),
    names: { [uid]: name || "Buddy" },
    times: { [uid]: Timestamp.fromDate(departAt) },
    paidUids: [],
    payments: {},
    createdBy: uid,
    createdAt: serverTimestamp(),
  });

  return { lobbyId: newLobbyRef.id, matched: false };
}

export async function leaveLobby({ lobbyId, uid }) {
  if (!db || !lobbyId || !uid) return;
  const lobbyRef = doc(db, "lobbies", lobbyId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(lobbyRef);
    if (!snap.exists()) return;
    const data = snap.data();
    const members = Array.isArray(data.members) ? data.members : [];
    if (!members.includes(uid)) return;

    const remaining = members.filter((m) => m !== uid);
    tx.update(lobbyRef, {
      members: arrayRemove(uid),
      memberCount: remaining.length,
      status: remaining.length === 0 ? "closed" : "open",
    });
  });
}

export function listenUserLobbies(uid, callback) {
  if (!db || !uid) return () => {};
  const q = query(
    collection(db, "lobbies"),
    where("members", "array-contains", uid)
  );
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => {
      const aMs = a.createdAt?.toMillis?.() ?? 0;
      const bMs = b.createdAt?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
    callback(list);
  });
}

export function listenLobby(lobbyId, callback) {
  if (!db || !lobbyId) return () => {};
  return onSnapshot(doc(db, "lobbies", lobbyId), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

export function listenLobbyMessages(lobbyId, callback) {
  if (!db || !lobbyId) return () => {};
  const q = query(
    collection(db, "lobbies", lobbyId, "messages"),
    orderBy("createdAt", "desc"),
    limit(300)
  );
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse();
    callback(msgs);
  });
}

export async function sendLobbyMessage({ lobbyId, uid, name, text }) {
  if (!db || !lobbyId || !uid || !text.trim()) return;
  const trimmed = text.trim();
  await addDoc(collection(db, "lobbies", lobbyId, "messages"), {
    uid,
    name: name || "Buddy",
    text: trimmed,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, "lobbies", lobbyId), {
    lastMsg: trimmed,
    lastMsgUid: uid,
    lastMsgName: name || "Buddy",
    lastMsgAt: serverTimestamp(),
  });
}

export async function markLobbyRead({ lobbyId, uid }) {
  if (!db || !lobbyId || !uid) return;
  await updateDoc(doc(db, "lobbies", lobbyId), {
    [`lastRead.${uid}`]: serverTimestamp(),
  });
}

export async function submitReport({
  reporterUid,
  reporterName,
  reportedUid,
  reportedName,
  lobbyId,
  reason,
  details = "",
}) {
  if (!db) throw new Error("Firebase is not configured.");
  await addDoc(collection(db, "reports"), {
    reporterUid,
    reporterName: reporterName || "Buddy",
    reportedUid,
    reportedName: reportedName || "Buddy",
    lobbyId,
    reason,
    details,
    createdAt: serverTimestamp(),
  });
}
