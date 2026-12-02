Bibek KR. FULL STACK DEVELOPER PORTFOLIO
================================

1. Project overview
This is a responsive React portfolio for a full stack developer working with HTML,
CSS, JavaScript, Python, Flask, SQL, and Docker. It includes a hero section,
profile and skills, resume download/upload, project management, contact links,
an editable Journey timeline, WhatsApp, a contact form with a local admin inbox,
theme switching, animations, toasts, and accessible modal dialogs.

The original single-file portfolio was preserved and moved into a Vite React
project. Storage and file-validation logic was centralized, and browser fallbacks
were added for environments that do not provide the original window.storage API.

2. Technologies used
- React
- JavaScript (ES6+)
- JSX
- CSS
- Vite
- Lucide React icons
- Browser localStorage / an optional window.storage-compatible API

3. Folder structure
portfolio/
  public/
    images/
    icons/
    assets/
  src/
    assets/
      images/
      icons/
    components/
      common/
      sections/
      admin/
    hooks/
      useReveal.js
    services/
      storageService.js
    data/
    utils/
      validation.js
      fileUpload.js
    styles/
    App.jsx
    main.jsx
  .env.example
  .gitignore
  index.html
  package.json
  vercel.json
  README.txt

4. Prerequisites
- Windows 10/11, macOS, or Linux
- Node.js 20.19 or newer, or Node.js 22.12 or newer
- npm compatible with your Node.js installation

5. Installation
Open a terminal in the portfolio folder:
cd portfolio
npm install

6. Development server
npm run dev
Open the URL printed by Vite, usually http://localhost:5173.

7. Environment variables
No environment variable is required for the current app. .env.example documents
VITE_API_BASE_URL as a placeholder for a future backend. Vite variables exposed
to the browser must start with VITE_. Never place private credentials in them.

8. Production build
npm run build
The deployable files are written to portfolio/dist.

9. Local production preview
npm run preview
Open the URL printed in the terminal.

10. Deployment
Deploy the dist folder to a static host such as Vercel, Netlify, or GitHub Pages.
The included vercel.json provides SPA refresh fallback for Vercel.
The included netlify.toml provides the Netlify build and SPA rewrite settings.
For a GitHub Pages project site hosted below /repository-name/, configure that
base path in vite.config.js before building; the default configuration targets
a domain root.

Before publishing, replace https://example.com/ in public/sitemap.xml with the
real deployed website address. Remove or replace any placeholder social URLs and
contact details in src/App.jsx and index.html.

SEO and social preview note:
The app renders its portfolio content with JavaScript, so some search crawlers
and social preview bots may not see the content in the initial HTML. For stronger
search and sharing support, add prerendering or server-side rendering and set a
canonical URL and Open Graph image after choosing the real production domain.

General Vercel deployment:
npm install -g vercel
vercel

Manual Netlify-style deployment:
npm run build
Upload the contents of dist to the hosting provider.

11. Admin functionality
Open the Admin button in the navigation bar. The original demo password is
bibek123. It is only a client-side demo and is not secure authentication.
After login, the app allows hero/about/contact and social-link editing,
Journey milestone year/duration/title/description editing and add/delete
actions, project add/edit/delete, resume upload/download, and inbox read/delete
actions. The WhatsApp link uses the editable phone number in Contact settings.

The demo login uses a SHA-256 client-side hash. A password hash in frontend code
does not protect data or provide server authorization.

12. Data-storage limitations
Portfolio settings, project data, themes, resume uploads, and contact messages
are stored in browser storage. localStorage is not a database and data can be
lost or cleared. Content is not shared across devices or browsers.
The default profile photo is served from public/images/profile.jpg. Images
uploaded through the admin and uploaded PDFs are stored as Base64 data and
should remain small. This app limits images to 4 MB and PDFs to 10 MB before
conversion.

Admin edits are saved only in the current visitor's browser. They do not update
the files hosted on Vercel or Netlify and are not visible to other visitors.
To publish changes without a backend, edit the default data in src/App.jsx,
run npm run build, and deploy the updated dist folder.

An uploaded resume is also only stored in that browser. To publish a resume to
all visitors, put the PDF in public/assets and update the default resume data
in src/App.jsx to reference the deployed public file.

13. Contact form limitations
The contact form stores messages locally for the admin inbox. It does not send
email and does not deliver messages to a server. The "Reply via Email" control
opens the visitor's mail application with a reply draft.

For real delivery, integrate a backend endpoint or email service and add proper
spam protection, rate limiting, validation, and consent handling.

14. Security considerations
- Do not add real passwords or secrets to the frontend.
- Do not claim SHA-256 or localStorage provides authentication.
- Add server-side authentication and authorization before exposing admin APIs.
- Validate files and form values again on any future backend.
- Use HTTPS in production.
- Do not place API private keys in VITE_ variables.

15. Troubleshooting
If a page is blank:
- Ensure you ran npm install.
- Restart the dev server.
- Check the browser console for missing or invalid imports.

If uploaded images or PDFs fail:
- Use an allowed image format or PDF.
- Reduce the file below the configured size limit.

If changes do not appear after data edits:
- Confirm localStorage is enabled in the browser.
- Clear only the site data for this app, then reload.

If a hosted page shows 404 after refreshing:
- Configure SPA fallback rewrites so all paths return index.html.

16. Future backend integration
Replace storageService methods and add a real API service for:
- authenticated admin login
- portfolio CRUD
- file upload
- contact submission
- message read/delete operations

Keep VITE public configuration separate from private server credentials.
Add database migrations and server-side authorization before deploying.
