# Adapting Episodic Scripts (`SoulReel` `script.json`) to `sitcom-dialogue`

The `stage/sitcom-dialogue` template is designed to consume structured episodic dialogue scenes—such as `script.json` produced by **SoulReel**—with zero manual animation rewiring.

## Mapping Rules

Given an episodic scene with character definitions and dialogue turns:

1. **Characters Map (`SKELETON.characters`)**:
   - Assign 2 to 3 characters on stage with distinct horizontal anchors (`x: 460`, `x: 960`, `x: 1460` on a `1920px` canvas) and high-contrast accent colors. `color` fills the frame behind that character's close-ups; characters left of centre face right and the others face left. The first character is the one in bed.
   - `look` (`skin`, `hair`: `spiky | bob | beanie | curly`, `hairColor`, `shirt`, `glasses`) is optional. Without it each character is dressed from a default set.
2. **Dialogue Timing (`SKELETON.lines`)**:
   - Estimate speech duration when audio timestamps are not yet synthesized:
     - English: `~0.065s` per character (minimum `1.8s`, plus `0.25s` beat gap between turns).
     - Chinese: `~0.22s` per character (minimum `1.8s`, plus `0.25s` beat gap between turns).
   - Map emotional direction / stage parentheticals to `mood` (`calm` | `panic` | `shock` | `smug`).
   - Shots are worked out from the lines: each line plays in a close-up of its speaker, and its last sentence is set on its own row in reverse with a cut-in. Put the punchline in a short last sentence.
   - Start the first line at `1.5` or later to leave room for the title over the wide shot.
3. **Total Duration & Keyframes**:
   - Set `SKELETON.duration` to `lastLine.end + 1.6`: half of that is the other character's silent reaction, the rest is the room again.
   - Populate `SKELETON.keyframes` with the midpoint `(line.start + line.end) / 2` of up to 6 key turns so `vibe-motion sheet` captures every dramatic beat on one contact sheet.
