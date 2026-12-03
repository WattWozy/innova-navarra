import { ConnectionRecord, PostItem, Profile, RoleId, RoleMeta } from "@/types/community";

export const ROLES: RoleMeta[] = [
  {
    id: "innovator",
    label: "Innovator / Builder",
    shortLabel: "Innovator",
    summary: "Engineers, founders, and researchers shipping prototypes, tooling, and applied systems.",
    roleSpecificFields: [
      { key: "stage", label: "Project Stage", placeholder: "Prototype / Pilot-ready" },
      { key: "stack", label: "Core Stack / Domain", placeholder: "TypeScript, Python, Embedded, CV" },
      { key: "repoOrDemo", label: "Repo / Demo URL", placeholder: "https://github.com/..." },
    ],
  },
  {
    id: "company",
    label: "Company / SME",
    shortLabel: "Company",
    summary: "Industrial, logistics, and service businesses scouting pilots, tooling, or technical partners.",
    roleSpecificFields: [
      { key: "sector", label: "Sector", placeholder: "Industrial Manufacturing / Logistics" },
      { key: "teamSize", label: "Company Size", placeholder: "15–50 employees" },
      { key: "pilotScope", label: "Pilot Readiness", placeholder: "Paid pilot / Sandbox line available" },
    ],
  },
  {
    id: "mentor",
    label: "Mentor / Domain Expert",
    shortLabel: "Mentor",
    summary: "Specialists offering targeted reviews on architecture, IP, grants, or operations.",
    roleSpecificFields: [
      { key: "specialty", label: "Advisory Specialty", placeholder: "Distributed Systems, Grants, IP" },
      { key: "cadence", label: "Availability", placeholder: "2 office-hour slots / month" },
      { key: "affiliation", label: "Affiliation", placeholder: "Independent / University / Lab" },
    ],
  },
  {
    id: "investor",
    label: "Investor / Fund",
    shortLabel: "Investor",
    summary: "Angels, funds, and corporate venture teams tracking early traction and technical milestones.",
    roleSpecificFields: [
      { key: "thesis", label: "Thesis", placeholder: "Applied B2B software & industrial ops" },
      { key: "ticket", label: "Typical Ticket", placeholder: "€50k – €250k pre-seed / seed" },
      { key: "geography", label: "Geographic Focus", placeholder: "Navarra, Spain & EU" },
    ],
  },
  {
    id: "host",
    label: "Ecosystem / Program Host",
    shortLabel: "Program Host",
    summary: "Clusters, hubs, and public/private programs running challenges, cohorts, and calls.",
    roleSpecificFields: [
      { key: "programName", label: "Program / Initiative", placeholder: "Navarra Industrial Pilot Call" },
      { key: "window", label: "Open Window", placeholder: "Q1–Q2 Cohort Applications" },
      { key: "supportType", label: "Support Offered", placeholder: "Mentorship, grant guidance, demos" },
    ],
  },
];

export const POST_TYPE_LABELS: Record<PostItem["type"], string> = {
  update: "Build Update",
  challenge: "Open Challenge",
  show_tell: "Show & Tell",
  question: "Question",
};

export const INITIAL_PROFILES: Profile[] = [
  {
    id: "p-current",
    name: "Mikel Ardanaz",
    headline: "Systems & Fullstack Engineer · Building workflow tools for SMEs",
    role: "innovator",
    organization: "Bideko Labs",
    location: "Pamplona, Navarra",
    verified: true,
    bio: "Focused on deterministic data pipelines, clean service boundaries, and practical automation for regional businesses.",
    offers: ["Fullstack architecture", "Data & API integrations", "Rapid MVP builds"],
    needs: ["Industrial pilot partners", "Domain feedback on quoting workflows"],
    roleDetails: {
      stage: "Pilot-ready prototype",
      stack: "TypeScript, Next.js, Java, PostgreSQL",
      repoOrDemo: "https://example.com/demo",
    },
  },
  {
    id: "p-orsu",
    name: "Elena Mendizábal",
    headline: "Operations Lead · Metal fabrication & custom perimeter systems",
    role: "company",
    organization: "Fábricas del Ebro S.L.",
    location: "Beriáin, Navarra",
    verified: true,
    bio: "Managing custom quoting, bill-of-materials checks, and shop-floor scheduling across two regional plants.",
    offers: ["Real shop-floor test environment", "Domain specs & edge cases", "Paid pilot budget"],
    needs: ["Automated quote-to-BOM tooling", "ERP/spreadsheet sync reliability"],
    roleDetails: {
      sector: "Metal Fabrication & Industrial Supply",
      teamSize: "38 employees",
      pilotScope: "8-week paid trial on custom quotes",
    },
  },
  {
    id: "p-mentor",
    name: "Javier Elizalde",
    headline: "Principal Systems Advisor · EU & regional R&D grant reviewer",
    role: "mentor",
    organization: "Norte Advisory",
    location: "Tudela, Navarra",
    verified: true,
    bio: "Advising technical founders and SMEs on architecture trade-offs, compliance documentation, and public funding readiness.",
    offers: ["Architecture & scope reviews", "Grant proposal structure feedback", "Intro to technical peers"],
    needs: ["Early-stage teams preparing pilots"],
    roleDetails: {
      specialty: "System Architecture & R&D Grants",
      cadence: "3 sessions / month",
      affiliation: "Independent Advisor",
    },
  },
  {
    id: "p-fund",
    name: "Carmen Uranga",
    headline: "Partner · Pre-seed & seed backing for B2B workflow software",
    role: "investor",
    organization: "Pirineo Ventures",
    location: "Pamplona / Bilbao",
    verified: true,
    bio: "Backing technical founders solving concrete operational bottlenecks in manufacturing, logistics, and compliance.",
    offers: ["Pre-seed / seed capital", "Customer intros in Iberia", "Go-to-market structure"],
    needs: ["Teams with live pilot validation", "Clear unit-economics metrics"],
    roleDetails: {
      thesis: "B2B workflow & industrial software",
      ticket: "€75k – €300k",
      geography: "Navarra, Basque Country, Spain",
    },
  },
  {
    id: "p-host",
    name: "Aitor Goñi",
    headline: "Program Coordinator · Cross-sector pilot matchmaking",
    role: "host",
    organization: "Red Innovación Navarra",
    location: "Pamplona, Navarra",
    verified: true,
    bio: "Connecting regional SMEs that have defined operational problems with builders who can ship working pilots.",
    offers: ["Structured pilot matchmaking", "Demo day visibility", "Ecosystem introductions"],
    needs: ["Clear SME problem briefs", "Active builder progress updates"],
    roleDetails: {
      programName: "Pilot Connect 2027",
      window: "Applications open through Feb",
      supportType: "Matchmaking & workspace access",
    },
  },
];

export const INITIAL_POSTS: PostItem[] = [
  {
    id: "post-1",
    authorId: "p-orsu",
    type: "challenge",
    title: "Looking for a way to cut custom quote-to-drawing time from 3 hours to under 20 minutes",
    body: "Sales engineers currently re-key dimensions from customer PDFs and emails into spreadsheets before checking material availability. Looking for a builder with a clean prototype or interest in scoping a focused pilot.",
    tags: ["quoting", "manufacturing", "pilot", "automation"],
    createdAt: "2h ago",
    endorsements: 14,
    replies: [
      {
        id: "r-1",
        authorId: "p-current",
        authorName: "Mikel Ardanaz",
        authorRole: "innovator",
        body: "We have a working parametric drawing + rule-check prototype. Happy to review a sample spec sheet and show how validation rules behave.",
        createdAt: "1h ago",
      },
    ],
  },
  {
    id: "post-2",
    authorId: "p-current",
    type: "show_tell",
    title: "Shipped v0.4 of our schema validator for recurring spreadsheet imports",
    body: "Added strict column/type checks, clear row-level error reports, and rollback snapshots before data hits downstream tables. Sharing notes on what failed most during early tests.",
    tags: ["data-contracts", "tooling", "typescript"],
    createdAt: "6h ago",
    endorsements: 19,
    replies: [],
  },
  {
    id: "post-3",
    authorId: "p-host",
    type: "update",
    title: "Pilot Connect cohort: 12 industrial problem briefs published for Q1",
    body: "Each brief includes baseline cycle times, current tooling constraints, and a designated technical contact on the company side so builders can assess fit upfront.",
    tags: ["pilots", "navarra", "cohort"],
    createdAt: "1d ago",
    endorsements: 23,
    replies: [],
  },
  {
    id: "post-4",
    authorId: "p-mentor",
    type: "question",
    title: "When scoping a 6-week pilot with an SME, what metric do you lock in first?",
    body: "Curious how builders here structure pilot success criteria—time saved per transaction, error rate reduction, or adoption by a specific team—before writing custom integrations.",
    tags: ["pilots", "product", "b2b"],
    createdAt: "2d ago",
    endorsements: 11,
    replies: [],
  },
];

export const INITIAL_CONNECTIONS: ConnectionRecord[] = [
  {
    id: "conn-1",
    targetProfileId: "p-mentor",
    status: "pending_incoming",
    introNote: "Saw your note on pilot metrics—would like to compare notes on scoping a short validation sprint with a local manufacturer.",
    updatedAt: "3h ago",
    messages: [],
  },
  {
    id: "conn-2",
    targetProfileId: "p-orsu",
    status: "accepted",
    introNote: "Following up on custom quote validation and drawing generation workflows.",
    updatedAt: "Yesterday",
    messages: [
      {
        id: "m-1",
        senderId: "p-orsu",
        senderName: "Elena Mendizábal",
        text: "Thanks for connecting, Mikel. Our biggest friction is catching dimension mismatches before material is cut.",
        sentAt: "Yesterday · 17:10",
      },
      {
        id: "m-2",
        senderId: "p-current",
        senderName: "Mikel Ardanaz",
        text: "Makes sense. Let's put together a small sample set of 5 past quotes and walk through the exact rules.",
        sentAt: "Yesterday · 17:24",
      },
    ],
  },
];

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function getRoleMeta(roleId: RoleId): RoleMeta {
  return ROLES.find((r) => r.id === roleId) ?? ROLES[0];
}
