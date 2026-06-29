import assert from "node:assert/strict";
import test from "node:test";

import { validateGeneratedHtml } from "./html-validator.ts";
import type { ResumeData } from "@/types/resume";

const baseData: ResumeData = {
  profile: {
    name: "Zara Zhang",
    headline: "AI 产品实习生",
    summary: "关注 AI 工具如何帮助普通学生。",
    email: "zara@example.com",
  },
  education: [],
  experiences: [
    {
      company: "Campus Innovation Lab",
      role: "Product Research Intern",
      highlights: [],
    },
  ],
  projects: [
    { title: "AI 求职展示页生成器", summary: "简历转化为个人主页。", highlights: [], tags: [] },
  ],
  works: [],
  skills: [],
  traits: [],
};

function buildValidHtml(data: ResumeData = baseData): string {
  const contacts: string[] = [];
  if (data.profile.email) contacts.push(`<a href="mailto:${data.profile.email}">Email</a>`);
  if (data.profile.phone) contacts.push(`<span>${data.profile.phone}</span>`);
  if (data.profile.links) {
    for (const link of data.profile.links) {
      contacts.push(`<a href="${link.url}">${link.label}</a>`);
    }
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${data.profile.name || "同学"} - 个人展示页</title>
<style>
  body { font-family: sans-serif; background: #f3f3f3; color: #181717; }
</style>
</head>
<body>
  <h1>你好，我是${data.profile.name || "同学"}</h1>
  <p>${data.profile.headline}</p>
  <div id="projects">
    ${data.projects.map((p) => `<section><h2>${p.title}</h2><p>${p.summary}</p></section>`).join("")}
  </div>
  <div id="experience">
    ${data.experiences.map((e) => `<section><h2>${e.company}</h2></section>`).join("")}
  </div>
  <footer>
    ${contacts.join("\n")}
  </footer>
</body>
</html>`;
}

test("validateGeneratedHtml passes valid HTML", () => {
  const result = validateGeneratedHtml(buildValidHtml(), baseData);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test("validateGeneratedHtml fails on empty string", () => {
  const result = validateGeneratedHtml("", baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("为空")));
});

test("validateGeneratedHtml fails on missing DOCTYPE and html tag", () => {
  const result = validateGeneratedHtml("<body><p>hello</p></body>", baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("DOCTYPE")));
});

test("validateGeneratedHtml fails on missing closing html tag", () => {
  const result = validateGeneratedHtml("<!DOCTYPE html><html><body><p>hello</p></body>", baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("</html>")));
});

test("validateGeneratedHtml fails on script tag", () => {
  const html = buildValidHtml().replace("</body>", "<script>alert('xss')</script></body>");
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("<script>")));
});

test("validateGeneratedHtml catches script with attributes", () => {
  const html = buildValidHtml().replace("</body>", '<script src="bad.js"></script></body>');
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("<script>")));
});

test("validateGeneratedHtml rejects tailwind CDN script", () => {
  const html = buildValidHtml().replace("</head>", '<script src="https://cdn.tailwindcss.com"></script></head>');
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("<script>")));
});

test("validateGeneratedHtml fails when name is missing from HTML", () => {
  const html = `<!DOCTYPE html><html><head><title>Test</title></head><body><h1>Welcome</h1><div id="projects"><section><h2>${baseData.projects[0].title}</h2></section></div><footer><a href="mailto:${baseData.profile.email}">Email</a></footer></body></html>`;
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("姓名")));
});

test("validateGeneratedHtml fails when contact is missing", () => {
  const data: ResumeData = {
    ...baseData,
    profile: { ...baseData.profile, email: undefined, phone: undefined, links: [] },
  };
  const result = validateGeneratedHtml(buildValidHtml(data), data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("联系方式")));
});

test("validateGeneratedHtml fails when no project or experience in HTML", () => {
  const html = `<!DOCTYPE html><html><head><title>Test</title></head><body><h1>你好，我是${baseData.profile.name}</h1><footer><a href="mailto:${baseData.profile.email}">Email</a></footer></body></html>`;
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("项目") || e.includes("经历")));
});

test("validateGeneratedHtml passes when a portfolio resume only has works", () => {
  const data: ResumeData = {
    ...baseData,
    experiences: [],
    projects: [],
    works: [
      {
        title: "交互作品集",
        summary: "面向校招场景整理作品展示。",
        link: "https://example.com/work",
      },
    ],
  };
  const html = buildValidHtml(data).replace(
    '<div id="projects">\n    \n  </div>',
    '<div id="works"><section><h2>交互作品集</h2><p>面向校招场景整理作品展示。</p></section></div>',
  );

  const result = validateGeneratedHtml(html, data);

  assert.equal(result.valid, true);
});

test("validateGeneratedHtml warns on missing title", () => {
  const html = buildValidHtml().replace(/<title>.*?<\/title>/, "");
  const result = validateGeneratedHtml(html, baseData);
  assert.ok(result.warnings.some((w) => w.includes("<title>")));
});

test("validateGeneratedHtml fails on onclick attribute", () => {
  const html = buildValidHtml().replace("<body>", '<body><button onclick="alert(1)">click</button>');
  const result = validateGeneratedHtml(html, baseData);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((w) => w.includes("onclick")));
});

test("validateGeneratedHtml passes with phone as contact", () => {
  const data: ResumeData = {
    ...baseData,
    profile: { ...baseData.profile, email: undefined, phone: "13800138000" },
  };
  const result = validateGeneratedHtml(buildValidHtml(data), data);
  assert.equal(result.valid, true);
});

test("validateGeneratedHtml passes with link as contact", () => {
  const data: ResumeData = {
    ...baseData,
    profile: {
      ...baseData.profile,
      email: undefined,
      links: [{ label: "GitHub", url: "https://github.com/zara" }],
    },
  };
  const result = validateGeneratedHtml(buildValidHtml(data), data);
  assert.equal(result.valid, true);
});
