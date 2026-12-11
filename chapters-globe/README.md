# UNFOLD

A lightweight personal archive of memories, learning, and growth. From the workspace root, run `npm.cmd run serve` and open the printed local URL. The server exposes only this website directory. The CMS uses a locally bundled, pinned Supabase client; the website remains vanilla HTML, CSS, and JavaScript.

- Drag or swipe the globe, scroll over it, or use arrow keys to rotate. Select a folder to open its chapter. Reset with the circular arrow.
- Mouse-responsive background grid, animated folders, depth sorting, inertia, and reduced-motion support.
- The Memories gallery and chapter index are retained. The former Orbit route redirects to Home.
- Without backend configuration, edit data.js for chapter descriptions and optional media. Personal information remains placeholder content. Once configured, published Supabase content supplies chapters, projects, Memories, and personal details.
- All artwork is local, including the transparent UNFOLD pages symbol and SVG favicon.
- The globe is a mathematical perspective projection of a 3D sphere using HTML, CSS, JavaScript and Canvas; no WebGL is required.


## Memories

Memories and About Me are separate destinations. Legacy `#about` links now open `#about-me`.
Edit the `memories` array in `data.js`; put personal photos in `assets/memories/`.
The six included SVGs are labeled placeholders, not actual college photos.
Each entry accepts `photo`, optional `original`, `title`, `description`, optional
`date`, optional ISO `dateTime`, `alt`, and `placeholder`. Full descriptions appear
in the lightbox; gallery captions are limited to three lines. For many large photos,
use small gallery images and put the full-resolution path in `original`.
Drag, swipe, scroll, or use the arrow buttons/keys to browse. Tab reaches visible
photos; Enter opens a photo. Escape, the close button, or the lightbox
backdrop closes it. Reduced motion removes entrance, tilt, and inertia animations.


## Brand assets

`assets/unfold.svg` is a transparent, hand-traced SVG of the supplied unfolding
pages reference, with charcoal outlines and flat lavender pencil shading.
`assets/unfold-favicon.svg` uses the same symbol with a square canvas and stronger
outlines for small sizes. The loading screen embeds the symbol so its individual
pages and outlines can animate. Keep those paths synchronized when changing the
official mark. Branding uses `unfold.`; the browser title is `UNFOLD`.


## Heading typography

Main headings use locally hosted Bodoni Moda (400 regular and italic), with a
Didot/Bodoni/Georgia fallback and `font-display: swap`. Latin fonts are preloaded;
extended Latin subsets load only when needed. Files and the SIL Open Font License
are in `assets/fonts/`. Body text, navigation, and the UNFOLD wordmark retain their
existing supporting fonts. Heading sizes adapt in `style.css`.

## Private CMS setup

Database migrations, server functions, setup instructions, and verification status
are in the workspace's `supabase/` directory, outside the public website root.
Read `supabase/SETUP.md` before configuring the separate UNFOLD project. Public
configuration contains only a project URL, reference, publishable key, and CAPTCHA
site key. Never place environment files, server secrets, or database credentials
in this directory. Prior live profile/upload/publication checks passed; remaining
release/security gates are tracked in the workspace's `PRE-DEPLOYMENT-REPORT.md`.

## About Me: Behind the Pages

The eighth globe folder is sage green and opens `#about-me`. Globe positions use
all eight entries in the existing spherical distribution; drag, momentum,
perspective, hover, and keyboard rotation are unchanged. The page unfolds the
portrait on entry and closes the folder fronts on return to the globe. Reduced
motion removes those transitions. The navigation menu also links to About Me.

In the archive manager, select **About Me**. Edit full name, introduction,
background, interests, skills, ambitions, and closing message. Choose a portrait
to upload or replace it, preview, then save a draft or publish. Portraits use the
same validated, compressed WebP upload and private Storage as other CMS images.
A replacement uploads before the old portrait is removed; publication happens
only after the complete save succeeds. Removing a portrait makes the profile a
draft. The portrait can be absent: a clearly labeled placeholder is supplied.

About Me and Contact share the existing singleton profile and publication state.
Saving either as a draft hides their shared personal details and profile media.
Existing RLS additionally requires both sections to be published for public
profile visibility. Contact fields are retained when About Me is edited.

Offline/unconfigured content uses the clearly labeled `aboutProfile` values in
`data.js` and `assets/about/portrait-placeholder.svg`. Configured public rendering
uses only the published profile and media delivered by `public-media`. Text uses
`textContent`; HTML in personal content is never executed.

The additive migration `20261210161544_about_me_profile_fields.sql` extends
`public.profile` with bounded text fields. It changes no RLS policies, grants,
Storage rules, existing rows' content, or Edge Functions. See the workspace's
`supabase/VERIFICATION.md` for live and local test evidence.
