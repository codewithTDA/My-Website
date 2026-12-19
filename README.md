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
- `BLOG_ADMIN_KEY` — a long, unique private key required to create, edit, or delete posts from `publish-blog.html`. Keep it only in the backend `.env` file and do not commit it.
- `FRONTEND_URL` — public frontend origin used by generated article links. The backend defaults to the correct hosted or local frontend URL.
- `BACKEND_PUBLIC_URL` — public origin for API-hosted cover images. The backend defaults to the correct hosted or local URL.

For the Render deployment, set `NODE_ENV=production`, `FRONTEND_URL=https://lownotes.vercel.app`, and `BACKEND_PUBLIC_URL=https://backend-c1r9.onrender.com` in the backend service's environment settings, then redeploy. Local development uses localhost defaults. Restart the backend after changing environment variables.

### Blog API

- `GET /api/blogs?page=1&limit=20` — published article summaries.
- `GET /api/blogs/:slug` — one published article.
- `GET /api/blogs/search?q=ordinance` — up to 10 matching article summaries.
- `GET /api/admin/blogs` — list posts for the admin panel.
- `POST /api/admin/blogs` — publish an article.
- `PUT /api/admin/blogs/:id` — edit an article.
- `DELETE /api/admin/blogs/:id` — delete an article.

All admin endpoints require the key in the `x-admin-key` header. The admin editor uses Quill rich text; the backend sanitizes saved article HTML before returning it to readers. Select a JPG, PNG, or WebP cover image from your computer (up to 5 MB); the backend validates it and stores it in `backend/uploads/blog-images`. Unsent article text is automatically saved to the current browser's local storage, so it can be recovered after closing the page or restarting the computer. The selected image file itself must be selected again if the page is closed before publishing.

Uploaded images on Render must be stored on a persistent disk to survive service restarts and redeploys. Without one, files on the service's local filesystem may be removed when the service restarts.
