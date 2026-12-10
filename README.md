# Elnara — My Little Digital World

A personal portfolio for Elnara Gasanova, a first-year Computer Science student. This static website shares a little about Elnara's interests, learning journey, and projects. Personal details that have not been supplied are shown as editable placeholders rather than invented facts.

## Features

- Home, About, and Projects pages with the same responsive navigation and footer.
- Soft pink, lavender, lilac, and purple styling with original SVG placeholder illustrations.
- Personal About page facts and crossword clues are kept in separate data files.
- A three-level personal crossword on the About page, with intersecting across and down answers, letter tiles, hints, reset, session progress, badges, and replay.
- Semantic HTML, descriptive image text, keyboard-operable puzzle buttons, and reduced-motion support.

## Technologies

HTML5, CSS3, and vanilla JavaScript. There is no build step or framework dependency. The font stylesheet requests DM Sans and Playfair Display from Google Fonts; system fallbacks are included for offline use.

## Folder structure

```text
personal-website/
|-- index.html
|-- about.html
|-- projects.html
|-- README.md
|-- css/
|   `-- style.css
|-- js/
|   |-- content.js
|   |-- main.js
|   |-- crossword-data.js
|   |-- crossword-engine.js
|   `-- puzzle-game.js
`-- images/
    |-- profile.jpg
    `-- projects/
```
## Open the website

For a quick preview, open `index.html` in a modern browser. The pages are static and can also be served from a local web server or GitHub Pages. Open `about.html` to try the crossword. No packages need to be installed.

## Personalize the content

1. Open `js/content.js` in a text editor.
2. Update the introduction, GitHub profile URL, interests, project descriptions, and tools.
3. Replace any bracketed placeholder text with information you want to share. Keep descriptions factual and based on your own work.
4. Update the About page directly in `about.html` if you want to add university details, goals, activities, or qualifications. Remove the bracketed prompts when you replace them.
5. Edit crossword clues, answers, and coordinates in `js/crossword-data.js`.

The sample programming languages listed are C++, HTML, CSS, and C#, which Elnara has explored. The site does not present them as expert-level skills.

## Replace the photo and project images

- The home page currently has a styled photo placeholder. Add your chosen image under `images/profile/` and replace the placeholder block in `index.html` with an `<img>` element. Give it descriptive `alt` text, for example `alt="Portrait of Elnara Gasanova"`.
- The projects currently use original SVG illustrations. Replace the SVGs in `images/projects/` with your own screenshots or photos, or change each `image` path and `alt` description in `js/content.js`.
- Use images you made or have permission to use. Keep image files in the project so GitHub Pages can load them.

## About page crossword

The About page has three progressive crosswords. Use drag, click, or keyboard input to place one uniquely tracked tile per answer letter. Hint, Reset word, Check answer, direct level transitions, session progress, and replay are available. After the final level, the discovery certificate includes print, replay, and return-to-About controls. Crossword data is in `js/crossword-data.js`, tile and progression rules in `js/crossword-engine.js`, and interface logic in `js/puzzle-game.js`.

## Git and GitHub Pages

Git is available on the development computer, but this project folder starts outside a Git repository. Before pushing anything, review the site and add your own content and screenshots.

1. Create a **public** repository on GitHub. Suggested repository name: `personal-website`.
2. In a terminal opened in this project folder, initialize Git and make separate commits as you work. For example:

   ```sh
   git init
   git add README.md .gitignore index.html about.html projects.html
   git commit -m "Add portfolio pages and project placeholders"
   git add css/style.css images/projects
   git commit -m "Add responsive design and project illustrations"
   git add js
   git commit -m "Add editable content and journey puzzle"
   ```

   These commands are an example sequence for committing the current first version in meaningful groups. As you make changes later, stage only the files you changed and describe that change in the commit message.
3. Connect the local folder to your new repository (replace the placeholders):

   ```sh
   git branch -M main
   git remote add origin https://github.com/[YOUR-GITHUB-USERNAME]/[YOUR-REPOSITORY].git
   git push -u origin main
   ```

4. On GitHub, open the repository's **Settings → Pages**. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for the Pages deployment and open the published URL. It is usually `https://[YOUR-GITHUB-USERNAME].github.io/[YOUR-REPOSITORY]/`.
6. Replace the placeholders below with your own links:

   - GitHub username: `[YOUR-GITHUB-USERNAME]`
   - Repository URL: `[YOUR-REPOSITORY-URL]`
   - Published website URL: `[YOUR-GITHUB-PAGES-URL]`

You can also upload files in the GitHub website using **Add file → Upload files**, although the command-line workflow makes it easier to create several development commits.

## Assignment conversation export

The assignment asks for the actual prompts and actual AI replies in a Markdown conversation export. Do not use this README or a project summary as a substitute. When development is finished, use the AI extension's conversation export/download feature and select Markdown (`.md`) if available. Check that the downloaded file contains the real message sequence before submitting it. The exact export steps depend on the extension and version in use.
