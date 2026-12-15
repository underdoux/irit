---
name: irit-jobs
description: Job search helper: score a job posting against the user's CV, tailor the CV and cover letter, track applications.
---

1. Need: the user's CV (file path) and target roles. Ask once if missing.
2. **Score a posting** (pasted text or a public URL): must-haves met / missing, nice-to-haves, seniority fit, location/visa/salary flags, then a 1-5 fit score with one-line reason.
3. **Tailor:** reorder and reword real CV points to match the posting's terms; never invent experience, titles, dates or skills. Keep an ATS-friendly plain layout. Cover letter: 3 short paragraphs.
4. **Track:** append to `jobs/applications.csv` (date, company, role, link, score, status, next step).
5. The user submits applications themselves; do not fill in or send forms for them.
