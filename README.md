# Music Learning Hub

Playable sheet music for learners: a score that highlights the current bar, and an on-screen piano keyboard that lights the notes as they play (orange = right hand, blue = left hand). Plain HTML + JS (abcjs). Installs as an app and works offline.

## Use on a tablet
1. Open https://danielonthenet.github.io/music-learning-hub/ and choose "Add to Home screen" (Android Chrome: menu, Install app).
2. Copy your songs onto the tablet (`dist/songs.zip`, extract it in Files).
3. In the app tap **+ Add songs** and select the `.abc` files. They are saved on the device.

## Make the songs
```
python3 sync_library.py <folder-with-*.song.abc>    # fills docs/library and dist/songs.zip (both gitignored)
python3 -m http.server -d docs 8000                  # local run: http://localhost:8000
```
Songs are ABC notation (`*.song.abc`, one tune per file). They are never committed.
