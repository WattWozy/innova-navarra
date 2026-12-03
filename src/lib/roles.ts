import { PostItem, RoleId, RoleMeta, VisibilityLevel } from "@/types/community";

export const ROLES: RoleMeta[] = [
  {
    id: "innovator",
    label: "Innovador / Desarrollador",
    shortLabel: "Innovador",
    summary: "Ingenieros, fundadores e investigadores que construyen prototipos, herramientas y sistemas aplicados.",
    roleSpecificFields: [
      { key: "stage", label: "Fase del proyecto", placeholder: "Prototipo / Listo para piloto" },
      { key: "stack", label: "Tecnologías / Ámbito", placeholder: "TypeScript, Python, Embebidos, Visión artificial" },
      { key: "repoOrDemo", label: "URL de repositorio / demo", placeholder: "https://github.com/..." },
    ],
  },
  {
    id: "company",
    label: "Empresa / Pyme",
    shortLabel: "Empresa",
    summary: "Empresas industriales, logísticas y de servicios que buscan pilotos, herramientas o socios técnicos.",
    roleSpecificFields: [
      { key: "sector", label: "Sector", placeholder: "Fabricación industrial / Logística" },
      { key: "teamSize", label: "Tamaño de la empresa", placeholder: "15–50 empleados" },
      { key: "pilotScope", label: "Disposición para pilotos", placeholder: "Piloto remunerado / Línea de pruebas disponible" },
    ],
  },
  {
    id: "mentor",
    label: "Mentor / Experto",
    shortLabel: "Mentor",
    summary: "Especialistas que ofrecen revisiones concretas de arquitectura, propiedad intelectual, ayudas u operaciones.",
    roleSpecificFields: [
      { key: "specialty", label: "Especialidad", placeholder: "Sistemas distribuidos, Ayudas, Propiedad intelectual" },
      { key: "cadence", label: "Disponibilidad", placeholder: "2 sesiones al mes" },
      { key: "affiliation", label: "Afiliación", placeholder: "Independiente / Universidad / Centro tecnológico" },
    ],
  },
  {
    id: "investor",
    label: "Inversor / Fondo",
    shortLabel: "Inversor",
    summary: "Business angels, fondos y corporate venturing que siguen la tracción temprana y los hitos técnicos.",
    roleSpecificFields: [
      { key: "thesis", label: "Tesis de inversión", placeholder: "Software B2B aplicado y operaciones industriales" },
      { key: "ticket", label: "Ticket habitual", placeholder: "50.000 € – 250.000 € pre-seed / seed" },
      { key: "geography", label: "Ámbito geográfico", placeholder: "Navarra, España y UE" },
    ],
  },
  {
    id: "host",
    label: "Ecosistema / Programa",
    shortLabel: "Programa",
    summary: "Clústeres, hubs y programas públicos o privados que organizan retos, cohortes y convocatorias.",
    roleSpecificFields: [
      { key: "programName", label: "Programa / Iniciativa", placeholder: "Convocatoria de Pilotos Industriales de Navarra" },
      { key: "window", label: "Plazo abierto", placeholder: "Inscripciones cohorte T1–T2" },
      { key: "supportType", label: "Apoyo ofrecido", placeholder: "Mentoría, orientación sobre ayudas, demos" },
    ],
  },
];

export const POST_TYPE_LABELS: Record<PostItem["type"], string> = {
  update: "Avance",
  challenge: "Reto abierto",
  show_tell: "Mostrar y contar",
  question: "Pregunta",
};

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

export const VISIBILITY_LABELS: Record<VisibilityLevel, string> = {
  public: "Público",
  members: "Miembros",
  connections: "Conexiones",
  private: "Solo yo",
};

export const VISIBILITY_ORDER: VisibilityLevel[] = ["public", "members", "connections", "private"];

/** Common profile fields whose visibility the owner controls. Name and role are always public. */
export const COMMON_FIELDS = ["headline", "organization", "location", "bio", "offers", "needs", "contactEmail"] as const;

/**
 * Default visibility per role. Anything not listed is public; the database
 * falls back to "members" for keys that were never saved, so a missing
 * setting errs on the private side.
 */
const ROLE_DEFAULTS: Record<RoleId, Record<string, VisibilityLevel>> = {
  innovator: { needs: "members", repoOrDemo: "members", contactEmail: "connections" },
  company: { needs: "members", teamSize: "members", pilotScope: "members", contactEmail: "connections" },
  mentor: { needs: "members", cadence: "members", contactEmail: "connections" },
  investor: { needs: "members", ticket: "members", contactEmail: "connections" },
  host: {},
};

export function defaultVisibility(role: RoleId): Record<string, VisibilityLevel> {
  const keys = [...COMMON_FIELDS, ...getRoleMeta(role).roleSpecificFields.map((f) => f.key)];
  const overrides = ROLE_DEFAULTS[role];
  return Object.fromEntries(keys.map((k) => [k, overrides[k] ?? "public"]));
}
