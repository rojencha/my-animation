# SCRIPTING: solid hook, fast pacing (user rule, 2026-11-25)

The script is the first gate. Claude writes it, then **stops and waits for the user's review** (see SKILL.md, "Work in
steps"). Nothing is voiced, built or rendered before the user approves the script.

Measured on the reference (`references/ref2/REPORT.md`):
- **Speed:** the reference reads 3.9 words/s; our ElevenLabs voice reads ~3.75 words/s with trimmed pauses, so plan ~220 words for 60 s.
- **Hook:** a 9-word paradox in the first 2.2 s, then a 3-word punch line.
- **Captions:** they change about 3 times a second, so every second has to carry a word worth reading.

## 1. The hook (first 3 seconds decide everything)
- **Line 1: 7–12 words, spoken in ≤ 2.5 s.** It states the strangest true thing in the story as a plain fact.
  - Start on something concrete: a number, a person, "You", a place, an object.
  - Never open with "Did you know", "In this video", "Have you ever wondered", "Let's talk about", or a
    year-and-place setup.
- **Line 2: a 2–5 word punch** that tightens the screw: a rule, a contradiction, a consequence, a deadline.
  - It ends on a hard word.
- **Open a loop inside 5 s.** The viewer must want one specific answer ("...and nobody could explain why").
  - Pay it off only in the last 15 %.
- **Hook patterns** (pick the strongest for the topic):
  1. **Absurd fact:** "A man once sued himself, and won."
  2. **Impossible rule:** "Every pilot is trained to ignore their own eyes." / "Rule one: never look down."
  3. **You-are-the-victim:** "Your brain is lying to you every time you blink."
  4. **Countdown stakes:** "You have eleven seconds before this goes wrong."
  5. **Contradiction:** "The safest seat on a plane is the one nobody wants."
  6. **Named everyman in trouble:** "Gary just bought the cheapest house in town. There's a reason."
- **Hook test** before showing the user. Every hook must pass all of these:
  - it makes sense with the sound off (the captions carry it),
  - it is true and sourced,
  - it creates one clear question,
  - it fits on 4–6 caption cues,
  - it can be shown, not just said.
- **Write 3 hooks.** Put the best one in the script and list the other two under it for the user to swap in.

## 2. Pacing
- **~3.75 words/s** for the ElevenLabs voice (`scripts/eleven_tts.py`, pauses trimmed): **~220 words for 60 s**. Count words before the script gate.
- **Pauses:** under 0.15 s between sentences, under 0.1 s inside lines. Total pauses under 4 s for a 50 s short.
- **Sentence length:** median ≤ 11 words, none over 18. Mix long and short: a long setup, then a short punch.
- **One new picture per sentence:** every sentence must change what is on screen (a new action, framing, prop or
  place). If two sentences would show the same thing, cut one.
- **A turn every 8–10 s:** a reveal, a reversal, a number, a joke. At the middle, re-hook with a pivot line
  ("But here's the weird part.", "You see, ...") and then explain.
- **No filler:** no "basically", "actually", "so yeah", "in fact", "interestingly". No recap. No call to action.
  The video ends on the last word of the payoff.
- **Length:** 45–60 s (180–240 words) unless the user asks otherwise.

## 3. Structure (beats with target times for a 50 s short)
| beat | time | job |
|---|---|---|
| Hook + punch | 0–4 s | the strangest true thing + the screw-turn; open the loop |
| Setup | 4–12 s | who / where / what's at stake, in concrete images (a named everyman, a number) |
| Escalation | 12–28 s | 3–4 beats, each bigger; one exaggeration joke (claim vs reality, a real fact) |
| Pivot | ~28 s | "You see," / "Here's the trick." Re-hook |
| Explanation | 28–42 s | one mechanism through one everyday analogy; every clause visual |
| Payoff + callback | 42–50 s | close the loop; the last line twists back on the hook; it ends on the punch word |

## 4. Rules that stay
- Every fact is researched and sourced at the top of SCRIPT.md. Jokes are real facts.
- English only, one steady narrator tone, our own story and characters.
- Never use the words "luckily" / "unluckily".
- Never describe what the viewer already sees; say what the picture cannot.

## 5. What the user gets at the script gate (SCRIPT.md)
1. **Facts + sources** (with caveats where a source was only a summary).
2. **The script,** one line per caption-friendly sentence, plus a word count and an estimated length at 3.75 words/s (ElevenLabs).
3. **Two alternative hooks.**
4. **A beat sheet:** what is on screen per sentence, the set, the light mood, the camera move, and the punch words
   that get a snap zoom or a kick.
5. Then **stop**. Wait for approval or edits before generating the voice.
