import projectData from "@/content/projects.json";
import profileData from "@/content/profile.json";
import skillData from "@/content/skills.json";
import certificationData from "@/content/certifications.json";
import competitionData from "@/content/competitions.json";
import writeupData from "@/content/writeups.json";

export type Category = "Security" | "Development" | "Academic Collaborative";
export interface Project {
  slug: string;
  title: string;
  shortTitle: string;
  category: Category;
  kind: string;
  year: string | null;
  tools: string[];
  summary: string;
  featured: boolean;
  offensive: boolean;
  visual: string;
}
export interface SkillGroup {
  name: string;
  groups: { label: string | null; items: string[] }[];
}
export interface Certification {
  name: string;
  issuer: string | null;
  status: "In Progress" | null;
}
export interface Competition {
  name: string;
  year: number;
  status: "Registered Competitor" | "Participant";
  focus: string | null;
}
export interface Writeup {
  slug: string;
  title: string;
  tags: string[];
  readingTime: string;
  summary: string;
  placeholder: boolean;
  publishedAt: string | null;
}
// Public contracts for editable JSON; finite string fields are narrowed at import.
export const projects: Project[] = projectData as Project[];
export const profile = profileData;
export const skills: SkillGroup[] = skillData;
export const certifications: Certification[] =
  certificationData as Certification[];
export const competitions: Competition[] = competitionData as Competition[];
export const writeups: Writeup[] = writeupData;
