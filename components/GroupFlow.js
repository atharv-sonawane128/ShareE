"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Flag,
  Lock,
  MessageSquare,
  Send,
  UserPlus,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import {
  leaveLobby,
  listenLobby,
  listenLobbyMessages,
  markLobbyRead,
  sendLobbyMessage,
  submitReport,
} from "@/lib/lobby";
import { payForLobby } from "@/lib/payment";

export default function GroupFlow({ lobbyId, onLeave, onBack }) {
  const { user, profile } = useAuth();
  const [lobby, setLobby] = useState(null);
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState("found"); // "found" | "checkout" | "chat"
  const [paying, setPaying] = useState(false);
  const [draft, setDraft] = useState("");

  const uid = user?.uid;
  const userName =
    profile?.name || user?.displayName || user?.email?.split("@")[0] || "Buddy";

  useEffect(() => {
    if (!lobbyId) return;
    return listenLobby(lobbyId, (data) => {
      setLobby(data);
    });
  }, [lobbyId]);

  const paidUids = Array.isArray(lobby?.paidUids) ? lobby.paidUids : [];
  const isUnlocked = Boolean(uid && paidUids.includes(uid));

  useEffect(() => {
    if (!lobbyId || !isUnlocked) return;
    return listenLobbyMessages(lobbyId, (msgs) => {
      setMessages(msgs);
    });
  }, [lobbyId, isUnlocked]);

  useEffect(() => {
    if (step === "chat" && lobbyId && uid) {
      markLobbyRead({ lobbyId, uid }).catch(() => {});
    }
  }, [step, lobbyId, uid, messages.length]);

  if (!lobby) {
    return (
      <div className="rounded-3xl bg-surface border border-divider p-8 text-center text-sm text-grey-text">
        Loading lobby...
      </div>
    );
  }

  const members = Array.isArray(lobby.members) ? lobby.members : [];
  const capacity = Number(lobby.capacity || 3);
  const otherMembers = members.filter((m) => m !== uid);
  const departDate = lobby.departAt?.toDate?.();
  const timeLabel = departDate
    ? departDate.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Scheduled";
  const endsDate = lobby.endsAt?.toDate?.();
  const endsLabel = endsDate
    ? endsDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";
  const isChatExpired = endsDate ? Date.now() > endsDate.getTime() : false;

  const handlePay = async () => {
    if (!uid) return;
    setPaying(true);
    try {
      await payForLobby({
        lobbyId,
        uid,
        userName,
        userEmail: user?.email,
        userPhone: profile?.phone,
      });
      toast.success("Payment successful! Group unlocked.");
      setStep("found");
    } catch (err) {
      toast.error(err?.message || "Payment failed.");
    } finally {
      setPaying(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !uid || isChatExpired) return;
    const text = draft;
    setDraft("");
    try {
      await sendLobbyMessage({ lobbyId, uid, name: userName, text });
    } catch {
      toast.error("Failed to send message.");
    }
  };

  const handleLeaveGroup = async () => {
    try {
      await leaveLobby({ lobbyId, uid });
      onLeave?.();
    } catch {
      toast.error("Could not leave group.");
    }
  };

  const handleReport = async () => {
    if (!uid || otherMembers.length === 0) {
      toast("No other members to report yet.");
      return;
    }
    const targetUid = otherMembers[0];
    const targetName = lobby.names?.[targetUid] || "Buddy";
    try {
      await submitReport({
        reporterUid: uid,
        reporterName: userName,
        reportedUid: targetUid,
        reportedName: targetName,
        lobbyId,
        reason: "Inappropriate behavior",
      });
      toast.success("Report submitted. Our safety team will review.");
    } catch {
      toast.error("Failed to submit report.");
    }
  };

  if (step === "chat" && isUnlocked) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col h-[100dvh] bg-page-bg md:static md:h-[640px] md:rounded-3xl md:border md:border-divider overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-surface border-b border-divider">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setStep("found")}
              className="w-9 h-9 rounded-full bg-surface-elevated flex items-center justify-center text-ink hover:bg-divider transition-colors shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-full bg-surface-elevated flex items-center justify-center text-lime shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-ink truncate">
                {lobby.from} → {lobby.to}
              </h3>
              <p className="text-[11px] text-grey-text truncate">
                {members.length} in group
                {endsLabel ? ` · open until ${endsLabel}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReport}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 shrink-0"
          >
            <Flag className="w-3.5 h-3.5" />
            Report
          </button>
        </div>

        {/* Safety Banner */}
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-surface border border-divider text-xs text-grey-text leading-relaxed">
          Stay safe: meet in a public place, and never share OTPs or send money
          in chat.
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-grey-text">
              <p className="text-sm font-medium text-ink mb-1">Say hi 👋</p>
              <p className="text-xs">Agree on where to meet.</p>
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.uid === uid;
              const msgTime = m.createdAt?.toDate?.()?.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    isMine ? "items-end" : "items-start"
                  }`}
                >
                  {!isMine && (
                    <span className="text-[10px] text-grey-text mb-0.5 px-1">
                      {m.name}
                    </span>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm font-medium ${
                      isMine
                        ? "rounded-br-sm bg-lime text-[#0E1017]"
                        : "rounded-bl-sm bg-surface border border-divider text-ink"
                    }`}
                  >
                    {m.text}
                  </div>
                  {msgTime && (
                    <span className="text-[10px] text-grey-text mt-1">
                      {msgTime}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-3 bg-surface border-t border-divider flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={draft}
            disabled={isChatExpired}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              isChatExpired ? "Chat window closed" : "Message the group..."
            }
            className="flex-1 h-11 px-4 rounded-full bg-surface-elevated border border-divider text-sm text-ink placeholder:text-grey-text focus:outline-none focus:border-lime disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isChatExpired}
            className="w-11 h-11 rounded-full bg-lime text-[#0E1017] flex items-center justify-center hover:bg-lime-hover transition-colors shrink-0 disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  if (step === "checkout" && !isUnlocked) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStep("found")}
            className="w-10 h-10 rounded-full bg-surface border border-divider flex items-center justify-center text-ink hover:bg-surface-elevated"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs text-grey-text font-medium">Platform fee</p>
            <h2 className="text-3xl font-extrabold text-ink">₹10</h2>
          </div>
        </div>

        <div className="rounded-2xl bg-surface border border-divider p-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-grey-text">From</span>
            <span className="font-semibold text-ink">{lobby.from}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-grey-text">To</span>
            <span className="font-semibold text-ink">{lobby.to}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-grey-text">Leaving</span>
            <span className="font-semibold text-ink">{timeLabel}</span>
          </div>
          <div className="h-px bg-divider" />
          <div className="flex justify-between items-center pt-1">
            <span className="text-grey-text">You pay now</span>
            <span className="text-lg font-bold text-ink">₹10</span>
          </div>
        </div>

        <p className="text-xs text-grey-text leading-relaxed">
          This fee unlocks your matched buddy&apos;s details. ShareE does not
          book any cab, auto or bike.
        </p>

        <button
          type="button"
          disabled={paying}
          onClick={handlePay}
          className="w-full h-14 rounded-full bg-lime text-[#0E1017] font-bold text-base flex items-center justify-center gap-2 hover:bg-lime-hover transition-colors disabled:opacity-70"
        >
          <span>{paying ? "Opening Razorpay..." : "Pay ₹10 & unlock"}</span>
          <Lock className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-grey-text hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to requests</span>
        </button>
      )}
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-extrabold text-ink">
          {isUnlocked
            ? "🎉 You're in!"
            : members.length > 1
            ? "🎉 Group found!"
            : "🔍 Searching for buddies..."}
        </h2>
        <p className="text-sm font-semibold text-lime">
          {members.length} of {capacity} people
        </p>
      </div>

      {/* Member Slots + Trip Summary */}
      <div className="rounded-3xl bg-surface border border-divider p-5 space-y-5">
        <div className="flex items-center justify-center gap-6 flex-wrap">
          {members.map((mUid) => {
            const isMe = mUid === uid;
            const mName = lobby.names?.[mUid] || "Buddy";
            const initial = mName.charAt(0).toUpperCase();
            return (
              <div key={mUid} className="flex flex-col items-center gap-1.5">
                <div
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                    isMe && isUnlocked
                      ? "bg-lime text-[#0E1017]"
                      : isMe
                      ? "bg-surface-elevated border-2 border-lime text-ink"
                      : "bg-surface-elevated border border-divider text-ink"
                  }`}
                >
                  {isMe || isUnlocked ? (
                    initial
                  ) : (
                    <Lock className="w-4 h-4 text-grey-text" />
                  )}
                  {isMe && isUnlocked && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span className="text-xs text-grey-text font-medium">
                  {isMe ? "You" : isUnlocked ? mName : "Locked"}
                </span>
              </div>
            );
          })}

          {Array.from({ length: Math.max(0, capacity - members.length) }).map(
            (_, idx) => (
              <div key={`open-${idx}`} className="flex flex-col items-center gap-1.5">
                <div className="w-12 h-12 rounded-full border border-dashed border-divider flex items-center justify-center text-grey-text">
                  <UserPlus className="w-4 h-4" />
                </div>
                <span className="text-xs text-grey-text">Open</span>
              </div>
            )
          )}
        </div>

        <div className="h-px bg-divider" />

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-grey-text">From</span>
            <span className="font-semibold text-ink">{lobby.from}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-grey-text">To</span>
            <span className="font-semibold text-ink">{lobby.to}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-grey-text">Your time</span>
            <span className="font-semibold text-ink">{timeLabel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-grey-text">Your fee</span>
            <span className="font-semibold text-ink">₹10</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-grey-text text-center leading-relaxed px-2">
        {isUnlocked
          ? "You're in! Each new member pays their own fee and then sees the full chat."
          : "Pay ₹10 to join the group chat. You'll see the whole chat, including messages from before you joined."}
      </p>

      <div className="space-y-3">
        {isUnlocked ? (
          <button
            type="button"
            onClick={() => setStep("chat")}
            className="w-full h-14 rounded-full bg-lime text-[#0E1017] font-bold text-base flex items-center justify-center gap-2 hover:bg-lime-hover transition-colors"
          >
            <span>Open group chat</span>
            <MessageSquare className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep("checkout")}
            className="w-full h-14 rounded-full bg-lime text-[#0E1017] font-bold text-base flex items-center justify-center gap-2 hover:bg-lime-hover transition-colors"
          >
            <span>Pay ₹10 &amp; join chat</span>
            <Lock className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handleLeaveGroup}
          className="w-full py-2 text-sm font-semibold text-red-400 hover:text-red-300 transition-colors"
        >
          Leave group
        </button>
      </div>
    </div>
  );
}
