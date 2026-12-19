/**
 * Single source of truth for CloudWise navigation sections.
 * Used by the Sidebar, Dashboard cards, and mobile navigation menu.
 */
export interface NavItem {
  /** Short label displayed in the sidebar and breadcrumbs. */
  label: string;
  /** App Router route path. */
  href: string;
  /** Concise summary of what this section does. */
  description: string;
  /** Icon key resolved inside the Sidebar client component. */
  icon:
    | "dashboard"
    | "workload"
    | "cost"
    | "elasticity"
    | "scenarios"
    | "comparison"
    | "methodology";
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    description:
      "Overview of recent workload estimates, key metrics, and quick links to every CloudWise tool.",
    icon: "dashboard",
  },
  {
    label: "Workload Input",
    href: "/workload",
    description:
      "Define compute, memory, storage, egress, uptime, region, and traffic pattern requirements.",
    icon: "workload",
  },
  {
    label: "Cost Comparison",
    href: "/cost-comparison",
    description:
      "Compare estimated monthly costs across IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise using the ABES Cloud rate card.",
    icon: "cost",
  },
  {
    label: "Elasticity Simulator",
    href: "/elasticity",
    description:
      "Simulate static, scheduled, and auto-scaling strategies under changing traffic patterns.",
    icon: "elasticity",
  },
  {
    label: "Saved Scenarios",
    href: "/scenarios",
    description:
      "Store, browse, and manage workload scenarios persisted in Neon PostgreSQL.",
    icon: "scenarios",
  },
  {
    label: "Scenario Comparison",
    href: "/scenario-comparison",
    description:
      "Compare two or more saved scenarios side by side to evaluate cost and capacity trade-offs.",
    icon: "comparison",
  },
  {
    label: "How We Decide",
    href: "/methodology",
    description:
      "Transparent explanation of pricing sources, assumptions, scoring criteria, and recommendation rules.",
    icon: "methodology",
  },
];
