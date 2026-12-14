import type { Member } from "@/data/team";
import { SmartImage } from "@/components/ui/smart-image";

export function MemberCard({ member }: { member: Member }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card">
      <SmartImage
        src={member.image}
        alt={`${member.name}, ${member.designation}`}
        width={480}
        height={560}
        wrapperClassName="aspect-[4/5]"
        className="grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:scale-[1.03]"
      />
      <div className="p-4">
        <p className="font-display text-base font-semibold leading-tight text-foreground">
          {member.name}
        </p>
        <p className="mt-0.5 text-sm font-medium text-saffron">{member.designation}</p>
        <p className="mt-1 text-xs text-muted-foreground">{member.location}</p>
      </div>
    </div>
  );
}
