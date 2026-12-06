# Requirements baseline

## Target audience
University instructors, classmates and prospective professional collaborators.

## User goals
Understand the student’s background, skills, projects and plans; browse in a preferred language; find a professional contact.

## Scope
Single-page personal portfolio with eight sections: intro, education, subjects, activities, projects, plans, contact and privacy. English, Russian and Kazakh. Static HTML/CSS/JavaScript on InfinityFree.

## Constraints
Deadline 6 December 2026 23:59 UTC+5; free hosting; public GitHub repository; exact course schema and browser markers; truthful content; individual work.

## Risks
Hosting activation delay: register early. Translation errors: student review. Mobile overflow: test at 375 px. Privacy exposure: inspect files before committing. AI errors: inspect and test outputs. Missing supervision: record actual checkpoint status.

## Exclusions
Authentication, database, analytics, contact form, private photos, paid services and unsupported achievements.

## Backlog and iterations
Iteration 1: requirements, design, content inventory, semantic prototype, translations and core sections. Iteration 2: complete navigation and contact, responsive and accessibility refinements, tests, review, deployment and release evidence. Both iterations are planned, not claimed completed. All requirements are mandatory; prioritize a working core before polish.

## Baseline IDs
- **FR-01**: Switch between Kazakh, Russian and English from the main page.
- **FR-02**: Display a truthful personal introduction and education history.
- **FR-03**: Display selected subjects and learning outcomes.
- **FR-04**: Display activities and achievements without unsupported claims.
- **FR-05**: Display selected projects and their status.
- **FR-06**: Display future study and career plans.
- **FR-07**: Provide working email and GitHub contact links and a privacy statement.
- **FR-08**: Navigate to all eight content sections using accessible internal links.
- **NFR-01**: Responsive layout: no horizontal overflow at 375 px and 1440 px.
- **NFR-02**: Usability: language controls and section navigation remain easy to locate.
- **NFR-03**: Accessibility: semantic landmarks, keyboard operation, visible focus and WCAG AA text contrast.
- **NFR-04**: Privacy: no private identifiers in website content, no tracking or collection of visitor data by application code.
- **NFR-05**: Security: HTTPS deployment, no secrets, no authentication or untrusted HTML injection.
- **NFR-06**: Performance: initial local site assets under 500 KB, excluding hosting overhead.
- **NFR-07**: Maintainability: separate HTML, CSS, JavaScript and translation data; document run instructions.
- **US-01**: As a visitor I want to read the portfolio in my preferred language.
- **AC-01**: Given the home page, When I select each language, Then all essential content and metadata change and HTML lang matches the selection.
- **US-02**: As a visitor I want to understand the student’s education.
- **AC-02**: Given the home page, When I visit education, Then KBTU, major and previous school are displayed.
- **US-03**: As a visitor I want to understand the student’s learning.
- **AC-03**: Given the home page, When I visit subjects and activities, Then both sections contain accurate descriptions.
- **US-04**: As a visitor I want to evaluate the student’s practical skills.
- **AC-04**: Given the home page, When I visit projects and plans, Then project status and future goals are clearly described.
- **US-05**: As a visitor I want to contact the student safely.
- **AC-05**: Given the contact section, When I inspect the contact links and privacy statement, Then the email and GitHub destinations are correct and the privacy statement is visible.
- **US-06**: As a visitor I want to browse the portfolio easily.
- **AC-06**: Given the page at desktop or mobile width, When I activate each navigation link using keyboard or pointer, Then the intended section is reached without horizontal overflow.
