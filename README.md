# Ujjawal – editing portfolio

Live: https://www.helld3m0n.xyz/ (GitHub Pages, custom domain in CNAME)

## Folders

```
index.html              the website: shows every section, in order, through iframes
subscription.html       subscription page (blank for now; the pitch's button opens it)
sections/               one folder per section, each works on its own too
  portfolio-title/        PORTF(face)LIO title + water drops
  marquee/                black "ABOUT ME" strip with torn edges
  about-me/               head + pile animation, text, app dock
  hello/                  turning character, about, education, skills, experience
  services/               service cards on the torn purple sheet
  influencer/             3D text band behind the cut-out (JJ.jpg + assets/person.png)
  bookshelf/              "My work": books = categories, each holds several 9:16 videos
  pitch/                  $60/month subscription pitch, animated on scroll
shared/                 used by every section
  paper.css, grain.png    the paper + purple background
  layer.js                start after the intro, run only on screen, report height
tools/auto-push.ps1     saved changes go to GitHub on their own (started by VS Code)
.vscode/tasks.json      starts auto-push when the folder opens in VS Code
.github/workflows/      "Render MP4s": records sections to video (run it from the Actions tab)
```

## Common edits

- **Order of sections:** the `<iframe>` lines in `index.html`.
- **Your videos:** `sections/bookshelf/index.html`, the `BOOKS` list. One book = one category;
  its `videos` list holds every edit (Next / Previous turn the page). `thumb` = cover image link,
  `video` = YouTube / Shorts / Instagram / Vimeo / Google Drive link or an .mp4.
- **Texts:** each section has a `CONFIG` (or the text in its HTML) at the top of its `index.html`.
