# Tillifur

A horseback riding journal built for iPhone. Log each ride (date, horse, type of ride, minutes, how it felt, notes, what to work on next) and attach as many photos and videos as you like. Browse rides by month, search notes, filter by horse, or scroll every clip in the Media tab. The top banner can show a photo of your own horse.

## How it runs

`index.html` is one self-contained page. It runs as a Claude artifact, which provides two things the page needs:

- `db` stores the rides (`rides/<id>`) and the banner setting (`settings/hero`).
- `assets` stores the uploaded photos and videos.

Declared capabilities: `{"db": {"rules": [{"path": "", "read": "view", "write": "admin"}]}, "assets": {}}`. That means only the owner and Editors can save rides or upload, and anyone the page is shared with can read it.

If you open the file on its own (from disk or GitHub Pages), it shows the layout but can't load or save rides.

## Limits

- Each upload can be at most 32 MB. Longer videos get re-encoded in the browser to fit, which takes about as long as the clip plays.
- Total storage per artifact has a cap. The page footer shows how much is used.
