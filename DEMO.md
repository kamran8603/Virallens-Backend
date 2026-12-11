# ViralLens demo recording script

**Target length** 2 minutes. Record the app at localhost:3001 with the backend already running. Use a disposable account and two synthetic one-page PDFs. Keep credentials, environment files, and terminal history out of the recording. Use a password manager or start at the signed-in screen if credentials might be visible.

| Time | On screen | Say |
| --- | --- | --- |
| 0:00-0:15 | Show the sign-in screen, then switch to the signed-in workspace. | "ViralLens lets each account manage its own PDF library and ask questions grounded in those documents." |
| 0:15-0:35 | Upload `orchard-brief.pdf`, containing "The Orchard pilot launch code is BLUE FINCH." Show the completed status. | "The backend stores the original PDF, extracts page text, and indexes the text chunks for retrieval." |
| 0:35-0:55 | Ask "What is the Orchard pilot launch code?" Click the numbered citation and show the filename and page. | "The answer comes with a citation to the PDF and page used as evidence. Retrieval is scoped to the signed-in account." |
| 0:55-1:20 | Replace the first PDF with `orchard-brief-revised.pdf`, containing "The Orchard pilot launch code is GOLDEN HERON." Show the new filename and ask again to get the new answer. | "Replacing the PDF keeps the document ID and creates a new version. Atlas can take a moment to index the replacement, so I'll retry if chat reports no relevant information." |
| 1:20-1:40 | Confirm deletion, show the empty library, then sign out. | "Deletion removes the document and its stored chunks. Signing out clears the session cookie." |
| 1:40-2:00 | Close on the sign-in screen or README. | "I verified with two accounts that a second user cannot list, modify, delete, or retrieve another user's documents. This demo uses synthetic text-based PDFs. Gemini processes text and questions, and scanned PDFs need OCR before upload." |

Allow a pause or use a clearly labeled cut if vector search needs time to catch up. Show the live answer and citation after the retry.
