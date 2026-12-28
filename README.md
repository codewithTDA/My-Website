# My-Website

## Legal blog and API configuration

The blog uses the Express/MongoDB backend in `../backend`.

1. In a terminal, open `../backend`, run `npm install`, and configure the environment variables below in its `.env` file.
2. Start the API with `npm start`; MongoDB must be reachable through `MONGO_URI`.
3. Serve this folder with a static web server (for example, VS Code Live Server on port 5500). Open `index.html`, `blog.html`, or `publish-blog.html` as needed.

Visitors can browse the public pages without logging in. After 15 minutes in the same browser tab, they are redirected to the registration page.

The shared `js/api-config.js` picks `http://localhost:3000/api` when the site is opened on `localhost` or `127.0.0.1`, and `https://backend-c1r9.onrender.com/api` on the live site. Blog, login, registration, contact, and feedback requests use this setting. To use a different backend, set `window.BACKEND_API_ORIGIN` before loading `js/api-config.js`.

Configure these backend environment variables:

- `MONGO_URI` — MongoDB connection string.
- `JWT_SECRET` — secret used by the existing login endpoints.
- `BLOG_ADMIN_KEY` — a long, unique private key required to create, edit, or delete posts from `publish-blog.html` and publish question entries from the Public button on either question page. Keep it only in the backend `.env` file and do not commit it.
- `FRONTEND_URL` — public frontend origin used by generated article links. The backend defaults to the correct hosted or local frontend URL.
- `BACKEND_PUBLIC_URL` — public origin for API-hosted cover images. The backend defaults to the correct hosted or local URL.

For the Render deployment, set `NODE_ENV=production`, `FRONTEND_URL=https://lownotes.vercel.app`, and `BACKEND_PUBLIC_URL=https://backend-c1r9.onrender.com` in the backend service's environment settings, then redeploy. Local development uses localhost defaults. Restart the backend after changing environment variables.

### Mid-term questions

The homepage links to separate English and Hindi question pages. Each page lists subject names; selecting a subject filters its published questions, and opening a question fetches its answer. The Public button opens a form protected by `BLOG_ADMIN_KEY` to publish a question. Each question also has an Edit action that uses the same protected form to update its subject, question, summary, answer, or optional PDF attachment. Attached PDFs are rendered to canvas beneath the answer without download/print controls. The language is taken from the page where the form was opened.

- `GET /api/ictanswer?language=en` — published English question summaries.
- `GET /api/ictanswer?language=hi` — published Hindi question summaries.
- `GET /api/ictanswer/subjects?language=en` — English question subjects and suggested subjects.
- `GET /api/ictanswer/subjects?language=hi` — Hindi question subjects and suggested subjects.
- `GET /api/ictanswer/:slug?language=en` — one published English question and answer.
- `GET /api/ictanswer/:slug?language=hi` — one published Hindi question and answer.
- Add `&subject=...` to the listing endpoint to filter to one subject.
- `POST /api/admin/ictanswer` — add a published question; requires the `x-admin-key` header and accepts multipart form data with an optional `answerPdf` file (PDF, up to 15 MB).
- `PUT /api/admin/ictanswer/:slug` — edit a published question; requires the `x-admin-key` header and accepts the same multipart fields. Leave the PDF field empty to keep the current file, or select “Remove current PDF” to detach it.

The existing question seed data is English Contract Act material only. Hindi questions must be added through the Hindi page's form. The subject dropdown uses the same subject list shown on the page. The question number is unique within each language and subject. Run `npm run seed:ict-answers` after deploying the schema change to synchronize the MongoDB indexes and update the existing English seed records.

### Blog API

- `GET /api/blogs?page=1&limit=20` — published article summaries.
- `GET /api/blogs/:slug` — one published article.
- `GET /api/blogs/search?q=ordinance` — up to 10 matching article summaries.
- `GET /api/admin/blogs` — list posts for the admin panel.
- `POST /api/admin/blogs` — publish an article; accepts multipart form data with optional `image` and `articlePdf` files.
- `PUT /api/admin/blogs/:id` — edit an article; accepts the same multipart fields. Leave `articlePdf` empty to keep the current file, or set `removeArticlePdf=true` to detach it.
- `DELETE /api/admin/blogs/:id` — delete an article.

All admin endpoints require the key in the `x-admin-key` header. The admin editor uses Quill rich text; the backend sanitizes saved article HTML before returning it to readers. Select a JPG, PNG, or WebP cover image from your computer (up to 5 MB), and optionally attach a PDF (up to 15 MB) to display in the published article's canvas viewer. Uploaded cover images are stored in `backend/uploads/blog-images`; PDF binaries are stored in MongoDB GridFS, while MongoDB keeps their public URL and original filename with the article. The PDF.js viewer has no download/print controls and renders pages to canvas, which discourages casual saving but cannot prevent determined users from retrieving files sent to their browser. Unsent article text is automatically saved to the current browser's local storage, so it can be recovered after closing the page or restarting the computer. Selected image and PDF files must be selected again if the page is closed before publishing.

Uploaded cover images on Render must be stored on a persistent disk to survive service restarts and redeploys. PDFs uploaded after this GridFS change persist in MongoDB and do not need a Render disk.

Question-answer PDFs are also stored in MongoDB GridFS; their URL and original filename are stored with the question. PDFs uploaded before this change are not moved automatically: while their old local files still exist they continue to be served, but re-upload them through the edit form to store them in GridFS. Canvas rendering and disabled browser controls discourage casual saving but cannot prevent determined users from retrieving data delivered to their browser.
