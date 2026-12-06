"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";

export function useActiveRequest(uid) {
  const [activeRequest, setActiveRequest] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [buddyCancelledOpen, setBuddyCancelledOpen] = useState(false);

  const reqUnsubRef = useRef(null);
  const matchUnsubRef = useRef(null);

  const cleanupListeners = useCallback(() => {
    if (reqUnsubRef.current) {
      reqUnsubRef.current();
      reqUnsubRef.current = null;
    }
    if (matchUnsubRef.current) {
      matchUnsubRef.current();
      matchUnsubRef.current = null;
    }
  }, []);

  const listenToMatch = useCallback((matchId) => {
    if (matchUnsubRef.current) {
      matchUnsubRef.current();
      matchUnsubRef.current = null;
    }
    if (!db || !matchId) {
      setActiveMatch(null);
      return;
    }

    matchUnsubRef.current = onSnapshot(
      doc(db, "matches", matchId),
      (snap) => {
        if (snap.exists()) {
          setActiveMatch({ id: snap.id, ...snap.data() });
        } else {
          setActiveMatch(null);
        }
      },
      (err) => {
        console.error("Match listener error:", err);
      }
    );
  }, []);

  const listenToRequest = useCallback(
    (requestId) => {
      if (!db || !requestId) return;

      if (reqUnsubRef.current) {
        reqUnsubRef.current();
        reqUnsubRef.current = null;
      }

      reqUnsubRef.current = onSnapshot(
        doc(db, "requests", requestId),
        (snap) => {
          if (!snap.exists()) {
            cleanupListeners();
            setActiveRequest(null);
            setActiveMatch(null);
            return;
          }

          const data = snap.data();
          const reqObj = { id: snap.id, ...data };

          if (data.status === "cancelled") {
            cleanupListeners();
            setActiveRequest(null);
            setActiveMatch(null);

            if (data.cancelledBy && data.cancelledBy !== uid) {
              setBuddyCancelledOpen(true);
            }
            return;
          }

          setActiveRequest(reqObj);

          if (data.status === "matched" && data.matchId) {
            listenToMatch(data.matchId);
          } else {
            if (matchUnsubRef.current) {
              matchUnsubRef.current();
              matchUnsubRef.current = null;
            }
            setActiveMatch(null);
          }
        },
        (err) => {
          console.error("Request listener error:", err);
          toast.error("Lost live connection to your trip request.");
        }
      );
    },
    [cleanupListeners, listenToMatch, uid]
  );

  // Restore any active request on page load
  useEffect(() => {
    let mounted = true;

    async function restoreActive() {
      if (!db || !uid) {
        if (mounted) {
          setActiveRequest(null);
          setActiveMatch(null);
          setInitializing(false);
        }
        return;
      }

      setInitializing(true);
      try {
        const activeQuery = query(
          collection(db, "requests"),
          where("uid", "==", uid),
          where("active", "==", true),
          limit(1)
        );
        const snap = await getDocs(activeQuery);
        if (!mounted) return;

        if (!snap.empty) {
          const docSnap = snap.docs[0];
          const data = docSnap.data();
          setActiveRequest({ id: docSnap.id, ...data });
          listenToRequest(docSnap.id);
        } else {
          setActiveRequest(null);
          setActiveMatch(null);
        }
      } catch (err) {
        console.error("Failed to restore active request:", err);
        if (mounted) {
          toast.error("Could not load your active trip status.");
        }
      } finally {
        if (mounted) {
          setInitializing(false);
        }
      }
    }

    restoreActive();

    return () => {
      mounted = false;
      cleanupListeners();
    };
  }, [uid, listenToRequest, cleanupListeners]);

  const dismissBuddyCancelled = useCallback(() => {
    setBuddyCancelledOpen(false);
  }, []);

  return {
    activeRequest,
    activeMatch,
    initializing,
    listenToRequest,
    buddyCancelledOpen,
    dismissBuddyCancelled,
  };
}
