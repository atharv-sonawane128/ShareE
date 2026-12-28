import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "./firebase";
import { PLATFORM_FEE_PAISE } from "./lobby";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Full Razorpay payment flow matching ShareE Cloud Functions:
 * 1. Reuse or create `paymentOrders` doc
 * 2. Call `razorpayCreateOrder`
 * 3. Open Razorpay Standard Checkout JS
 * 4. Call `razorpayVerifyPayment`
 * 5. Unlock lobby chat by adding `uid` to `paidUids` & `payments.{uid}`
 */
export async function payForLobby({
  lobbyId,
  uid,
  userName,
  userEmail,
  userPhone,
}) {
  if (!db || !functions) {
    throw new Error("Firebase is not configured.");
  }
  if (!lobbyId || !uid) {
    throw new Error("Missing lobby or user information.");
  }

  const amountPaise = PLATFORM_FEE_PAISE;

  // 1. Check for existing `created` order
  const existingQ = query(
    collection(db, "paymentOrders"),
    where("lobbyId", "==", lobbyId),
    where("uid", "==", uid),
    where("status", "==", "created")
  );
  const existingSnap = await getDocs(existingQ);
  let orderRefId = null;

  existingSnap.forEach((d) => {
    if (!orderRefId && d.data()?.amount === amountPaise) {
      orderRefId = d.id;
    }
  });

  if (!orderRefId) {
    const newOrderDoc = await addDoc(collection(db, "paymentOrders"), {
      uid,
      lobbyId,
      amount: amountPaise,
      currency: "INR",
      status: "created",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    orderRefId = newOrderDoc.id;
  }

  // 2. Call razorpayCreateOrder Cloud Function
  const createOrderFn = httpsCallable(functions, "razorpayCreateOrder");
  const { data: orderData } = await createOrderFn({
    lobbyId,
    amountPaise,
    orderRef: orderRefId,
  });

  const { orderId, keyId, amount } = orderData;

  // 3. Load Razorpay Checkout JS
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    throw new Error("Failed to load Razorpay Checkout. Check your connection.");
  }

  // 4. Open Razorpay Checkout & verify on success
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: keyId,
      amount: amount || amountPaise,
      currency: "INR",
      name: "ShareE",
      description: "Platform fee to unlock group chat",
      order_id: orderId,
      prefill: {
        name: userName || "",
        email: userEmail || "",
        contact: userPhone || "",
      },
      theme: {
        color: "#D4F639",
      },
      handler: async (response) => {
        try {
          const verifyFn = httpsCallable(functions, "razorpayVerifyPayment");
          const { data: verifyRes } = await verifyFn({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });

          if (!verifyRes?.ok) {
            throw new Error("Payment verification failed.");
          }

          await updateDoc(doc(db, "lobbies", lobbyId), {
            paidUids: arrayUnion(uid),
            [`payments.${uid}`]: {
              paymentId: response.razorpay_payment_id,
              at: serverTimestamp(),
            },
          });

          resolve({
            ok: true,
            paymentId: response.razorpay_payment_id,
          });
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => {
          reject(new Error("Payment cancelled."));
        },
      },
    });

    rzp.open();
  });
}
