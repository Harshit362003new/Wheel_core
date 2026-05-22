import type { LucideIcon } from "lucide-react";
import { BookOpen, Briefcase, Dumbbell, HandHeart, Sparkles } from "lucide-react";

export type PillarId = "spirit" | "fitness" | "finance" | "knowledge" | "relationships";

export type Pillar = {
  id: PillarId;
  title: string;
  icon: LucideIcon;
};

export const PILLARS: readonly Pillar[] = [
  { id: "spirit", title: "Spirit", icon: Sparkles },
  { id: "fitness", title: "Fitness", icon: Dumbbell },
  { id: "finance", title: "Finance", icon: Briefcase },
  { id: "knowledge", title: "Knowledge", icon: BookOpen },
  { id: "relationships", title: "Relationships", icon: HandHeart },
] as const;

