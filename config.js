/* Optional deployment config. Leave geminiKey empty in the public repo.
   A presenter can paste a Gemini key in Settings (stored only in that browser).
   If you do put a key here, restrict it in Google Cloud Console to HTTP referrer
   https://dallasdillonsmu.github.io/* and to the Generative Language API. */
window.APP_CONFIG = { provider: "auto", geminiKey: "", geminiModel: "gemini-flash-latest", timeoutMs: 22000 };
