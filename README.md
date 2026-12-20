# Tillifur

A horseback riding journal built for iPhone. Log each ride (date, horse, type of ride, minutes, how it felt, notes, what to work on next) and attach as many photos and videos as you like. Browse rides by month, search notes, filter by horse, or scroll every clip in the Media tab. The top banner can show a photo of your own horse.

Live at **https://jhuarte1.github.io/Tillifur/**

## Where things are saved

Everything is saved in the rider's own Google Drive, in a folder named **Tillifur**:

- `tillifur-journal.json` holds every ride's notes and the banner setting.
- Photos and videos are stored as their original files, named by date and horse.
- `Thumbnails/` holds small preview images, so the journal loads quickly.

Tillifur has no server or database of its own. It asks Google for the `drive.file` permission only, so it can see the files it created and nothing else in the Drive. Deleted photos and videos go to Drive's trash for 30 days.

## Files

- `index.html`: the whole app (layout, styles and script).
- `sw.js`: a service worker that streams photos and videos from Drive to the page, so videos can play and seek before they finish downloading.
- `privacy.html`: the privacy page linked from Google's sign-in screen.

## Google setup

The Google sign-in comes from the Google Cloud project `tillifur`, OAuth client "Tillifur website". The client ID in `index.html` is public by design. Allowed origins are `https://jhuarte1.github.io` and `http://localhost:5174` for local testing. If the site moves to a new address, add that address under Google Auth Platform → Clients.

## Limits

- Google sign-in lasts about an hour, so opening the journal after that takes one tap on **Open my journal**.
- Storage is the rider's Google account storage: 15 GB free, shared with Gmail and Google Photos.
- iPhone videos are often saved in HEVC, which plays on Apple devices but not in every browser elsewhere.
