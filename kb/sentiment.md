# How the AI sentiment and risk analysis works

Source: Numa Check-In design document (prototype)
Audience: clinician

Each completed check-in is analyzed in two layers. Layer 1 is deterministic: validated screener scores and bands are computed by code (never by the AI), and a keyword safety net scans every client message for suicidal ideation, self-harm, overdose, relapse, cravings, hopelessness and isolation. Layer 2 is a large language model that reads the whole conversation and returns structured JSON: sentiment score from -1 to +1, risk flags with quoted evidence, a risk level, and a three-sentence clinician summary.

The final risk level is the highest of the deterministic rules and the model's judgment, so the AI can raise risk but cannot lower a rule-based flag. If the AI service is unavailable, the app falls back to a lexicon-based sentiment score and rule-based flags, and labels the result "offline analysis" so clinicians know.

Sentiment trends matter more than single scores: a sustained decline over several check-ins, or a drop of 0.4 or more compared with the client's recent average, is flagged for review.
