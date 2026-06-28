import { normalizeResumeData } from "./resume-normalizer.ts";
import { normalizeResumeDisplayText } from "./resume-text-format.ts";
import type { ResumeData } from "@/types/resume";

type UnknownRecord = Record<string, unknown>;

export function mapResumeSdkResponseToResumeData(response: unknown): ResumeData {
  const result = asRecord(asRecord(response).result);
  const firstJob = arrayOfRecords(result.job_exp_objs)[0] || {};

  return normalizeResumeData({
    profile: {
      name: text(result.name),
      headline: text(result.expect_job) || text(firstJob.job_position) || "求职展示页候选人",
      summary: text(result.cont_my_desc),
      location: text(result.city) || text(result.city_norm) || text(result.living_address),
      email: text(result.email),
      phone: text(result.phone) || text(result.mobile),
      avatarUrl: text(result.avatar_url) || text(result.avatar_data),
      links: normalizeProfileLinks(result),
    },
    education: arrayOfRecords(result.education_objs).map((item) => ({
      rawText: text(item.edu_content),
      school: text(item.edu_college),
      degree: text(item.edu_degree),
      major: text(item.edu_major),
      startDate: text(item.start_date),
      endDate: text(item.end_date),
      highlights: compactList([text(item.edu_content)]),
    })),
    experiences: arrayOfRecords(result.job_exp_objs).map((item) => {
      const company = text(item.job_cpy);
      const role = text(item.job_position);
      const startDate = text(item.start_date);
      const endDate = text(item.end_date);
      const content = text(item.job_content);

      return {
        rawText: normalizeResumeDisplayText(compactList([
          formatHeader([company, text(item.job_dept), role, formatPeriod(startDate, endDate)]),
          content,
        ]).join("\n")),
        company,
        department: text(item.job_dept),
        role,
        startDate,
        endDate,
        summary: firstLine(content),
        highlights: splitLines(content),
      };
    }),
    projects: arrayOfRecords(result.proj_exp_objs).map((item) => {
      const startDate = text(item.start_date);
      const endDate = text(item.end_date);
      const content = text(item.proj_content);
      const responsibility = text(item.proj_resp);

      return {
        rawText: normalizeResumeDisplayText(compactList([
          formatHeader([text(item.proj_name), text(item.proj_cpy), text(item.proj_position), formatPeriod(startDate, endDate)]),
          content,
          responsibility,
        ]).join("\n")),
        title: text(item.proj_name),
        role: text(item.proj_position),
        organization: text(item.proj_cpy),
        period: formatPeriod(startDate, endDate),
        summary: firstLine(content) || firstLine(responsibility),
        actions: splitLines(responsibility),
        result: "",
        highlights: splitLines(content),
        tags: compactList([text(item.proj_cpy)]),
      };
    }),
    works: [],
    skills: normalizeSkills(result),
    traits: [],
  }).data;
}

function normalizeProfileLinks(result: UnknownRecord) {
  return compactList([
    text(result.github),
    text(result.linkedin),
    text(result.blog),
    text(result.website),
  ]).map((url) => ({ label: url, url }));
}

function normalizeSkills(result: UnknownRecord) {
  const explicitSkillText = text(result.cont_job_skill);
  const skills = explicitSkillText
    ? splitSkillText(explicitSkillText)
    : [];
  const certificates = arrayOfRecords(result.all_cert_objs)
    .map((item) => text(item.cert_name))
    .filter(Boolean);
  const groups = [];

  if (skills.length) {
    groups.push({ category: "技能", items: unique(skills) });
  }

  if (certificates.length) {
    groups.push({ category: "证书 / 奖项", items: unique(certificates) });
  }

  return groups;
}

function splitSkillText(value: string) {
  return value
    .split(/[、,，;；\n\r]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatHeader(parts: string[]) {
  return compactList(parts).join(" ");
}

function formatPeriod(startDate: string, endDate: string) {
  return compactList([startDate, endDate]).join(" - ");
}

function firstLine(value: string) {
  return splitLines(value)[0] || "";
}

function splitLines(value: string) {
  return value
    .split(/\r?\n|[；;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function compactList(values: string[]) {
  return values.filter((value) => value.length > 0);
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function arrayOfRecords(value: unknown): UnknownRecord[] {
  return Array.isArray(value) ? value.map(asRecord).filter((item) => Object.keys(item).length > 0) : [];
}

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value as UnknownRecord : {};
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
