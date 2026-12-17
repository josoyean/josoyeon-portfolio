import { supabase } from "./supabase";
import type {
  ExperienceItem,
  IndividualProject,
  InterviewItem,
  ProjectPratItem,
  SkillItem,
} from "../types";

export const queryKeys = {
  skills: ["skills"] as const,
  tools: ["tools"] as const,
  interviews: ["interviews"] as const,
  experiences: ["experiences"] as const,
  projects: ["individual-projects"] as const,
};

export async function fetchSkills(): Promise<SkillItem[]> {
  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchTools(): Promise<SkillItem[]> {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchInterviews(): Promise<InterviewItem[]> {
  const { data, error } = await supabase
    .from("interview")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchExperiences(): Promise<ExperienceItem[]> {
  const { data, error } = await supabase
    .from("experiences")
    .select("*, projects(*)")
    .order("sort", { referencedTable: "projects", ascending: true });

  if (error) throw error;

  return ((data ?? []) as ExperienceItem[])
    .map((item) => ({
      ...item,
      projects: [...(item.projects ?? [])]
        .filter((project) => project.view === true)
        .sort((a, b) => a.sort - b.sort),
    }))
    .filter((item) => (item.projects?.length ?? 0) > 0)
    .sort(compareRecent);
}

function compareRecent(a: ExperienceItem, b: ExperienceItem) {
  const endRank = (end: string | null | undefined) =>
    end ? new Date(end).getTime() : Number.POSITIVE_INFINITY;
  const endDiff = endRank(b.endDt) - endRank(a.endDt);
  if (endDiff !== 0) return endDiff;
  return new Date(b.startDt).getTime() - new Date(a.startDt).getTime();
}

function normalizeIsPrats(value: unknown): ProjectPratItem[] {
  try {
    let parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (typeof parsed === "string") parsed = JSON.parse(parsed);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is ProjectPratItem =>
        Boolean(item) && typeof item === "object",
    );
  } catch {
    return [];
  }
}

export async function fetchIndividualProjects(): Promise<IndividualProject[]> {
  const { data, error } = await supabase
    .from("individual-projects")
    .select("*");

  if (error) throw error;
  return ((data ?? []) as IndividualProject[])
    .map((item) => ({
      ...item,
      isPrats: normalizeIsPrats(item.isPrats),
    }))
    .sort((a, b) => {
      const rankDiff = projectRank(a) - projectRank(b);
      if (rankDiff !== 0) return rankDiff;
      return (b.startDt || "").localeCompare(a.startDt || "");
    });
}

function projectRank(project: IndividualProject) {
  const text =
    `${project.title} ${project.linkName} ${project.introduce}`.toLowerCase();
  if (text.includes("포트폴리오") || text.includes("portfolio")) return 1;
  return 0;
}
