# ViralLens | Chat With Your Documents

ViralLens is a take-home full-stack application for uploading text-based PDFs and asking questions about their contents. Answers include numbered citations with the PDF filename and page number. Each account has its own document library.

## Local setup

Use Node.js 22.3 or newer in the 22 LTS line, npm, a MongoDB Atlas deployment with Vector Search, and a Gemini API key with access to the models listed below. The application was tested on Windows with Node.js 22.12.0. Put the two codebases in sibling folders.

~~~text
workspace/
  Assignment/                                Express backend, this repository
  virallens-frontend-auth/virallens-frontend/  Next.js frontend
~~~

1. In the backend folder, run `npm ci`. Copy `.env.example` to `.env` and fill in the credentials.
2. Create the Atlas Vector Search index described below. Use the same database name in `MONGODB_URI` and in the Atlas index setup. Atlas also needs a database user and a network access rule for the machine running Express.
3. In the frontend folder, run `npm ci`. The frontend uses `http://localhost:3000` by default. For a different backend origin, copy its `.env.example` to `.env.local` and set `BACKEND_URL` before running or building Next.js.
4. In separate terminals, run `npm run dev` in each project. In PowerShell, use `npm.cmd` if the shell blocks the npm PowerShell shim. Open [http://localhost:3001](http://localhost:3001), create an account, then sign in.

### Start both services with one command

After dependency installation and environment setup, run `npm run build` once in each project. Stop any processes already using ports 3000 and 3001. From the backend folder, run:

~~~sh
node scripts/start-local.mjs
~~~

For a different checkout layout, pass the frontend directory as the first argument, for example `node scripts/start-local.mjs ../virallens-frontend`. The launcher runs the built apps together and stops its child processes when interrupted. It starts Express in development mode so the local HTTP cookie works. For development with automatic reload, use the two-terminal setup.

### Environment variables

| Project | Variable | Purpose |
| --- | --- | --- |
| Backend | `PORT` | Express listen port. Use `3000` for local integration. |
| Backend | `MONGODB_URI` | MongoDB connection string including the target database. URL-encode special characters in credentials. |
| Backend | `JWT_SECRET` | Private signing secret for HS256 session tokens. Generate a unique value, for example with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` in a private terminal. |
| Backend | `GEMINI_API_KEY` | Server-side credential for embeddings and answer generation. |
| Backend | `NODE_ENV` | Use `development` for local HTTP. Express adds the `Secure` cookie flag in production, which requires HTTPS for deployment. |
| Frontend | `BACKEND_URL` | Optional server-side Express origin. Defaults to `http://localhost:3000`. Omit any `/api` suffix and rebuild Next.js after changing this for a production build. |

Keep real values in local environment files or a deployment secret store. The frontend needs only the backend origin. There are no shared demo credentials.

### Atlas Vector Search index

In the database configured by `MONGODB_URI`, create a **Vector Search** index named `document_vector_index` on `documentchunks`. If the collection is absent on a fresh database, create an empty collection with that name first. Apply this definition and wait until the index is queryable. Cosine is the setup choice in this example. [MongoDB Vector Search index setup](https://www.mongodb.com/docs/vector-search/indexes/vector-search-type/).

~~~json
{
  "fields": [
    { "type": "vector", "path": "embedding", "numDimensions": 3072, "similarity": "cosine" },
    { "type": "filter", "path": "userId" }
  ]
}
~~~

## Architecture and RAG workflow

| Component | Responsibility |
| --- | --- |
| Next.js App Router and React | Existing auth, library, and chat UI. Next.js rewrites forward same-origin API requests to Express so the browser handles the session cookie. |
| Express routes, controllers, and middleware | JSON and multipart contracts, cookie verification, ownership checks, and orchestration. Multer accepts one PDF in memory. |
| Mongoose and GridFS | Users and bcrypt password hashes, document metadata and versions, chunk text and embeddings, and original PDF bytes in the `pdfs` bucket. |
| Gemini and Atlas Vector Search | Gemini embeds chunks and questions. Atlas retrieves candidates for the authenticated user, and Gemini generates the answer from the surviving candidates. |

1. Upload accepts a multipart PDF and extracts embedded text by page with `pdf-parse`. Text is split into up to 1,000-character chunks with 200-character overlap within each page. The PDF goes into GridFS and the document gets a version and processing status.
2. The backend sends each chunk to `gemini-embedding-001`. It stores the 3,072-value vectors with the account, document, version, page, and chunk index. Successful processing sets the document status to `completed`.
3. Chat embeds the question and searches up to five matching chunks using 100 vector candidates. The pipeline filters by authenticated user ID. The service then checks each result against its current, completed document version and owner.
4. The backend sends the question and retrieved excerpts with numbered source IDs, filenames, and page numbers to `gemini-3.5-flash-lite`. It asks the model to use the excerpts as evidence and treats their contents as untrusted. It checks that all recognized citation IDs exist among the retrieved sources. The frontend renders the answer and links those citations to source details. Missing usable context or invalid citations produce the no-results response.
5. Replacement creates a new version under the same document ID, switches metadata after the new chunks are ready, then attempts to delete old data. Deletion blocks retrieval by marking the document failed before removing its chunks, original file, and metadata.

## API reference

Send JSON with `Content-Type: application/json` where indicated. Use the browser's session cookie for authenticated calls. The browser sends requests to port 3001 and Next.js forwards them to Express on port 3000.

| Method and route | Session | Request and success |
| --- | --- | --- |
| `GET /` | Public | Express smoke endpoint returns a text response. |
| `POST /api/auth/signup` | Public | JSON `{ name, email, password }` returns 201 with user metadata. A duplicate email returns 409. |
| `POST /api/auth/login` | Public | JSON `{ email, password }` returns 200 with user metadata and a `token` cookie. The existing API also returns the JWT in JSON. The frontend relies on the cookie. Invalid credentials return 401. |
| `GET /api/auth/profile` | Required | 200 with `userId`. |
| `POST /api/auth/logout` | Public | 200 and a cookie-clearing header. |
| `GET /api/documents` | Required | 200 with `documents`, scoped to the current user. |
| `POST /api/documents/upload` | Required | Multipart field `file` returns 201 with `document` after PDF processing. A PDF without readable text can return 422. |
| `PUT /api/documents/:id` | Required | Multipart field `file` returns 200 with updated `document`. Replacement requires an owned, completed document. |
| `DELETE /api/documents/:id` | Required | 200 after deleting the owned document and its stored data. |
| `POST /api/chat` | Required | JSON `{ question }` returns 200 with `{ answer, sources }`. Blank questions return 400. |

Missing or invalid sessions return 401 on protected routes. Cross-user replace/delete requests return 404. Citation sources include `sourceId`, `documentId`, `fileName`, `pageNumber`, `chunkIndex`, and vector `score`. An answer without usable evidence is returned with an empty sources array.

## Technical decisions and trade-offs

- **Same-origin cookie auth.** Next.js forwards credentials from the browser without client-managed token storage. bcrypt hashes passwords and Express sets an HTTP-only, SameSite=Lax cookie with a one-day lifetime. Logout clears the cookie. There is no server-side token revocation list, so a previously issued JWT can remain valid until expiry.
- **MongoDB-backed originals and retrieval.** GridFS, metadata, and vectors share one database deployment. This simplifies setup but makes MongoDB availability and vector index readiness part of the application's critical path.
- **Version-aware retrieval.** Chunk ownership is filtered in Atlas and checked again against the document record. This excludes stale versions from answers while the index catches up. Old chunks can briefly occupy top retrieval slots, which can reduce recall.
- **Synchronous ingestion.** The request waits for parsing, embeddings, and persistence so the UI can report completion. Memory usage and latency increase with file size, page count, provider throttling, and the number of chunks. There is no background queue or automatic upload retry.
- **Citations and bounded context.** Citations make it possible to trace the answer to a filename and page. Numeric citation validation checks source IDs and does not independently prove that a claim follows from the cited text. The UI shows citation metadata and does not include a PDF viewer or download endpoint.

## Limitations and privacy

- **Indexing delay.** A successful upload or replacement reflects database writes. Atlas updates its vector index asynchronously. An immediate question may return no relevant information, even for a completed document. Retry after the index has had time to refresh. There is no per-document index-ready signal.
- **PDF parsing.** Use a text-based PDF smaller than 10 MiB. Image-only scans need external OCR. Password-protected, malformed, or complex-layout files can fail or extract in an unexpected order. Tables and diagrams are not reconstructed semantically.
- **AI data flow.** The original PDF bytes are stored in MongoDB GridFS. Document chunks and questions are sent to Gemini for embedding. Answer generation also sends the question, selected excerpts, filenames, and page numbers. Google describes different rules for paid and unpaid usage, including possible product improvement and human review under unpaid terms, and limited logging under paid terms. Use synthetic data for review and verify the applicable terms before sending confidential material. Deleting in ViralLens removes application data from its storage and does not control provider-side retention. [Gemini API data-use terms](https://aistudio.google.com/docs/terms).
- **Product scope.** Chat searches the user's completed library and handles each question independently. Conversations live on the current page and are cleared on reload. Retrieval quality depends on the text extraction, index, model, and question. The demo uses a small synthetic corpus.
- **Verification limits.** Verification used the configured Atlas cluster. Provisioning a fresh cluster, load and concurrency testing, production HTTPS deployment, and adversarial prompt-injection evaluation were outside this submission check. No claim is made about OCR or scanned PDF support.

## Verification

Run `npm run build` in both projects and `npm run typecheck` in the frontend. The builds and frontend type check passed. Live Chrome tests covered signup, cookie-based login and reload, PDF upload/list/replace/delete, answers before and after replacement, source links, and logout. A 10,485,741-byte synthetic PDF passed through the production frontend proxy. Early chat requests sometimes returned no evidence, and retrying after index refresh produced the expected citations.

A separate live two-account smoke test verified owner-only listing, 404 responses for another user's replace/delete attempts, and a cited owner answer that the second account could not retrieve. Every protected route returned 401 without a cookie and profile also returned 401 with an invalid cookie. The temporary cross-user test PDF was deleted after verification. These are live check results. The existing `src/testEmbedding.ts` and `src/testVectorSearch.ts` files are developer diagnostics.

The one-command launcher started both built services in a live smoke test on spare localhost ports. Its defaults are 3000 and 3001. The launcher reports when a port is occupied.

The submission check scanned the five reachable backend commits and both local submission trees for private files, common credential patterns, and the configured secret values. It found no matches. The provided frontend snapshot shipped without Git metadata, so earlier frontend history could not be scanned.

## AI-assisted development

An AI coding assistant helped extend the existing frontend by reading the backend contracts, wiring document replacement and sourced chat, and adding loading and error feedback. It also helped write the submission docs and run browser and HTTP smoke checks. The implementation uses Gemini at runtime for embeddings and answer generation. Test outcomes above reflect observed application behavior.

See [AI_USAGE.md](AI_USAGE.md) for the AI usage disclosure.

See [DEMO.md](DEMO.md) for the recording script and [SUBMISSION.md](SUBMISSION.md) for the Git submission commands.
