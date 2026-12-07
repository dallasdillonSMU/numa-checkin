# Privacy, HIPAA and 42 CFR Part 2 considerations

Source: HHS HIPAA Privacy and Security Rules; 42 CFR Part 2 (eCFR) (https://www.ecfr.gov/current/title-42/chapter-I/subchapter-A/part-2)
Audience: clinician

Substance use disorder treatment records are protected by HIPAA and by 42 CFR Part 2, which adds stricter limits on disclosure of SUD records. The 2024 Part 2 final rule aligned Part 2 more closely with HIPAA but keeps restrictions on using records against patients in legal proceedings.

This pilot prototype uses only synthetic demo clients and stores data in the browser's local storage. Before any real deployment: sign a Business Associate Agreement (BAA) with any AI vendor and host; use a HIPAA-eligible model endpoint with no training on prompts; move storage to an encrypted, access-controlled backend with audit logs; add clinician single sign-on and role-based access; obtain patient consent covering AI analysis and Part 2 disclosures; complete a security risk assessment; validate the risk model against clinician ratings; and define 24/7 coverage for high-risk alerts.
