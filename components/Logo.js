import { Car } from "lucide-react";

export default function Logo({ dark = false, size = "md" }) {
  const iconBox =
    size === "lg" ? "w-12 h-12 rounded-2xl" : "w-11 h-11 rounded-xl";
  const textSize = size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} flex items-center justify-center shrink-0 ${
          dark
            ? "bg-white/10 border border-white/15"
            : "bg-navy shadow-sm"
        }`}
      >
        <Car className="w-6 h-6 text-amber" strokeWidth={2.2} />
      </div>
      <span className={`${textSize} font-bold tracking-tight`}>
        <span className={dark ? "text-white" : "text-navy"}>Share</span>
        <span className="text-amber">E</span>
      </span>
    </div>
  );
}
