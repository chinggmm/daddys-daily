Daddy's Daily — Cozy Water Care (16 Dec 2026)
Base: daddys-daily-main(5).zip, commit 3b89d07d458d77421932ba63684824c83aa736ed.
Update only: index.html, sw.js, pond-cozy-pour-jar.webp. Upload these three to the existing repository root together. Keep all other files and existing browser/site data. Do not clear localStorage or uninstall the PWA.
Water uses the existing resource store and 500 mL per change; one change per Bangkok day, allowed when quality <=90%. Water logging no longer automatically triggers a change. New explicit button below the pond scene. Quality is derived from the existing day-based state; animation uses existing watercolor character and jar art plus CSS water effects; reduced-motion mode is supported. Sound is best effort via Web Audio.
Validation: inline JS and service worker syntax checked; component logic tested in Chromium with mocked app dependencies. Live site/iPhone/PWA end-to-end not verified. Existing backgrounds unchanged.
