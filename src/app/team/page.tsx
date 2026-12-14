import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { MemberCard } from "@/components/cards/member-card";
import { Reveal } from "@/components/ui/reveal";
import { FinalCTA } from "@/components/sections/final-cta";
import { team as teamData } from "@/data/team";
import { withMemberImages } from "@/lib/images";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the people driving Bhartiya Yuva Shakti Sangathan — national office bearers, state presidents and coordinators across India.",
  alternates: { canonical: "/team" },
};

export default async function TeamPage() {
  const team = await withMemberImages(teamData);

  return (
    <>
      <PageHeader
        eyebrow="Our team"
        title="The people behind the movement"
        description="National office bearers, state presidents and district coordinators working together to turn youth energy into action across India."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Team" }]}
      />

      <div className="container py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m, i) => (
            <Reveal key={m.slug} delay={(i % 4) * 70}>
              <MemberCard member={m} />
            </Reveal>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
          Names, designations and photos shown are placeholders. Update any of them from the admin
          panel (Edit content &amp; Manage photos) — no code changes needed.
        </div>
      </div>

      <FinalCTA />
    </>
  );
}
