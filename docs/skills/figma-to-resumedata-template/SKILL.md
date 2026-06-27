---
name: figma-to-resumedata-template
description: Use when converting a Figma portfolio, resume, personal site, or showcase design into a ResumeData-driven React/Next.js template package for the AI job showcase generator.
---

# Figma To ResumeData Template

## Overview

Turn a Figma design into a reusable template package for this project. Preserve the design's visual point of view, but rebuild the implementation as responsive React/Tailwind that renders from `ResumeData`.

Core rule: **Figma is the visual source, not the final code architecture.** Do not paste Figma-generated absolute-position code as production code.

## Inputs

Require these before implementation:

- A node-specific Figma design URL.
- Template direction: `project-pro`, `growth-story`, or `portfolio-grid`.
- User notes: liked parts, disliked parts, modules to preserve.
- Current `ResumeData` contract from `src/types/resume.ts`.

If the URL points to the whole file, ask for the exact frame link. If Figma access fails, use a screenshot only for visual planning and ask for a shareable frame link before coding.

## Workflow

1. **Read Figma**
   - Use Figma metadata/design-context tools on the exact frame.
   - Get a screenshot when possible.
   - Identify sections, typography, colors, imagery, spacing rhythm, and signature motifs.

2. **Classify The Template**
   - `project-pro`: project/experience/result led.
   - `growth-story`: about/timeline/trait/story led.
   - `portfolio-grid`: visual work/gallery/demo led.
   - Reject designs that are mostly blogs, company landing pages, CMS dashboards, or heavy animation showcases.

3. **Extract The Visual System**
   - Record background, text, accent, border, and shadow colors.
   - Record font personality and scale.
   - Record section order and one dominant idea per section.
   - Record image treatment, icons, decorative marks, and card/list/grid patterns.

4. **Map Design To ResumeData**
   Use this default mapping:

   ```text
   Hero -> profile.name, profile.headline, profile.location, profile.avatarUrl
   About -> profile.summary, traits
   Timeline -> education + experiences
   Projects / Case Studies -> projects
   Gallery / Works -> works
   Skills -> skills
   Contact -> profile.email, profile.phone, profile.links
   ```

5. **Build A View Model Adapter**
   Create a small adapter beside the template when the design has display rules.

   Example:

   ```ts
   featuredProjects = data.projects.slice(0, 2)
   otherProjects = data.projects.slice(2)
   timeline = [...educationTimeline, ...experienceTimeline]
   contactLinks = email + phone + links
   ```

   Test the adapter before building UI. Verify repeated content is dynamic and optional content can disappear without breaking layout.

6. **Create The Template Package**

   ```text
   src/templates/<template-id>/
     Template.tsx
     meta.ts
     source.md
     <template-id>-adapter.ts
     <template-id>-adapter.test.ts
   ```

   `Template.tsx` receives `{ data: ResumeData }`. It must not import sample data directly.

7. **Rebuild, Do Not Paste**
   - Rebuild with semantic sections and responsive layout.
   - Avoid Figma's fixed `left/top/absolute` output except for small decorative elements.
   - Keep user-facing UI text code-native.
   - Use dynamic array rendering for projects, works, skills, traits, education, and experience.

8. **Document Source**
   `source.md` must include:

   - Source name and URL.
   - Author/license status if known.
   - Whether it is direct asset reuse or visual reference only.
   - What was preserved and what was changed.

   Also update `docs/OPEN_SOURCE_NOTES.md`.

## Dynamic Content Rules

Templates are not fixed slots.

- Empty optional content: hide the section.
- Normal repeated content: render with `.map`.
- Strong design area with limited capacity: feature the first N items and send the rest to a supporting section.
- Never drop user content silently unless the product explicitly defines it as summary-only.

Default display rules:

```text
Growth Story:
  traits -> first 3 as focus cards
  timeline -> all education + experiences
  projects -> first 2 featured, remaining in More proof

Project Pro:
  projects -> first 2 featured, remaining in More projects
  experiences -> full experience list

Portfolio Grid:
  works -> main grid
  projects -> supporting case studies
```

## Quality Bar

- The page should feel like the Figma design, not like a generic Tailwind rewrite.
- Preserve signature colors, hierarchy, section rhythm, image treatment, and memorable motifs.
- Keep responsive behavior professional on desktop and mobile.
- Do not implement a freeform page builder in P0.
- Editing should modify `ResumeData`, not the template structure.

## Verification

Run all relevant checks:

```bash
npm test
npm run lint
npm run build
```

Then verify the rendered page:

- The target template renders from sample `ResumeData`.
- Key Figma sections appear in the same order.
- Repeated content handles more items than the Figma design showed.
- Missing optional content hides cleanly.
- Source/license notes are recorded.
- The page can be opened locally for user review.

## Common Mistakes

- Copying Figma-generated absolute-position JSX directly.
- Treating Figma placeholder text as real product copy.
- Hard-coding exactly two projects because the Figma frame showed two cards.
- Forgetting source/license notes.
- Making the template import sample data directly.
- Adding drag-and-drop, inline editing, or PageConfig complexity before the single-template flow is stable.
