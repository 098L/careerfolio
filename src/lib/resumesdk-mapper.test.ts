import assert from "node:assert/strict";
import test from "node:test";

import { mapResumeSdkResponseToResumeData } from "./resumesdk-mapper.ts";

test("mapResumeSdkResponseToResumeData maps basic info, internships, projects and explicit skills", () => {
  const data = mapResumeSdkResponseToResumeData({
    status: { code: 200, message: "success" },
    result: {
      name: "张三",
      email: "zara@example.com",
      phone: "13800138000",
      cont_my_desc: "AI 产品方向候选人。",
      raw_text: "原始简历文本",
      cont_job_skill: "Figma、SQL",
      education_objs: [
        {
          edu_college: "北京大学",
          edu_major: "心理学",
          edu_degree: "本科",
          start_date: "2019",
          end_date: "2024",
          edu_content: "GPA 3.8",
        },
      ],
      job_exp_objs: [
        {
          job_cpy: "蔚来",
          job_position: "AI产品经理实习生",
          start_date: "2025.09",
          end_date: "2026.02",
          job_content: "智能座舱Agent架构升级项目\n推进10+轮实车测试。",
        },
        {
          job_cpy: "好未来",
          job_position: "产品经理实习生",
          start_date: "2025.06",
          end_date: "2025.09",
          job_content: "学习机应用商店商业化优化项目\n下载成功率提升。",
        },
      ],
      proj_exp_objs: [
        {
          proj_name: "职业主页设计",
          proj_position: "产品设计",
          start_date: "2025.01",
          end_date: "2025.02",
          proj_content: "搭建个人职业主页。",
          proj_resp: "信息架构与页面设计。",
        },
      ],
      skills_objs: [
        { skill_name: "Figma", skill_level: "熟练" },
        { skills_name: "SQL" },
      ],
    },
  });

  assert.equal(data.profile.name, "张三");
  assert.equal(data.profile.email, "zara@example.com");
  assert.equal(data.education[0].school, "北京大学");
  assert.equal(data.experiences.length, 2);
  assert.equal(data.experiences[0].company, "蔚来");
  assert.match(data.experiences[0].rawText || "", /智能座舱Agent/);
  assert.doesNotMatch(data.experiences[0].rawText || "", /学习机应用商店/);
  assert.equal(data.experiences[1].company, "好未来");
  assert.match(data.experiences[1].rawText || "", /学习机应用商店/);
  assert.equal(data.projects[0].title, "职业主页设计");
  assert.equal(data.skills[0].items.join(","), "Figma,SQL");
});

test("mapResumeSdkResponseToResumeData ignores inferred skills when no explicit skill section exists", () => {
  const data = mapResumeSdkResponseToResumeData({
    status: { code: 200, message: "success" },
    result: {
      name: "张三",
      skills_objs: [
        { skill_name: "用户需求挖掘" },
        { skill_name: "模型训练" },
        { skill_name: "商业化" },
      ],
    },
  });

  assert.equal(data.skills.length, 0);
});
