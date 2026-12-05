import {
  Award,
  BadgeCheck,
  Bug,
  Flame,
  MessageSquareHeart,
  type LucideIcon,
} from "lucide-react";

const BADGE_ICONS: Record<string, LucideIcon> = {
  Award,
  MessageSquareHeart,
  Bug,
  BadgeCheck,
  Flame,
};

/** Renders the lucide-react icon named in Badge.icon, falling back to Award. */
export function BadgeIcon({ name, className }: { name: string; className?: string }) {
  const Icon = BADGE_ICONS[name] ?? Award;
  return <Icon className={className} aria-hidden="true" />;
}
