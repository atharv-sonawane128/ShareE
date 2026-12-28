"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Navigation, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { leaveLobby, listenUserLobbies } from "@/lib/lobby";
import GroupFlow from "@/components/GroupFlow";

export default function RequestsPage() {
  const { user } = useAuth();
  const [lobbies, setLobbies] = useState([]);
  const [selectedLobbyId, setSelectedLobbyId] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;
    return listenUserLobbies(user.uid, (all) => {
      const now = Date.now();
      const active = all.filter((l) => {
        const endsMs = l.endsAt?.toMillis?.() ?? Infinity;
        return l.status !== "closed" && endsMs > now;
      });
      setLobbies(active);
    });
  }, [user?.uid]);

  const handleCancel = async (lobbyId) => {
    try {
      await leaveLobby({ lobbyId, uid: user?.uid });
      toast.success("Left lobby.");
    } catch {
      toast.error("Could not leave lobby.");
    }
  };

  if (selectedLobbyId) {
    return (
      <div className="max-w-md md:max-w-xl mx-auto px-4 pt-5 pb-28 md:pb-12">
        <GroupFlow
          lobbyId={selectedLobbyId}
          onBack={() => setSelectedLobbyId(null)}
          onLeave={() => {
            setSelectedLobbyId(null);
            toast("Left the group.");
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-28 md:pb-12 space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Your Requests</h1>
        <p className="text-xs text-grey-text mt-0.5">
          Active buddy searches and open lobbies
        </p>
      </div>

      {lobbies.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-divider p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-ink">No active requests</p>
          <p className="text-xs text-grey-text">
            Start a new search on Home to find cab-share buddies.
          </p>
          <Link
            href="/home/"
            className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-lime text-[#0E1017] text-sm font-bold hover:bg-lime-hover transition-colors"
          >
            Find a buddy
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lobbies.map((lobby) => {
            const membersCount = Array.isArray(lobby.members)
              ? lobby.members.length
              : 1;
            const isMatched = membersCount > 1;
            const timeLabel = lobby.departAt?.toDate?.()?.toLocaleString([], {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            });

            return (
              <div
                key={lobby.id}
                onClick={() => setSelectedLobbyId(lobby.id)}
                className="cursor-pointer rounded-3xl bg-surface border border-divider p-4 space-y-4 hover:border-lime/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime/15 text-lime text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-lime animate-pulse" />
                    {isMatched ? "Matched" : "Searching"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-grey-text font-medium">
                    <Users className="w-3.5 h-3.5" />
                    {membersCount} / {lobby.capacity || 3}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2.5 text-ink font-semibold">
                    <Navigation className="w-4 h-4 text-lime shrink-0" />
                    <span>{lobby.from}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-ink font-semibold">
                    <MapPin className="w-4 h-4 text-lime shrink-0" />
                    <span>{lobby.to}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-divider">
                  <span className="inline-flex items-center gap-1.5 text-xs text-grey-text">
                    <Clock className="w-3.5 h-3.5" />
                    {timeLabel || "Scheduled"}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCancel(lobby.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Leave
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

