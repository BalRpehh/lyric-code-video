# Turning lyrics into code that still reads as the song

The charm of this video format: every line of the song becomes a line of code that is *almost* real JavaScript/TypeScript, and the viewer can still read the lyric inside it. The code is a costume for the words, not a program.

## The recipe
1. **One lyric line = one or two code lines.** Short lyric: one line. Long lyric: a head line plus a continuation line that starts with `.` (indent 2), like method chaining.
2. **Pick a head verb from the song's grammar**, not random code: `when(...)` for "when/if" phrases, `now.when(...)`, `soWhat.if(...)`, `oh.whatIf(...)`, `i.said(...)`, `you.call(me)`, `return ...` for the last line. Pronouns (`i`, `you`, `we`, `me`) become objects/arguments.
3. **Keep the lyric words visible**, in the original language, in one of three forms:
   - inside a string: `"the words themselves"` (best for key phrases, rhymes, the hook)
   - as camelCase identifiers: `soWhat.if(you.call(me))`, `.andYou.pickUp(...)`
   - as a comment: `// note to self` + the sentence (good for spoken/whispered lines)
   Mix them. About half of the lines should have a string with a real phrase.
4. **Words in sung order.** Code order must equal singing order; do not rearrange words to make nicer code.
5. **Stanza break = blank line** (`{"blank": true}`) between verses/choruses.
6. **Last line = `return ...`** (clean) and the very last word gets `"hl": true` so it is boxed.
7. **Emotion moments** (use 2-4 per video, not on every line):
   - a mistake / regret word: `"err": true` on that chunk and `"error": "<short message>"` on the line, e.g. `"i was wrong"` -> pill `✖ i was wrong`
   - an uncertain word: an `autocomplete` event with 3 alternatives shown while it is typed (first one = what is sung)
   - chaos/panic (glitch preset): `glitch`, `notResponding`, `bug` events near the climax
8. **Line length < ~46 chars** of code. Camera pans horizontally with the cursor, but very long lines look messy.
9. Name the file/function after the song: `merryChristmas.ts` style camelCase from the title, wrapper head `async function <name>(you) {` (clean).

## Preset families
The preset decides the *pattern family*; `draft_story.py` already follows it. When you polish, keep the family's flavour:

- **ide** (clean, light, dracula, nord, gruvbox, monokai, synthwave, mac, pastel): wrapper function, chained calls, strings, `// comments`, error pill, autocomplete.
- **glitch** (glitch, cyberpunk): see below.
- **term** (terminal, matrix, amber): every line is a shell command (`echo "..."`, `git commit -m "..."`, `grep -r "..." ./memories`, `say "..."`, `curl -d "..." heart.io/send`) and `"out"` is the printed result under it. Sad/negative lines can fail on purpose: `cat "..."` with `"out": "cat: ...: No such file or directory", "outErr": true`. Last line: `echo "...lastword" && exit 0` with `hl` on the last word.
- **vim**: like ide but no wrapper and no indent on head lines (the status line shows the file and `line:col`).

## Preset flavour
**clean** - calm, tidy, tells the story. Wrapper function with `async function name(you) {` ... `}`. Chains with `.and...`, `.but...`. Comments in yellow italic for asides. Finish with terminal output (`process exited with code 0`).

**glitch** - nervous, internal-monologue. No wrapper. Start with `// note to self` (or similar) as the first line. Short lines (2-6 words). Use `never.`, `always.`, `god:`, `oh,` as red keywords. Dense events: several `glitch` bursts, one `notResponding`, one `bug`, a `led` "camera on". Allow lines to end unfinished near the end.

## Worked example (invented lyrics, see `examples/` for the complete files)
Lyric: *the city sleeps but I stay up / counting every light that fades*
```jsonc
{ "chunks": [ {"text": "when(i.said("}, {"text": "\"the city sleeps\"", "w": [0,2]}, {"text": "))"} ] },
{ "indent": 2, "chunks": [ {"text": ".but("}, {"text": "i.stay.up", "w": [3,6]}, {"text": ");"} ] },
{ "blank": true },
{ "chunks": [ {"text": "now.when("}, {"text": "i.counting", "w": [7,7]}, {"text": "("}, {"text": "\"every light\"", "w": [8,9]}, {"text": "))"} ] },
{ "indent": 2, "chunks": [ {"text": ".that("}, {"text": "\"fades\"", "w": [10,11], "err": true}, {"text": ");"} ], "error": "light is not defined" }
```
Note how "i stay up" turned into `i.stay.up` (identifiers) while "the city sleeps" stayed a string, and how the sad word "fades" got the red squiggle.

## Do not
- Do not translate or paraphrase the lyrics.
- Do not invent lyrics that are not sung in the chosen range.
- Do not put real code logic (loops, if/else with bodies) - it breaks the rhythm.
- Do not use the reference videos' own lyrics or their watermark.
