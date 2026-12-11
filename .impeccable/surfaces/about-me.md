# About Me: scoped extension of UNFOLD

Mode: Experience for the public page; Operate for its existing admin form.
This document records the supplied brief and implementation, not a new brand.

## Direction contract

THESIS: Behind the Pages introduces the person who owns the archive. Personal
facts remain explicit placeholders until the owner supplies and publishes them.

OWN-WORLD: Inherit the existing warm cream, responsive grid, paper texture,
Bodoni Moda headings, supporting sans-serif text, sketch logo, and pastel folders.
Muted sage identifies only the new eighth folder and portrait tape.

STORY: Enter from the globe or menu, read the introduction and personal notes,
then return to the same globe. Administrator edits require trusted authorization.

FIRST VIEWPORT: Large editorial title and return link lead a two-column portrait
and journal composition. Mobile stacks the scrapbook portrait above the text.
The portrait opens like a folder; reduced motion removes the animation.

FORM: seed: none (pinned). The user explicitly requested "Behind the Pages",
"scrapbook-inspired portrait", the existing cream/Bodoni identity, and editable
name, introduction, background, interests, skills, ambitions, and closing message.
This precise extension uses code and the incumbent design as visual authority;
there is no generated comp or replacement visual system.

FINISH: Inspect desktop and mobile renders, verify all eight destinations and
the editable profile, review fixes, and document live versus fixture evidence.

## Content and security boundaries

Reuse the singleton profile and profile-linked private media. The only schema
change adds five bounded text fields. Existing grants, RLS, Auth, upload validation,
and publication checks stay intact. About Me and Contact retain their existing
shared publication state, disclosed in the admin form. Use safe text rendering.
Test data is disposable and the owner's content must be restored after testing.

## Evidence

Responsive captures: `.checks/about-me-{1440,1024,768,390,320}.png`.
Full verification: `supabase/VERIFICATION.md`. Existing design-system files were
not replaced. The isolated preview currently running on port 5500 was not rebuilt.
