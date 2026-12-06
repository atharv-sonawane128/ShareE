import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Placeholder payment handler structured for future Razorpay integration.
 *
 * Future Razorpay integration plan:
 * 1. Call a Cloud Function to create a Razorpay Order for `matchId` & `uid`.
 * 2. Open `window.Razorpay(options)` checkout with the order_id.
 * 3. Verify signature on the backend Cloud Function, mark `paid[uid] = true`,
 *    and unlock buddy details once both users have paid.
 */
export async function processMatchPayment({ matchId, uid }) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }
  if (!matchId || !uid) {
    throw new Error("Missing match or user information.");
  }

  // Simulated payment delay
  await new Promise((resolve) => setTimeout(resolve, 900));

  const matchRef = doc(db, "matches", matchId);
  await updateDoc(matchRef, {
    [`paid.${uid}`]: true,
  });

  return {
    success: true,
    mode: "placeholder",
  };
}
