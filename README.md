# Personal site
    npm install
    npm run dev      # local preview
    npm run build    # output in dist/

- Profile: `content/profile.md`
- Articles: `content/articles/name.md` (frontmatter: title, date, summary, cover, draft). Drafts show only in dev.
- Images: put in `public/images/`, link as `images/file.png` (no leading slash).
- Thumbnails: add `cover: images/photo.jpg` to an article (about 1200x720). Without it, a pattern is generated.
- Themes: see `src/themes/index.js`.

## Publish
1. Push to a GitHub repo, branch `main`.
2. Settings > Pages > Source: **GitHub Actions**.
3. Push again, or run the workflow from the Actions tab.

Set `site:` in profile.md for the masthead name and `category:` in an article to list it in the top menu.
