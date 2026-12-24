# Google Cloud setup (Phase 3 prerequisite)

This project intentionally contains no Google credentials. The browser application will use each household member's Google account and a public OAuth client ID only.

## 1. Create the household storage

1. Create the `Family Kitchen` folder in Google Drive and share it with both household accounts as **Editor**.
2. Create `Recipe Photos` and the category subfolders below it.
3. Create the `Recipes` Google Spreadsheet with `Recipes`, `Ingredients`, `Steps`, and `Categories` tabs using the headers in the project README.
4. Copy the spreadsheet ID, `Recipe Photos` folder ID, and the ID of each category folder. These values are identifiers, not secrets, but keep them out of public documentation if the repository is public.

## 2. Configure Google Cloud

1. Create/select a Google Cloud project.
2. Enable **Google Sheets API** and **Google Drive API**.
3. Configure Google Auth Platform / OAuth consent screen. For an external testing app, add both household Google accounts as test users. Complete the required consent-screen app details before publishing.
4. Create an OAuth 2.0 client of type **Web application**.
5. Add JavaScript origins:
   - `http://localhost:5173` (Vite's default development origin)
   - `https://zengtaowang.github.io` (repository Pages origin)
   - the production custom-domain origin, if one is later used

Do not create or add a client secret to this static application. The OAuth client ID is public by design; the client secret is not safe in browser code.

## 3. Local environment

Copy `.env.example` to `.env.local` and fill in the `VITE_` identifiers. Photos require a folder ID for every category; uploads are placed directly in the matching category folder. `.env.local` is ignored by Git.

Phase 3 uses Google Identity Services to request short-lived access tokens. Initial sign-in requests Sheets, identity, and the narrow `drive.file` permission so the app can securely render uploaded photos through the Drive API. Tokens are not persisted in localStorage.

## Scope decision to validate in Phase 3

Recipe-table writes require `https://www.googleapis.com/auth/spreadsheets`. Drive photo upload and management should use the narrowest viable scope. `https://www.googleapis.com/auth/drive.file` is preferable when the Picker/app-created-file model supports the chosen shared-folder flow; otherwise its limitation needs to be tested and documented before asking for broader Drive access. Do not introduce a restricted Drive-wide scope without that validation.

## GitHub Pages

In the GitHub repository settings, set Pages **Source** to **GitHub Actions**. The included workflow deploys the `dist` folder after a successful build. Its default Vite base is `/family_recipe/`; set `VITE_BASE_PATH=/` only when deploying to a custom domain.
