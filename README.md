# Family Kitchen — Project Specification

**Project:** Family Kitchen  
**Version:** 1.0  
**Status:** Initial Development  
**Primary users:** Two household members  
**Project type:** Responsive Web Application  
**Repository:** GitHub  
**Hosting:** GitHub Pages

---

# 1. Project Overview

Build a personal household recipe management web application called **Family Kitchen**.

The application will allow two household members to collaboratively manage their family recipes, upload food photos, organize recipes into categories, and use a randomized recipe roulette to decide what to cook.

The application should work on:
- Desktop browsers (Mac and Windows)
- Mobile browsers (iOS and Android)
- Tablets

Both household members must have equal permissions to create, view, edit, and delete recipes and upload or replace recipe photos.

The application should have a warm, modern, minimal, and inviting visual style.

## Core Product Goals

1. Build a centralized household recipe collection.
2. Allow two users to collaboratively manage all recipes.
3. Make recipes easy to browse, search, and organize.
4. Provide a fun roulette feature for random meal selection.
5. Keep all recipe data and photos in the household's own Google account ecosystem.
6. Avoid vendor lock-in and make data export straightforward.

# 2. Technology Stack

Use the following technologies unless repository inspection identifies a compelling technical reason to adjust them.

| Component | Technology |
|---|---|
| Frontend | React |
| Language | JavaScript or TypeScript (prefer TypeScript) |
| Styling | CSS / CSS Modules |
| Build tool | Vite |
| Hosting | GitHub Pages |
| Structured data | Google Sheets API |
| Photo storage | Google Drive API |
| Authentication | Google Identity Services |
| API integration | Google APIs |
| Version control | Git / GitHub |

## Important Architecture Decision

The application is a static React application hosted on GitHub Pages.

Google Sheets and Google Drive are the persistent data storage systems.

Use Google OAuth authorization to allow each household member to access the shared Google Drive folder and spreadsheet.

Prefer direct Google API integration through authenticated user sessions.

Do not expose OAuth client secrets, service account private keys, or other credentials in frontend code.

An Apps Script integration may be considered if a specific backend operation requires it, but do not assume that an Apps Script Web App can be called cross-origin from GitHub Pages without testing. Document and validate the integration approach before implementation.

## Shared Google Drive Structure

The household will maintain a shared Google Drive folder:

```text
Family Kitchen/
├── Recipes (Google Spreadsheet)
├── Recipe Photos/
│   ├── Meat/
│   ├── Vegetables/
│   ├── Soups/
│   ├── Desserts/
│   ├── Staples/
│   └── Other/
└── Backups/
```

Both users must have Editor access to the shared folder.

Both users authenticate with their own Google accounts.

Do not store recipe data exclusively in browser localStorage.

# 3. Recipe Categories

Support the following default categories:

| Category ID | Category Name |
|---|---|
| vegetables | 素菜 |
| meat | 荤菜 |
| soup | 汤类 |
| dessert | 甜品 |
| staple | 主食 |
| other | 其他 |

Categories should be configurable in the future.

Each recipe should also support multiple tags.

Example tags:
- 川菜
- 粤菜
- 家常菜
- 早餐
- 快手菜
- 节日菜
- 烘焙

A recipe should belong to one primary category and may have multiple tags.

# 4. Recipe Data Model

Design the Google Sheets data structure to support future expansion.

Use a stable unique recipe ID (UUID) rather than using row numbers as identifiers.

## Sheet: Recipes

Suggested columns:

| Field | Description |
|---|---|
| recipe_id | Unique UUID |
| name | Recipe name |
| category_id | Primary category |
| description | Short description |
| cover_photo_id | Google Drive file ID |
| cover_photo_url | Optional display URL |
| cooking_time | Estimated minutes |
| difficulty | Easy / Medium / Hard |
| servings | Number of servings |
| tags | Associated tags |
| favorite | Boolean |
| rating | Optional rating |
| created_by | Google account email |
| created_at | Creation timestamp |
| updated_by | Last editor |
| updated_at | Last modification timestamp |
| is_deleted | Soft-delete flag |

## Sheet: Ingredients

| Field | Description |
|---|---|
| ingredient_id | Unique ID |
| recipe_id | Associated recipe |
| name | Ingredient name |
| quantity | Amount |
| unit | Measurement unit |
| sort_order | Display order |

## Sheet: Steps

| Field | Description |
|---|---|
| step_id | Unique ID |
| recipe_id | Associated recipe |
| step_number | Sequence number |
| instruction | Cooking instruction |
| photo_id | Optional step photo |

## Sheet: Categories

| Field | Description |
|---|---|
| category_id | Unique ID |
| category_name | Display name |
| sort_order | Display order |

## Sheet: MealPlan (Future)

Reserve the structure for future weekly meal planning.

Do not implement this feature in Version 1 unless the core requirements are already complete.

# 5. Core Features — Version 1

## 5.1 Home Dashboard

The homepage should include:

- Family Kitchen branding.
- Welcome section.
- Recipe count.
- Category shortcuts.
- Recently added recipes.
- Favorite recipes.
- Random recipe recommendation.
- Prominent roulette entry point.

The interface should be visually appealing and not overcrowded.

## 5.2 Recipe Library

Display recipes as responsive image cards.

Each card should show:
- Cover photo.
- Recipe name.
- Category.
- Cooking time.
- Favorite status.

Required interactions:

- Browse by category.
- Search by recipe name.
- Filter by tags.
- Sort by recently added.
- Sort by name.
- Filter favorites.

## 5.3 Recipe Details

Each recipe should have a dedicated detail view.

Display:

1. Recipe name.
2. Cover photo.
3. Description.
4. Category and tags.
5. Cooking time and difficulty.
6. Servings.
7. Ingredient list.
8. Step-by-step cooking instructions.
9. Additional photos.
10. Creation and modification information.

Allow users to edit and delete recipes.

## 5.4 Add / Edit Recipe

Provide a user-friendly form.

Required fields:
- Recipe name.
- Category.

Optional fields:
- Description.
- Cover photo.
- Cooking time.
- Difficulty.
- Servings.
- Ingredients.
- Cooking steps.
- Tags.

Allow users to:

- Upload photos from their device.
- Replace an existing cover photo.
- Add multiple ingredient rows.
- Add, remove, and reorder cooking steps.
- Add optional photos to cooking steps.
- Save changes.

Validate required fields before saving.

Do not silently discard unsaved changes.

## 5.5 Google Drive Photo Management

All uploaded recipe photos should be stored in the shared Google Drive folder.

Requirements:

- Upload photos from desktop or mobile.
- Associate uploaded files with recipe IDs.
- Support JPEG, PNG, and WebP.
- Validate file type and reasonable file size.
- Show upload progress.
- Support photo replacement.
- Avoid duplicate uploads where possible.
- Preserve old photos temporarily when replacing them.
- Ensure both authorized users can view the photos.

Do not rely on public sharing links for private household photos.

Use authenticated access or another secure image-delivery approach.

## 5.6 Random Recipe Roulette

This is a signature feature of Family Kitchen.

Create an animated spinning wheel.

Required modes:

**Mode A: All Recipes**
- Randomly select from all eligible recipes.

**Mode B: Category Selection**
- Allow the user to select one or multiple categories.
- Only include recipes belonging to selected categories.

**Mode C: Meal Combination**
- Randomly select one recipe from each selected category.
- Example: one meat dish + one vegetable dish + one soup.

Requirements:

- Attractive spinning animation.
- Clearly visible recipe names.
- Randomized selection.
- Prevent duplicate selection within the same draw.
- Display the winning recipe or recipes after spinning.
- Allow users to open the recipe details.
- Allow another spin.
- Handle empty categories gracefully.

The roulette should select from the actual recipe database, not a hardcoded sample list.

# 6. Collaborative Editing and Authentication

Two household members must have equal editing permissions.

Each user should authenticate using their own Google account.

Required capabilities:

- Google sign-in.
- Authorized access to the shared spreadsheet.
- Authorized access to the shared photo folder.
- Create recipes.
- Edit recipes.
- Delete recipes.
- Upload photos.
- Replace photos.
- View changes made by the other user.

Track:
- Created by.
- Created timestamp.
- Last modified by.
- Last modified timestamp.

## Concurrency

Consider the possibility that both users edit the same recipe simultaneously.

At minimum:

- Use updated_at timestamps.
- Detect when a recipe has changed since the user opened the edit form.
- Warn users before overwriting newer changes.
- Avoid silent data loss.

Do not claim real-time synchronization unless implemented and tested.

Refreshing the page or reloading the recipe list should retrieve the latest cloud data.

# 7. User Interface Design

## Design Direction

Use a warm and inviting family kitchen aesthetic.

Preferred palette:

- Warm cream background.
- Off-white cards.
- Soft sage green accents.
- Warm beige secondary colors.
- Dark charcoal text.

Avoid:
- Excessive gradients.
- Excessive animations.
- Overly saturated colors.
- Dense dashboard layouts.
- Generic corporate admin-panel aesthetics.

## Layout

Desktop:
- Sidebar navigation or compact top navigation.
- Main content area.
- Responsive recipe grid.

Mobile:
- Compact navigation.
- Two-column recipe grid where appropriate.
- Touch-friendly controls.
- Easy photo uploads.
- Readable recipe instructions.

## Suggested Navigation

- Home
- All Recipes
- Vegetables
- Meat
- Soups
- Desserts
- Staples
- Other
- Roulette
- Favorites

Use Chinese as the default interface language.

Keep the architecture ready for English localization later.

# 8. Security and Data Protection

Security is important because the application uses personal Google Drive data.

Requirements:

1. Never commit client secrets or private credentials to GitHub.
2. Do not expose service account private keys in frontend code.
3. Use the minimum necessary Google API OAuth scopes.
4. Verify that both household accounts have access to the shared folder.
5. Do not make the recipe photo folder publicly accessible by default.
6. Handle expired OAuth tokens gracefully.
7. Provide a sign-out option.
8. Do not store sensitive authentication tokens in permanent localStorage.
9. Validate user input.
10. Confirm destructive operations before deleting data.

Investigate Google Drive API and Google Sheets API permissions before selecting the final OAuth scopes.

Use Google Picker if necessary to let the owner select the existing shared folder and spreadsheet.

Document the required Google Cloud Console configuration.

# 9. Backup and Portability

Recipe data belongs to the household.

Provide a future-compatible export design.

At minimum, plan for:
- Export recipes to JSON.
- Export recipe tables to CSV.
- Preserve photo references.
- Backup spreadsheet data periodically.

The application should not depend on a proprietary database that prevents users from retrieving their recipes.

# 10. Development Phases

Implement the project incrementally.

Do not attempt to implement everything in one step.

## Phase 0 — Repository Inspection and Architecture

Before modifying files:

1. Inspect the current repository.
2. Check existing project files.
3. Check whether Git is initialized.
4. Identify existing dependencies.
5. Review the current GitHub Pages configuration.
6. Propose the implementation plan.
7. Identify any missing Google Cloud configuration.

Do not overwrite existing user files without understanding their purpose.

Deliver a short architecture summary before implementation.

## Phase 1 — Frontend Foundation

Implement:

- React + Vite setup.
- Responsive layout.
- Navigation.
- Homepage.
- Recipe cards.
- Category pages.
- Recipe detail page.
- Warm visual design.

Use realistic mock recipe data initially.

The application should run locally before cloud integration.

## Phase 2 — Recipe Management

Implement:

- Add recipe.
- Edit recipe.
- Delete recipe.
- Search.
- Category filtering.
- Favorites.
- Ingredients.
- Cooking steps.

Use a well-defined data abstraction layer so the storage backend can be integrated without rewriting the UI.

## Phase 3 — Google Integration

Implement:

- Google authentication.
- Google Sheets API integration.
- Google Drive API integration.
- Shared-folder access.
- Photo upload.
- Photo replacement.
- Data synchronization.

Test with both household accounts.

Do not use mock data as the final data source.

## Phase 4 — Roulette

Implement all three roulette modes.

Add spinning animation and result display.

Test:
- Empty database.
- One recipe.
- Multiple categories.
- Categories with no recipes.
- Duplicate prevention.

## Phase 5 — Deployment

Configure:

- Production build.
- GitHub Pages deployment.
- Correct Vite base path.
- Environment configuration.
- OAuth authorized origins.
- Error handling.

Document how to deploy and update the application.

# 11. Acceptance Criteria

Version 1 is considered complete when all of the following work:

- [ ] Application runs locally.
- [ ] Application is responsive on desktop and mobile.
- [ ] Google authentication works.
- [ ] Both household members can sign in.
- [ ] Both users can read the same recipes.
- [ ] Both users can add recipes.
- [ ] Both users can edit recipes.
- [ ] Both users can delete recipes.
- [ ] Both users can upload photos.
- [ ] Both users can replace photos.
- [ ] Changes persist in Google Sheets.
- [ ] Photos persist in Google Drive.
- [ ] Recipe categories work.
- [ ] Recipe search works.
- [ ] Favorites work.
- [ ] Recipe details display correctly.
- [ ] Roulette selects real recipes.
- [ ] Roulette supports category filtering.
- [ ] Roulette supports meal combinations.
- [ ] Concurrent edits are handled safely.
- [ ] Application deploys successfully to GitHub Pages.
- [ ] No secrets are exposed in the repository.

# 12. Instructions to Codex Agent

You are the lead developer for this project.

Follow these principles:

1. Inspect before modifying.
2. Build incrementally.
3. Prefer clean, modular, maintainable code.
4. Separate UI components, data services, authentication, and business logic.
5. Use TypeScript where practical.
6. Avoid unnecessary dependencies.
7. Keep the application simple and easy to maintain.
8. Test each phase before proceeding.
9. Do not silently replace working functionality.
10. Explain architectural decisions and trade-offs.
11. Never invent successful API integration or deployment results.
12. Document setup steps clearly.

Suggested project structure:

```text
family-kitchen/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   │   ├── googleAuth.ts
│   │   ├── googleSheets.ts
│   │   ├── googleDrive.ts
│   │   └── recipeService.ts
│   ├── features/
│   │   ├── recipes/
│   │   ├── roulette/
│   │   └── favorites/
│   ├── types/
│   ├── utils/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── package.json
├── vite.config.ts
└── README.md
```

The structure may be adjusted based on actual project requirements.

## First Task

Start with Phase 0.

Inspect the existing repository and report:

1. Current repository structure.
2. Recommended architecture.
3. Required Google Cloud setup.
4. Potential technical risks.
5. Proposed implementation steps.

Then proceed to Phase 1 after presenting the architecture.

**Primary objective: Deliver a reliable, attractive, fully functional family recipe management application that two people can use together.**