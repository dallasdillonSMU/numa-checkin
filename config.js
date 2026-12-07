/* Optional deployment config. Leave geminiKey empty in the public repo.
   Do not commit API keys. A presenter can pass a key in the URL hash
   (#key=...) or paste it in Settings; it is stored only in that browser.
   If you do put a key here, restrict it in Google Cloud Console to HTTP referrer
   https://dallasdillonsmu.github.io/* and to the Generative Language API. */
window.APP_CONFIG = { provider: "auto", geminiKey: "", geminiModel: "gemini-flash-lite-latest", timeoutMs: 22000 };
