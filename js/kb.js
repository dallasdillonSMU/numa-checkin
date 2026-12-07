/* Numa Check-In knowledge base (RAG corpus).
   Each document is split into paragraph chunks at load time and indexed with BM25 (see rag.js).
   Sources are public; see references.md in the project folder. No patient data. */
window.KB_DOCS = [
{
id:"phq9", title:"PHQ-9 Patient Health Questionnaire: items and scoring",
source:"Kroenke, Spitzer & Williams (2001); Pfizer PHQ Screeners (phqscreeners.com)", url:"https://www.phqscreeners.com/",
audience:"clinician",
text:`The PHQ-9 is a nine-item self-report depression screener. Each item asks: "Over the last 2 weeks, how often have you been bothered by any of the following problems?" Answers: Not at all = 0, Several days = 1, More than half the days = 2, Nearly every day = 3. Total score ranges from 0 to 27.

PHQ-9 items: (1) Little interest or pleasure in doing things. (2) Feeling down, depressed, or hopeless. (3) Trouble falling or staying asleep, or sleeping too much. (4) Feeling tired or having little energy. (5) Poor appetite or overeating. (6) Feeling bad about yourself, or that you are a failure or have let yourself or your family down. (7) Trouble concentrating on things, such as reading the newspaper or watching television. (8) Moving or speaking so slowly that other people could have noticed, or the opposite, being so fidgety or restless that you have been moving around a lot more than usual. (9) Thoughts that you would be better off dead or of hurting yourself in some way.

PHQ-9 severity bands: 0-4 minimal or none; 5-9 mild; 10-14 moderate; 15-19 moderately severe; 20-27 severe. A score of 10 or higher has good sensitivity and specificity for major depression (Kroenke et al., 2001). Suggested actions: 5-9 watchful waiting and repeat at follow-up; 10-14 treatment plan, consider counseling and follow-up; 15-19 active treatment with psychotherapy and/or medication; 20-27 immediate initiation of treatment and expedited referral to a mental health specialist.

PHQ-9 item 9 (thoughts of being better off dead or of self-harm) requires same-day follow-up whenever it is scored above 0, regardless of the total score. A positive item 9 is a screen, not a diagnosis; it should prompt a direct suicide risk assessment by a qualified clinician, for example with the Columbia Suicide Severity Rating Scale (C-SSRS) screener.

PHQ-9 functional question: "If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?" (Not difficult at all, Somewhat difficult, Very difficult, Extremely difficult). It is not scored but helps interpret severity. The PHQ-2 is the first two items; a PHQ-2 score of 3 or more suggests completing the full PHQ-9. The PHQ is in the public domain; no permission is required to reproduce or translate it.`},
{
id:"gad7", title:"GAD-7 Generalized Anxiety Disorder scale: items and scoring",
source:"Spitzer, Kroenke, Williams & Löwe (2006); Pfizer PHQ Screeners", url:"https://www.phqscreeners.com/",
audience:"clinician",
text:`The GAD-7 is a seven-item anxiety screener using the same 2-week time frame and 0-3 response scale as the PHQ-9 (Not at all, Several days, More than half the days, Nearly every day). Total score ranges from 0 to 21.

GAD-7 items: (1) Feeling nervous, anxious, or on edge. (2) Not being able to stop or control worrying. (3) Worrying too much about different things. (4) Trouble relaxing. (5) Being so restless that it is hard to sit still. (6) Becoming easily annoyed or irritable. (7) Feeling afraid, as if something awful might happen.

GAD-7 severity bands: 0-4 minimal; 5-9 mild; 10-14 moderate; 15-21 severe. A cut point of 10 or more identifies probable generalized anxiety disorder and warrants further clinical evaluation. The first two items form the GAD-2 (score of 3 or more suggests completing the full GAD-7). Anxiety is common in early recovery and during withdrawal, so scores should be interpreted alongside detox status and sleep.`},
{
id:"bigbook86", title:"AA Big Book, Step 10 and the nightly review (pp. 84-88)",
source:"Alcoholics Anonymous (\"Big Book\"), 4th ed., Chapter 6 \"Into Action\", pp. 84-88, AA World Services", url:"https://www.aa.org/the-big-book",
audience:"both",
text:`Step Ten: "Continued to take personal inventory and when we were wrong promptly admitted it." The Big Book describes Step Ten as a daily practice: "Continue to watch for selfishness, dishonesty, resentment, and fear. When these crop up, we ask God at once to remove them. We discuss them with someone immediately and make amends quickly if we have harmed anyone. Then we resolutely turn our thoughts to someone we can help." (p. 84)

The nightly review (p. 86): "When we retire at night, we constructively review our day. Were we resentful, selfish, dishonest or afraid? Do we owe an apology? Have we kept something to ourselves which should be discussed with another person at once? Were we kind and loving toward all? What could we have done better? Were we thinking of ourselves most of the time? Or were we thinking of what we could do for others, of what we could pack into the stream of life?"

The Big Book warns against turning the review into self-punishment: "But we must be careful not to drift into worry, remorse or morbid reflection, for that would diminish our usefulness to others. After making our review we ask God's forgiveness and inquire what corrective measures should be taken." (p. 86) A healthy nightly inventory therefore balances honest accounting of where we fell short with what went well and a concrete next step.

On awakening (pp. 86-87) the Big Book suggests thinking about the twenty-four hours ahead and asking for direction, which pairs naturally with a morning intention. Members may use "God" or "Higher Power" as each understands it; a check-in tool should keep spiritual language optional.`},
{
id:"tenthstep", title:"10th Step inventory formats used in recovery programs",
source:"Twelve Steps and Twelve Traditions, Step Ten (AA World Services); common sponsor worksheets", url:"https://www.aa.org/twelve-steps-twelve-traditions",
audience:"both",
text:`Twelve Steps and Twelve Traditions describes three kinds of Step Ten inventory: the spot-check inventory taken any time of day when we start to get tangled up in emotions; the nightly inventory at day's end, which balances the day's credits and debits; and periodic longer reviews with a sponsor or spiritual advisor, sometimes on an annual or semiannual retreat.

A common nightly 10th Step worksheet asks: Where was I resentful today, at whom, and why? Where was I selfish or self-seeking? Where was I dishonest? Where was I afraid? Do I owe anyone an apology or amends? Did I keep something to myself that I should discuss with my sponsor or another person? Was I kind and loving toward all? What could I have done better? Was I thinking mostly of myself, or of what I could do for others? What am I grateful for today, and what did I do well?

Many worksheets end with a plan: one amends to make, one person to call (sponsor, peer, or counselor), and one thing to do differently tomorrow. The 12 and 12 describes the inventory as a way to stay "in good emotional balance", and says the point is progress, not perfection. Patterns that repeat across nightly inventories (the same resentment, recurring fear, isolation) are useful material to bring to a sponsor or therapist.`},
{
id:"journal", title:"Recovery journaling prompts",
source:"Numa Check-In clinical content team (prototype), adapted from CBT, DBT and relapse-prevention practice", url:"",
audience:"client",
text:`Journaling supports recovery by naming emotions, noticing triggers, and tracking progress. Prompts for cravings and triggers: What triggered a craving today, and what did I do instead of using? Where in my body did I feel the urge, and how long did it last? Using the HALT check, was I Hungry, Angry, Lonely, or Tired?

Prompts for emotions and thoughts (CBT): What thought kept coming back today? What is the evidence for and against it? What would I tell a friend who had this thought? Prompts for distress tolerance (DBT): What skill did I use when things got hard (breathing, cold water, distraction, opposite action)? Did it help, and what will I try next time?

Prompts for connection and purpose: Who did I connect with today? Who could I reach out to tomorrow? What gave me a sense of purpose or meaning? Prompts for gratitude and progress: Three things I am grateful for today. One thing I did today that my past self could not have done. What does a good day in recovery look like for me, and what one step gets me closer to it?

Prompts for family and relationships: What do I want the people I love to know about my recovery? Is there a boundary I need to set or respect? Prompts for the future: Write a short letter to yourself one year from now. What do you hope has changed?`},
{
id:"numa_programs", title:"Numa Recovery Centers: programs and services",
source:"numarecoverycenters.com (home, About, Treatment pages)", url:"https://numarecoverycenters.com/",
audience:"both",
text:`Numa Recovery Centers is a private drug and alcohol rehab in Los Angeles offering medically supervised detox and residential treatment in three renovated craftsman homes (18 beds) at 826 N Mariposa Ave, Los Angeles. Care is provided by licensed clinicians. Numa is accredited by The Joint Commission, licensed by the California Department of Health Care Services (License 191284AP), and LegitScript certified. It works with most major insurance providers, including many PPO plans.

Detox: physician-led care with 24/7 medical and clinical coverage, a withdrawal plan built around the individual after a full assessment of substance use, physical health and mental health. Detox typically lasts several days to about 10 days, and most clients move straight into residential treatment with the same team.

Residential treatment: after detox, clients live in one of three private homes for structured treatment combining individual and group therapy, dual-diagnosis care for anxiety, depression and trauma, and relapse-prevention skills, inside a small peer community. Programs typically run 30 to 90 days. Amenities include a gym, sauna, cold plunge, lounges and chef-prepared meals.

Aftercare: aftercare bridges residential treatment and everyday life. Clients gradually take back work, family and daily routines while continuing individual sessions, group therapy and support meetings, and leave with an aftercare plan for long-term recovery. Numa treats alcohol use disorder, substance use disorder, opioid and heroin use disorder, and co-occurring mental health conditions (anxiety, depression, trauma, PTSD, bipolar). Therapies include CBT, DBT, trauma-informed care, a family program and holistic wellness. Numa was founded by people in recovery, for people in recovery.

Numa admissions and contact: call (888) 991-6862, available 24/7. The admissions line is not an emergency service.`},
{
id:"crisis", title:"Crisis resources",
source:"988 Suicide & Crisis Lifeline (988lifeline.org); SAMHSA National Helpline; Numa Recovery Centers", url:"https://988lifeline.org/",
audience:"both",
text:`If you are in immediate danger or having a medical emergency, including a possible overdose, call 911 now. If you are thinking about suicide, hurting yourself, or are in emotional distress, call or text 988 to reach the 988 Suicide & Crisis Lifeline, free and confidential, 24 hours a day, 7 days a week. You can also chat at 988lifeline.org. Veterans can press 1 after dialing 988. Spanish speakers can press 2.

The SAMHSA National Helpline, 1-800-662-HELP (4357), is free, confidential, available 24/7, and offers treatment referral and information for substance use and mental health in English and Spanish. Numa clients can also call Numa at (888) 991-6862 to reach staff, and residential clients can go to any staff member on site at any time.

If someone may be overdosing on opioids (unresponsive, slow or stopped breathing, blue lips, pinpoint pupils), call 911, give naloxone (Narcan) if available, and stay with them. Naloxone is available without a prescription in pharmacies in the United States.`},
{
id:"escalation", title:"Clinician risk-escalation protocol (prototype policy)",
source:"Prototype protocol drafted from the Columbia Protocol (C-SSRS) triage guidance and The Joint Commission NPSG 15.01.01", url:"https://cssrs.columbia.edu/",
audience:"clinician",
text:`Risk level HIGH (red): any expression of suicidal ideation, intent or plan, self-harm, homicidal ideation, possible overdose, PHQ-9 item 9 scored 1 or higher, or PHQ-9 total of 20 or more. Action: the client is shown 988 and 911 immediately; the on-call clinician is notified at once and must contact the client the same day (residential clients: in person within the hour). Complete a C-SSRS screener and safety plan, document the contact, and do not leave an alert unacknowledged.

Risk level MODERATE (amber): reported relapse or use, strong cravings (7 or more out of 10), hopelessness, isolation, PHQ-9 of 15-19, GAD-7 of 15 or more, or a sharp drop in sentiment versus the client's baseline. Action: primary clinician reviews within 24 hours, discusses at the next individual session, and updates the relapse-prevention plan. Relapse is treated as information for adjusting treatment, not as failure.

Risk level LOW (green): minimal to mild scores and stable or improving sentiment. Action: routine review at the weekly treatment team meeting.

The AI risk flag supports but never replaces clinical judgment. Clinicians should read the quoted evidence and the full transcript before acting, and must document their own assessment. False positives are expected because the keyword safety net is deliberately sensitive.

The Joint Commission National Patient Safety Goal 15.01.01 requires behavioral health organizations to screen for suicide risk with a validated tool, assess patients who screen positive, document risk level and mitigation plan, and provide counseling and follow-up at discharge.`},
{
id:"relapse", title:"Relapse prevention and the science of recovery",
source:"NIDA, Drugs, Brains, and Behavior: The Science of Addiction (Treatment and Recovery); SAMHSA", url:"https://nida.nih.gov/publications/drugs-brains-behavior-science-addiction/treatment-recovery",
audience:"both",
text:`Addiction is a chronic, treatable condition. Like treatment for other chronic diseases such as heart disease or asthma, addiction treatment is not a cure but a way of managing the condition (NIDA). Relapse rates for substance use disorders are similar to those for other chronic illnesses such as hypertension and asthma. Relapse does not mean treatment has failed; it signals that treatment should be resumed, modified, or changed.

Relapse after a period of abstinence can be dangerous. Tolerance drops, so using the same amount as before can cause an overdose. Detoxification alone is not treatment; without follow-up care it usually leads to a return to use.

Relapse often unfolds in stages: emotional relapse (bottling up feelings, isolating, poor sleep and self-care), mental relapse (cravings, romanticizing past use, bargaining, planning), then physical relapse (using). Early warning signs include skipping meetings or therapy, isolation, hopelessness, and returning to old people and places.

Coping skills for cravings: urge surfing (cravings rise, peak and pass, often within 15 to 30 minutes), playing the tape forward, calling a sponsor or peer, leaving the trigger situation, HALT (Hungry, Angry, Lonely, Tired) checks, exercise, and attending a meeting. SAMHSA describes four dimensions that support recovery: health, home, purpose and community. Connection is protective; isolation is a risk factor.`},
{
id:"sentiment", title:"How the AI sentiment and risk analysis works",
source:"Numa Check-In design document (prototype)", url:"",
audience:"clinician",
text:`Each completed check-in is analyzed in two layers. Layer 1 is deterministic: validated screener scores and bands are computed by code (never by the AI), and a keyword safety net scans every client message for suicidal ideation, self-harm, overdose, relapse, cravings, hopelessness and isolation. Layer 2 is a large language model that reads the whole conversation and returns structured JSON: sentiment score from -1 to +1, risk flags with quoted evidence, a risk level, and a three-sentence clinician summary.

The final risk level is the highest of the deterministic rules and the model's judgment, so the AI can raise risk but cannot lower a rule-based flag. If the AI service is unavailable, the app falls back to a lexicon-based sentiment score and rule-based flags, and labels the result "offline analysis" so clinicians know.

Sentiment trends matter more than single scores: a sustained decline over several check-ins, or a drop of 0.4 or more compared with the client's recent average, is flagged for review.`},
{
id:"privacy", title:"Privacy, HIPAA and 42 CFR Part 2 considerations",
source:"HHS HIPAA Privacy and Security Rules; 42 CFR Part 2 (eCFR)", url:"https://www.ecfr.gov/current/title-42/chapter-I/subchapter-A/part-2",
audience:"clinician",
text:`Substance use disorder treatment records are protected by HIPAA and by 42 CFR Part 2, which adds stricter limits on disclosure of SUD records. The 2024 Part 2 final rule aligned Part 2 more closely with HIPAA but keeps restrictions on using records against patients in legal proceedings.

This pilot prototype uses only synthetic demo clients and stores data in the browser's local storage. Before any real deployment: sign a Business Associate Agreement (BAA) with any AI vendor and host; use a HIPAA-eligible model endpoint with no training on prompts; move storage to an encrypted, access-controlled backend with audit logs; add clinician single sign-on and role-based access; obtain patient consent covering AI analysis and Part 2 disclosures; complete a security risk assessment; validate the risk model against clinician ratings; and define 24/7 coverage for high-risk alerts.`}
];
