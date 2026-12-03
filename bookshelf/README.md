# Bookshelf portfolio

Open `index.html` through any web server (`python3 -m http.server`) or GitHub Pages.

## Add your work
Edit the `BOOKS` list at the top of the `<script>` in `index.html`. One entry = one book; the shelf only shows as many books as there are entries.

```js
{ title: "Brand Film", color: "#5b3fc8",            // spine text + spine colour
  thumb: "assets/thumbs/my-thumb.jpg",              // cover image, 9:16
  video: "assets/videos/my-video.mp4",              // 9:16 mp4 file or full https URL (first page)
  tag: "Commercial", year: 2024, client: "Client", details: "What you did..." }
```

- Swipe with a finger (or drag / wheel / arrow keys) to move along the shelf, with momentum and snapping; the book in focus turns in 3D to show its cover. The title sits under the book.
- Tap the cover: the book flies out and opens. Left page = details, right page = the video (starts playing).
- Close (✕, Esc or click outside): the video stops, the book closes and goes back on the shelf.
- The files in `assets/thumbs` and `assets/videos` are samples – replace them with yours.
