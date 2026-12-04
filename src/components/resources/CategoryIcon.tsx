import {
  Binary,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Folder,
  Globe,
  Network,
  ShieldCheck,
  Sigma,
  Workflow,
  type LucideIcon,
} from "lucide-react";

// Icons for the starter categories. A category an admin adds later gets the folder icon.
const ICONS: Record<string, LucideIcon> = {
  "programming-fundamentals": Code2,
  "data-structures-and-algorithms": Binary,
  "web-development": Globe,
  databases: Database,
  "operating-systems": Cpu,
  "computer-networks": Network,
  "machine-learning-and-ai": BrainCircuit,
  "software-engineering": Workflow,
  "computer-security": ShieldCheck,
  "mathematics-for-cs": Sigma,
};

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = ICONS[slug] ?? Folder;
  return <Icon className={className} aria-hidden="true" />;
}
