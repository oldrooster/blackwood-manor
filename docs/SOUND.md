# Sound

`src/sounds.js` lists every sound, its files and how loud it is. `src/audio.js` plays them. Browsers allow no sound until the first press, so nothing plays before that.

## Using it

- **When a puzzle does something:** `sound.play('door', { x: -8.7, delay: .5 })` in `effects` in `game.js`. `x` is where it is in the room; leave it out for sounds that aren't anywhere.
- **A room's background**, passed to `finish()`:

      floor: 'wood',                       // names her footsteps
      carpets: [[-3.4, 3.2, -.9, 2]],      // x0, x1, z0, z1 where they go soft
      sounds: [{ name: 'fire', x: 0, reach: 4.5 }, { name: 'clock', x: -6.5, reach: 3, every: 1 }],

  Without `every`, a sound loops. It grows as she walks towards its `x`, and is at half strength `reach` metres away. A sound with no `x` is the same everywhere.
- **A second tune:** `MUSIC.tunes` in `sounds.js`. A room asks for one with `music: 'dread'`. `sound.hushMusic(seconds)` clears the air before a scare.
- **Music** plays once, fades, and rests for 35 seconds before returning, so it doesn't grate. The ghost muffles it.
- Footsteps follow her feet, so they keep time at any walking speed.

## Adding a sound

1. Make it (below), trim the silence off, and save it as a mono 64 kbps MP3 in `assets/sounds/`. Peak around 0.7; quiet it in `sounds.js`, not in the file.
2. Add a line to `src/sounds.js`. `npm test` checks that the file exists.
3. For a loop, blend the end into the start, then repeat the first 0.4 seconds at the end of the file. `loop` is the length without that extra piece.
   The player loops from 0.2 seconds in, which hides the gap MP3s add at each end.

## Making them, cheaply

Everything here cost 1,065 ElevenLabs credits and two $0.04 music clips. The clock's bell and the music box are free: a few decaying sine waves added up in Python. Make each sound once, short, and let the code vary it:
one three-second recording of footsteps was cut into four, the ticking clock is one tick played at two pitches, and loops are ten seconds.

**Effects: ElevenLabs**, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3`, 10 credits a second. Always set `duration_seconds`. `prompt_influence` 0.5.
Say what it is made of, how close it is, and "no music":

- "Four slow separate footsteps of small leather boots on old wooden floorboards, close and dry, evenly spaced with silence between each step, faint creak, no music" (3 s)
- "Heavy old oak door creaking slowly open on iron hinges, gothic manor, no music" (3 s)
- "Steady calm fireplace, soft low burning with gentle wood crackles, close, constant, no music" (10 s)
- "Eerie female ghost sighing, one long breathy moan with reverb, horror" (5 s)

**Music: Gemini**, `lyria-3-clip-preview:generateContent` with `responseModalities: ["AUDIO"]`. Thirty seconds, about $0.04:

> Instrumental background music for exploring a haunted Victorian manor in a stop-motion puppet film adventure game. Slow, sparse and quietly playful: soft celesta and music-box melody in a minor key, plucked double bass, distant muted strings, a hint of bass clarinet. 70 BPM, 3/4 waltz. Intimate, dry humour, melancholy, lots of space. Steady level throughout, no big intro, no climax, no ending, no drums, no vocals.

Claude can't hear. It can check timing, loudness and spectrograms, but asking a model to describe short effects proved unreliable, so a person should listen to anything new.
