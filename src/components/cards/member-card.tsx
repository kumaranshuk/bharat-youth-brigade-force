import type { Member } from "@/data/team";

// Shows the FULL uploaded photo (never cropped). A blurred, dimmed copy of the
// same image fills the card behind it, so portrait, square or landscape photos
// all look clean and consistent. Uses a plain <img> so any uploaded host works.
export function MemberCard({ member }: { member: Member }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-soft">
        {member.image ? (
          <>
            {/* blurred fill */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={member.image}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl"
            />
            {/* full photo, uncropped */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={member.image}
              alt={`${member.name}, ${member.designation}`}
              className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center text-4xl font-bold text-muted-foreground/40">
            {member.name?.slice(0, 1) || "?"}
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="font-display text-base font-semibold leading-tight text-foreground">
          {member.name}
        </p>
        <p className="mt-0.5 text-sm font-medium text-saffron">{member.designation}</p>
        {member.location ? (
          <p className="mt-1 text-xs text-muted-foreground">{member.location}</p>
        ) : null}
      </div>
    </div>
  );
}
