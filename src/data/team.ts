// NOTE: Demo-labeled sample team. Replace names/photos with the real team.
// Photos and designations are editable from the admin panel.
export interface Member {
  slug: string;
  name: string;
  designation: string;
  location: string;
  image: string;
}

export const team: Member[] = [
  {
    slug: "national-president",
    name: "National President",
    designation: "National President",
    location: "New Delhi",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-vice-president",
    name: "National Vice President",
    designation: "National Vice President",
    location: "Mumbai",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-general-secretary",
    name: "National General Secretary",
    designation: "National General Secretary",
    location: "Lucknow",
    image: "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-treasurer",
    name: "National Treasurer",
    designation: "National Treasurer",
    location: "Ahmedabad",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-organising-secretary",
    name: "National Organising Secretary",
    designation: "National Organising Secretary",
    location: "Pune",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-media-incharge",
    name: "National Media In-charge",
    designation: "National Media In-charge",
    location: "Bengaluru",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "womens-wing-head",
    name: "Women’s Wing Head",
    designation: "Women’s Wing — National Head",
    location: "Jaipur",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "youth-wing-coordinator",
    name: "Youth Wing Coordinator",
    designation: "Youth Wing — National Coordinator",
    location: "Hyderabad",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "state-president-delhi",
    name: "State President — Delhi",
    designation: "State President — Delhi",
    location: "New Delhi",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "state-president-maharashtra",
    name: "State President — Maharashtra",
    designation: "State President — Maharashtra",
    location: "Mumbai",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "state-president-up",
    name: "State President — Uttar Pradesh",
    designation: "State President — Uttar Pradesh",
    location: "Varanasi",
    image: "https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "state-president-karnataka",
    name: "State President — Karnataka",
    designation: "State President — Karnataka",
    location: "Bengaluru",
    image: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "district-coordinator-pune",
    name: "District Coordinator — Pune",
    designation: "District Coordinator — Pune",
    location: "Pune",
    image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "district-coordinator-jaipur",
    name: "District Coordinator — Jaipur",
    designation: "District Coordinator — Jaipur",
    location: "Jaipur",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "legal-advisor",
    name: "National Legal Advisor",
    designation: "National Legal Advisor",
    location: "New Delhi",
    image: "https://images.unsplash.com/photo-1600878459108-617a253537e9?auto=format&fit=crop&w=600&q=70",
  },
  {
    slug: "national-spokesperson",
    name: "National Spokesperson",
    designation: "National Spokesperson",
    location: "New Delhi",
    image: "https://images.unsplash.com/photo-1545996124-0501ebae84d0?auto=format&fit=crop&w=600&q=70",
  },
];

export function getMember(slug: string) {
  return team.find((m) => m.slug === slug);
}
