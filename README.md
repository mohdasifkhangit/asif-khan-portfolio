# Asif Khan — React Bento Portfolio

A compact, responsive Vite/React portfolio based on the approved colorful Bento preview. No backend is required.

## 1. Open and run the project

1. Install Node.js 22 or newer from https://nodejs.org/ if you don't have Node.
2. Extract the ZIP, open the `asif-khan-portfolio` folder in VS Code.
3. In the VS Code terminal, run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL shown by Vite (often http://localhost:5173).

## 2. Add your three short-form videos

Copy your exported MP4 files into this exact folder and rename them as follows:

```
public/assets/videos/
  short-1.mp4
  short-2.mp4
  short-3.mp4
```

No code changes are needed when using those names. In DaVinci Resolve, export 9:16, ideally 1080×1920, MP4 / H.264 video and AAC audio. Keep the files reasonably compressed for fast preview loading. The cards try to autoplay on mouse hover, loop while playing, and stop/reset on mouse leave. Each has a mute/unmute control. Sound preference is shared across the three previews. On mobile tap to play or pause.

Browsers may block autoplay with sound until a visitor interacts with the page. In that case the preview plays muted, and the visitor can click **Tap for sound** or the speaker button. No website can guarantee audio autoplay on the first hover on every browser.

## 3. Add your long-form YouTube video

Open `src/portfolio.js`. Replace the empty string in `longVideo.youtubeUrl` with the actual video's share or watch URL. For example:

```js
longVideo: {
  title: 'My long-form client edit',
  youtubeUrl: 'PASTE_FULL_YOUTUBE_VIDEO_LINK_HERE',
  poster: '',
},
```

The page extracts the video ID, uses a YouTube thumbnail, and opens an embedded YouTube player in a popup on click. If embedding is disabled by the video owner, use the Watch on YouTube link provided in the popup. You can use a public or unlisted embeddable video.

## 4. Replace the placeholder photo and thumbnails

Put your portrait and optional thumbnails here:

```
public/assets/images/
  portrait.jpg
  short-1.jpg
  short-2.jpg
  short-3.jpg
  long-form.jpg
  design-preview.png
```

The existing design-preview.png supplies placeholder imagery until you add yours. Do not delete it while using any placeholders. In `src/portfolio.js`, set:

```js
portrait: 'assets/images/portrait.jpg',
shortVideos: [
  { title: 'Short 1', src: 'assets/videos/short-1.mp4', poster: 'assets/images/short-1.jpg' },
  { title: 'Short 2', src: 'assets/videos/short-2.mp4', poster: 'assets/images/short-2.jpg' },
  { title: 'Short 3', src: 'assets/videos/short-3.mp4', poster: 'assets/images/short-3.jpg' },
],
```

The long-form poster is optional; by default the website uses the video's YouTube thumbnail. To override it, set `longVideo.poster` to `assets/images/long-form.jpg`.

## 5. Add your social links

In `src/portfolio.js`, enter your actual Instagram URL, email address, and YouTube channel URL. Leave the YouTube channel blank if you haven't started it. The tile displays a setup message until the link is provided.

## 6. Customize design

Edit `src/style.css` for card colors, typography, dimensions, and responsive layout. The desktop composition fits a normal viewport; very short screens and mobile screens can scroll. The name uses a Georgia editorial serif by default, and the body uses Manrope if installed, with local sans-serif fallbacks.

## 7. Deploy on Netlify

Run:

```bash
npm run build
```

The generated `dist` folder is the deploy-ready site. Drop that folder into Netlify's manual deployment interface, or connect your Git repository and use build command `npm run build` and publish directory `dist`. A netlify.toml is included with these settings.

When you change a video or a link, rebuild and redeploy. For larger videos consider using a dedicated media host instead of serving large files from static hosting.

## 8. Test

`npm test` checks video URL parsing and relative media paths. After adding your videos, hover on each, try mute/unmute, move your cursor away, test the YouTube popup, and test the layout on your phone.

All preview photos are placeholders; replace them with your own portfolio assets before publishing.
