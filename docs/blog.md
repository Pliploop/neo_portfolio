# Writing on the blog

## Try it locally

Run `npm ci`, then `npm start -- --mode blog-demo`. Open [the local studio](http://localhost:3000/blog/?admin=1). This development mode bypasses sign-in and stores demo posts and small files in that browser's local storage. Use small samples to avoid the browser storage quota. Demo content stays separate from Supabase. Production builds always disable demo mode.

## Connected site

This site uses the dedicated Supabase project `neo-portfolio-blog` in London. The schema and bucket are already installed. Google login is enabled for one verified Supabase user UUID. New signups are closed. To transfer ownership, temporarily enable signups, have the new author sign in with Google, verify their identity, update the UUID as described below and close signups again. Do not rerun the initial SQL against that project. The production build reads the public project URL and publishable key from .env.production. The live domain is served by Netlify. The repository's netlify.toml specifies the build command and output directory.

For a connected development session run `npm start -- --port 3000 --strictPort` with the same public settings in .env.local. Changes made in this mode go to the hosted database. Use demo mode for disposable test content.

## Set up a fresh installation

1. Create a dedicated Supabase project. In its SQL Editor, run [blog.sql](blog.sql) once with the default placeholder. This creates a private bucket and a table with access policies. Initially nobody can write.
2. Follow [Supabase's Google setup](https://supabase.com/docs/guides/auth/social-login/auth-google) to create a web OAuth client. Add your site's origin to Google and the Supabase callback URL shown in the provider settings to Google's authorized redirect URIs. Enable Google in Supabase using that client ID and secret. Disable unused login methods. For a Google consent screen in testing, add your Google account as a test user.
3. In Supabase Auth URL Configuration, set the Site URL to your deployed origin. Allow the exact app redirect URL, e.g. `https://www.julienguinot.com/blog/?admin=1`, plus `http://localhost:3000/blog/?admin=1` for local testing. Use the actual canonical domain.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the environment that runs `npm run build`. Use the project's URL and public publishable key. Locally add both to .env.local and restart Vite with `npm start`. Vite embeds these values in the browser bundle. Keep the Google secret and Supabase secret or service role keys out of the repo and build.
5. Visit Blog → Admin and sign in with Google. Expect the access denied message on the first visit. In Supabase Authentication → Users, verify your Google account email and copy its Supabase user UUID. In the SQL Editor rerun **only the first create or replace function statement** in blog.sql through its closing `$$;`, replacing YOUR_GOOGLE_USER_UUID with this UUID. Refresh the studio. To change the author, repeat this step with the new account.
6. Run `npm run build` with the two variables set and deploy the contents of build/ at the domain root. Preserve build/blog/index.html so bookmarks, reloads and sign-in redirects work. Publishing from the studio updates Supabase directly. No rebuild is needed for posts.
7. Verify with an incognito window. A saved draft and its uploaded media should stay private. Publish it, open the public link in incognito and check the media. Save a revision as a draft and verify that the original stays live. A different Google account should be denied access.

## Editor

Use Blog → Admin → New post. Select text before using the toolbar to wrap it. Save draft with the button or Cmd/Ctrl+S before navigating away. Open a published post to revise it, change comma-separated tags or toggle its star. Use Update live post to replace the public version. Publication dates stay fixed. The two most recently published starred posts get cards above the full yearly archive.

Use Write, Split or Preview to switch layouts without closing the post. Paste screenshots or image files into Markdown, drop files onto the pane, or use Attach files. Some apps turn copied GIFs into PNGs. To keep animation, attach the original GIF file or paste its direct URL on a blank line.

Click an image in Preview to adjust its crop, focal point, zoom, width, corners and shadow. Apply writes a small picture comment next to that image in Markdown. Reset and Apply remove the comment. The original file stays unchanged. Cropping only changes what readers see, so remove sensitive content from the file before uploading.

Edit the text in brackets for accessible descriptions. Direct links like `![Excerpt](https://example.org/clip.wav)` also work. Audio and video playback depends on browser codec support. Use SVG images or fenced svg/xml blocks containing SVG for diagrams. Other XML formats are attachments or code samples. Raw HTML is disabled. The thumbnail is separate from the article body.

Uploads are subject to the project's file size limit. Signed media links last 24 hours. Removing a reference leaves the file in the private bucket. Review unused files in Storage before deleting them.

Run `npx playwright test -c playwright.blog.config.mjs` for the isolated browser demo tests.
