PHASE 3 — INITIAL WEBSITE IMPLEMENTATION

Read AGENTS.md, both reference PDFs, the requirements CSV, privacy documentation, architecture documentation, diagrams and wireframes.

Implement the first usable website version in src/.

CONTENT BASELINE
- Name: Yegor Gorokvodatskiy
- Education: KBTU, Information Systems, previous School No. 32.
- Academic learning: programming, algorithms and data structures, databases, computer networks and web development.
- Interests: game development, computer graphics, software engineering and 3D modelling.
- Projects:
  1. Unity magic combat game prototype.
  2. Smart Campus Room Availability academic project.
  3. Django and Angular movie platform academic project.
  4. Python/Pygame academic applications.
- Technical experience: Python, C#, Unity, Blender, JavaScript, Angular, Django and PostgreSQL.
- Future plans: develop software engineering and game development skills.
- Public contact: y_gorokhvodatskiuy@kbtu.kz
- GitHub: https://github.com/ImNotAKomkommer

Describe these conservatively as learning experience,
coursework or prototypes. Do not invent achievements,
certificates, grades, employment or completed products.

VISUAL DIRECTION
Create an original, polished developer portfolio.
Use a dark graphite background, muted green accents,
strong typography, generous whitespace, subtle CSS
animations and original geometric graphics.

Avoid generic AI landing-page aesthetics, excessive
gradients, excessive rounded cards and unnecessary
decorations. Prioritize readability and personality.

IMPLEMENTATION
1. Use semantic HTML5, CSS and vanilla JavaScript.
2. No backend, authentication, external frameworks,
   paid services or runtime dependencies.
3. Separate translations from presentation.
4. Provide complete English, Russian and Kazakh content,
   including navigation, metadata, accessibility labels,
   contact and privacy information.
5. English is the initial language, consistent with the
   approved project design baseline.
6. Update document.documentElement.lang and page title
   when switching languages.
7. Keep language switching accessible on mobile.
8. Include exact data-testid attributes:
   lang-kk, lang-ru, lang-en.
9. Include all eight exact data-section values:
   intro, education, subjects, activities,
   projects, plans, contact, privacy.
10. Support mobile screens at 375px without horizontal
    overflow. Support keyboard navigation, visible focus,
    adequate contrast and reduced-motion preferences.
11. Use UTF-8, meaningful titles and viewport metadata.
12. Use relative local asset paths and HTTPS external links.
13. Do not expose student ID on the website.
14. Ensure the site can be deployed by copying src/
    directly into InfinityFree htdocs.

ENGINEERING EVIDENCE
- Save this exact initial implementation prompt in
  docs/evidence/initial-prompt.md.
- Preserve the actual first usable website output in
  docs/evidence/first-output/ before later refinements.
- Record this real implementation exchange in
  ai/exchange-02.md.
- Preserve the complete response accurately.
- Update documentation if implementation decisions
  differ from the planned design.
- Do not mark unexecuted tests as passed.
- Do not fabricate teacher supervision checkpoints.
- Do not commit automatically.

Run a basic local smoke check if possible.

Report all created files, implementation decisions,
actual checks performed and remaining issues.