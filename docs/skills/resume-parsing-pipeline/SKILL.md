---
name: resume-parsing-pipeline
description: Use when changing resume PDF/text parsing, ResumeData extraction, prompts, or display rules for Careerfolio.
---

# Resume Parsing Pipeline

## Core Principle

Careerfolio is not a resume rewriting tool. The parser must preserve user-authored resume text and only classify, route, and lightly structure it for templates.

## Required Pipeline

```text
PDF/Text
-> SourceText
-> ResumeSourceBlock[]
-> LLM classification and field extraction
-> ResumeData with sourceBlockId + rawText
-> Template rendering from rawText by default
```

## Rules

- Do not send an unsegmented resume to the LLM and ask it to infer all boundaries.
- Do not let the LLM summarize, polish, or rewrite project and work content by default.
- Every education, experience, and project item should carry `sourceBlockId` when possible.
- Every structured item should keep `rawText` copied from its source block.
- Templates and parse-review UI should display `rawText` first; summary/highlights are fallback or auxiliary.
- If a block boundary is uncertain, keep content in a separate block instead of merging it into the previous company or project.

## Badcase Requirements

When changing parsing behavior, add or update a regression fixture for:

- Adjacent internships with similar role names but different companies.
- A work experience followed by a project-heavy work experience.
- Project content that includes multiple metrics and semicolon-separated bullets.
- Chinese resumes with company / role / time laid out as columns.

The minimum badcase is: NIO/好未来 adjacent internships must not cross-assign raw text.
