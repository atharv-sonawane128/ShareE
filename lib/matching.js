import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

/**
 * Submit a trip request, notify caller immediately with the new requestId so it
 * can attach an onSnapshot listener, then search for an overlapping waiting
 * request and match both via a Firestore transaction.
 */
export async function submitTripRequest(
  { uid, from, to, date, startMin, endMin },
  onRequestCreated
) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  // 1. Create a requests document with status "waiting" and active true.
  const requestRef = await addDoc(collection(db, "requests"), {
    uid,
    from,
    to,
    date,
    startMin,
    endMin,
    status: "waiting",
    active: true,
    createdAt: serverTimestamp(),
  });

  const myRequestId = requestRef.id;

  // 2. Allow caller to attach onSnapshot listener immediately.
  if (typeof onRequestCreated === "function") {
    onRequestCreated(myRequestId);
  }

  // 3. Query waiting requests for the same route and date.
  const candidatesQuery = query(
    collection(db, "requests"),
    where("from", "==", from),
    where("to", "==", to),
    where("date", "==", date),
    where("status", "==", "waiting")
  );

  const snapshot = await getDocs(candidatesQuery);

  for (const candidateDoc of snapshot.docs) {
    // Skip my own request and any request belonging to the same user.
    if (candidateDoc.id === myRequestId) continue;
    const candidate = candidateDoc.data();
    if (!candidate || candidate.uid === uid) continue;

    // Check overlapping time range: max(startA, startB) <= min(endA, endB)
    const matchStart = Math.max(startMin, candidate.startMin);
    const matchEnd = Math.min(endMin, candidate.endMin);

    if (matchStart > matchEnd) continue;

    // 4. Run a Firestore transaction on the first overlap.
    try {
      const matched = await runTransaction(db, async (transaction) => {
        const myRef = doc(db, "requests", myRequestId);
        const otherRef = doc(db, "requests", candidateDoc.id);

        const [mySnap, otherSnap] = await Promise.all([
          transaction.get(myRef),
          transaction.get(otherRef),
        ]);

        if (!mySnap.exists() || !otherSnap.exists()) {
          return false;
        }

        const myData = mySnap.data();
        const otherData = otherSnap.data();

        // Abort if either request is no longer "waiting".
        if (myData.status !== "waiting" || otherData.status !== "waiting") {
          return false;
        }

        const txMatchStart = Math.max(myData.startMin, otherData.startMin);
        const txMatchEnd = Math.min(myData.endMin, otherData.endMin);
        if (txMatchStart > txMatchEnd) {
          return false;
        }

        const matchRef = doc(collection(db, "matches"));
        transaction.set(matchRef, {
          users: [myData.uid, otherData.uid],
          requestIds: [myRequestId, candidateDoc.id],
          from: myData.from,
          to: myData.to,
          date: myData.date,
          matchStart: txMatchStart,
          matchEnd: txMatchEnd,
          paid: {
            [myData.uid]: false,
            [otherData.uid]: false,
          },
          status: "awaiting_payment",
          createdAt: serverTimestamp(),
        });

        transaction.update(myRef, {
          status: "matched",
          matchId: matchRef.id,
        });

        transaction.update(otherRef, {
          status: "matched",
          matchId: matchRef.id,
        });

        return true;
      });

      if (matched) {
        return myRequestId;
      }
    } catch (err) {
      // If transaction failed due to contention on this candidate, try the next one.
      console.warn("Match transaction aborted, checking next candidate:", err);
    }
  }

  return myRequestId;
}

/**
 * Cancel a waiting or matched trip request using a Firestore transaction.
 * Performs all reads before any writes.
 */
export async function cancelTripRequest({ requestId, uid }) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  await runTransaction(db, async (transaction) => {
    // --- ALL READS FIRST ---
    const myReqRef = doc(db, "requests", requestId);
    const myReqSnap = await transaction.get(myReqRef);

    if (!myReqSnap.exists()) {
      return;
    }

    const myReqData = myReqSnap.data();
    if (myReqData.status === "cancelled") {
      return;
    }

    let matchRef = null;
    let matchSnap = null;
    let otherReqRef = null;
    let otherReqSnap = null;

    if (myReqData.status === "matched" && myReqData.matchId) {
      matchRef = doc(db, "matches", myReqData.matchId);
      matchSnap = await transaction.get(matchRef);

      if (matchSnap.exists()) {
        const matchData = matchSnap.data();
        const requestIds = Array.isArray(matchData.requestIds)
          ? matchData.requestIds
          : [];
        const otherReqId = requestIds.find((id) => id && id !== requestId);
        if (otherReqId) {
          otherReqRef = doc(db, "requests", otherReqId);
          otherReqSnap = await transaction.get(otherReqRef);
        }
      }
    }

    // --- ALL WRITES SECOND ---
    transaction.update(myReqRef, {
      status: "cancelled",
      active: false,
      cancelledBy: uid,
    });

    if (myReqData.status === "matched" && matchSnap && matchSnap.exists()) {
      transaction.update(matchRef, {
        status: "cancelled",
        cancelledBy: uid,
      });

      if (otherReqRef && otherReqSnap && otherReqSnap.exists()) {
        transaction.update(otherReqRef, {
          status: "cancelled",
          active: false,
          cancelledBy: uid,
        });
      }
    }
  });
}
