# AWS Student Builder Groups – SVREC Cloud Learning Hub

A lightweight, responsive learning portal for students exploring AWS cloud
fundamentals. It brings together a staged learning roadmap, a seven-day starter
challenge, official AWS learning links, and beginner project ideas.

This is a static website. It does not connect to AWS accounts or provide
verified course completion. Student feedback is submitted directly through
Google Forms.

## Features

- Six-stage learning roadmap with expandable topics and browser-local progress.
- Seven-day starter challenge with independent completion, progress display,
  and browser-local persistence.
- Searchable, filterable AWS resource catalogue with alphabetical sorting and
  card/list views.
- Twelve independently expandable answers to common student questions.
- Embedded Google Forms student feedback; responses are handled by Google Forms
  and are not stored by the learning hub.
- Three beginner project ideas with expandable detail, explored-state tracking,
  and filters.
- Five after-workshop learning steps with links back to the roadmap and
  resources.
- Responsive navigation, keyboard support, reduced-motion handling, and
  scroll-triggered reveals.
- No framework, package manager, backend, or build step.

Learning progress is stored in this browser's `localStorage` and is not synced
between browsers or sent to the site owner. Feedback is submitted through
Google Forms and is subject to Google's own handling and privacy policies.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser APIs: `localStorage`, `IntersectionObserver`, and `matchMedia`

DM Sans and Manrope are requested from Google Fonts when online; system font
fallbacks are defined for offline use. The site has no analytics or tracking
scripts.

## Folder structure

```text
.
├── index.html
├── README.md
├── assets/
│   └── images/
│       └── cloud-favicon.svg
├── css/
│   ├── variables.css
│   ├── style.css
│   └── responsive.css
└── js/
    ├── data.js
    ├── main.js
    ├── roadmap.js
    ├── challenge.js
    ├── projects.js
    ├── after-workshop.js
    └── faq.js
```

All local stylesheet, script, and favicon references are relative to
`index.html`. The illustrations are inline SVG/CSS; the favicon is a generic
cloud icon, not an AWS or college logo.

## Run locally

From the project directory, start a local static server:

```powershell
py -m http.server 8000
```

Open <http://localhost:8000/> in a browser. Stop the server with `Ctrl+C`.
Visual Studio Code's Live Server extension can also serve the project. A local
server is recommended over opening the file directly so browser storage and
relative asset loading behave consistently.

## Deploy with GitHub Pages

1. Push the project files to a GitHub repository, keeping `index.html` at the
   repository root.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the publishing branch (for example, `main`) and the `/(root)` folder,
   then save.
5. Wait for the Pages deployment to finish and open the URL shown in the Pages
   settings.

Repository Pages sites are served under a path such as
`https://<owner>.github.io/<repository>/`. Keep local CSS, JavaScript, and any
future image paths relative (for example, `css/style.css` or
`assets/images/college-logo.svg`); do not change them to root-relative paths
such as `/css/style.css`. In-page navigation uses fragment links and works
under a repository subpath.

## Content verification checklist

- [x] The site contains six roadmap stages, seven challenge days, eight AWS
  resource entries, three project ideas, and five after-workshop steps.
- [ ] Compare the final wording and resource selection against the supplied
  AWS Student Roadmap and Resources PDF before release. That PDF was not present
  in this project workspace for this review, so exact PDF-to-site verification
  remains outstanding.
- [x] Checked the listed resource URLs against current AWS-hosted pages during
  this review. Recheck access requirements, eligibility, and pricing before
  future releases because these details can change.
- [ ] Check the deployed GitHub Pages URL and repository subpath in a browser.

## Branding asset replacement

The current header uses an **SVREC text placeholder**. No valid local logo files
are required or used. Replace the placeholder only with an approved SVR
Engineering College asset and any required permissions. Put the asset in a
project subfolder such as `assets/images/` and reference it with a relative
path. Give an informative logo image appropriate alternative text, preserve
its aspect ratio, and provide a text fallback.

Do not draw or approximate AWS or college logos. Use AWS branding assets only
when their use is approved and follows AWS brand guidance. The plain text
identifiers and inline educational illustrations are not logo assets. Do not
add language that implies AWS endorsement.

## Disclaimer

“This independent learning hub links to AWS resources and is not an AWS-issued
certification or endorsement.”

AWS resource names and links are provided for educational navigation. This
site does not guarantee free usage, prevent charges, issue certificates, or
verify that a student completed a lesson or project. Check AWS terms, pricing,
permissions, and cleanup instructions before creating resources.