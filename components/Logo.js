export default function Logo({ dark = false, size = "md" }) {
  const iconBox =
    size === "lg" ? "w-12 h-12 rounded-2xl" : "w-11 h-11 rounded-xl";
  const textSize = size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} overflow-hidden flex items-center justify-center shrink-0 ${
          dark
            ? "border border-[#FAF7EE]/20 shadow-sm"
            : "border border-[#DED6C4] shadow-sm"
        }`}
      >
        <img
          src="/logo.jpg"
          alt="ShareE logo"
          className="w-full h-full object-cover scale-[1.04]"
        />
      </div>
      <span className={`${textSize} font-bold tracking-tight`}>
        <span className={dark ? "text-[#FAF7EE]" : "text-[#123B2D]"}>
          Share
        </span>
        <span className="text-[#E56835]">E</span>
      </span>
    </div>
  );
}
