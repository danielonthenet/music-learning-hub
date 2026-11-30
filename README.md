# Music Learning Hub

Playable sheet music for learners: a score that highlights the current bar, and an on-screen piano keyboard that lights the notes as they play (orange = right hand, blue = left hand). Plain HTML + JS (abcjs), works offline from a folder.

## Run
```
python3 sync_library.py <folder-with-*.song.abc>    # fills docs/library (gitignored)
python3 -m http.server -d docs 8000                   # open http://localhost:8000
```
Songs are ABC notation (`*.song.abc`, one tune per file). They are never committed.
