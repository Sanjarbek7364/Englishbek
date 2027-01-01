# R. Murphy — Englishbek companion course

Open **R. Murphy** from the home screen. This is an original educational companion, not a reproduction of the textbook. The grammar topics follow the first fifteen grammar units in order, alternating with fifteen everyday English topics.

Each of the first 30 lessons has:
- four sections: explanations, practice, vocabulary and mixed final test;
- 15 written form-completion and 15 multiple-choice gap exercises;
- 30 new English vocabulary entries (900 distinct entries across the course);
- a vocabulary list, reversible flashcards and all 30 matching pairs;
- a final test with 15 new context/grammar questions and 15 vocabulary questions;
- 30 synthetic English MP3 pronunciations.

Web: choose **Audioni yuklab olish** in the vocabulary section to store a complete lesson audio pack. The service worker retains downloaded packs and serves them offline. Android and Windows packages include the same packs locally, so the audio is offline-ready without additional Internet traffic.

The course is deliberately separate from the original lesson IDs, answers and token economy. Results are currently saved locally by account and lesson, not synchronized via Supabase. A signed, compatible Android APK must be rebuilt from the current production source to distribute the feature to existing Android installations; adding this source does not replace the published 41 APK.

## Rebuild
Run `python3 murphy/build_data.py` to regenerate the questions and word lists. Run `python3 murphy/build_data.py --audio` (FFmpeg with the Flite filter and libmp3lame) to regenerate audio as well; use `--audio --from 21` to generate only the newly added packs.

Run `node tests/murphy.cjs` for deterministic data, interaction and offline cache checks; `node tests/murphy-browser.cjs` with Playwright and Chrome installed for the browser smoke test.
