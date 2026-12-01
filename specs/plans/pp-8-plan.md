# PP-8 Patient Sign-In With a One-Time Code Test Plan

## Application Overview

PP-8 covers patient sign-in with email, password and a six-digit email code, ten-minute expiry, generic credential errors, fifth-attempt lockout and English/Spanish operation. Priority P1 covers core acceptance and security checks. P2 covers localized error handling.

Requirements traceability uses AC1 through AC5 in ticket order. The approved business-rules directory contains only booking and cancellation rules, so no approved BR-ID applies. Obtain human-authored authentication BR-IDs before generating BR-tagged acceptance tests. Proposed Gherkin target is specs/auth/sign-in.feature. The seed tests/seed.spec.ts signs in a Silver patient and was used for reconnaissance. For every execution scenario, start separately in a clean signed-out context and use the mailbox pattern from fixtures/patient.ts, which the seed imports. The seed's preauthenticated page is unsuitable as the actual scenario starting state.

Browser exploration at BASE_URL reached patient Home via the mailbox-backed seed, then sign-out, #/login and #/verify. EN and ES switch the core sign-in labels. Spanish mode shows Verifica tu identidad, Verificar y continuar, and Reenviar código. Show password, the digit input accessible names, and Use a different account remained in English. Confirm whether all ancillary and accessibility labels must be localized. Expiry and lockout are planned checks pending execution.

Reset from the versioned seed before the run, provision uniquely named synthetic patients per scenario, and reserve disposable accounts for lockout. Run every language or input variant with its own fresh state. Use credentials from fixture configuration at execution time. Keep credentials, addresses, OTPs and message bodies out of artifacts. A missing account or mailbox fixture blocks any scenario that depends on it. For expiry boundaries use authoritative server issuance and verification times. A browser-only clock cannot establish those boundaries. If backend time cannot be controlled, run an elapsed-time check with submission safely on either side and record exact-boundary coverage as pending. The plan interprets ten minutes as expiring at exactly 600 seconds. A mismatch with a ticket expectation is a suspected product defect.


## Test Scenarios

### 1. Patient sign-in

**Seed:** `tests/seed.spec.ts`

#### 1.1. Valid credentials require an emailed code before patient access (P1 · AC1, AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
    - expect: The blank English sign-in form is displayed.
  2. In a separate signed-out context, open /app#/patient/labs.
    - expect: The sign-in page is shown without patient data.
  3. Record the sign-in start time and existing mailbox message identities. Fill Email address and Password with the patient's fixture credentials and select Sign in.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  4. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh code containing exactly six decimal digits is delivered to the patient's test mailbox.
  5. Fill Digit 1 of 6 through Digit 6 of 6 in order. If the screen still awaits submission, select Verify and continue.
    - expect: The verification succeeds, the app reaches #/patient/home, and the displayed patient identity matches the account provisioned for this run.
  6. In a separate fresh challenge, attempt to open /app#/patient/labs after entering valid credentials and before submitting a code.
    - expect: The app requires verification or returns to sign-in. No lab data is displayed.

#### 1.2. An unused code remains valid immediately before ten minutes (P1 · AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Record the sign-in start time and existing mailbox message identities. Fill Email address and Password with the patient's fixture credentials and select Sign in.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  3. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh six-digit code arrives.
  4. Using an isolated backend test clock, have the verifier receive the first complete submission at issuance + 9 minutes 59 seconds. Enter the six digits and use Verify and continue if needed.
    - expect: The verification succeeds, the app reaches #/patient/home, and the displayed patient identity matches the account provisioned for this run.

#### 1.3. An unused code expires at ten minutes (P1 · AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Record the sign-in start time and existing mailbox message identities. Fill Email address and Password with the patient's fixture credentials and select Sign in.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  3. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh six-digit code arrives.
  4. Using an isolated backend test clock, have the verifier receive the first complete submission at issuance + 10 minutes. Enter the original six digits and use Verify and continue if needed. Repeat independently at issuance + 10 minutes 1 second.
    - expect: The code is rejected in both runs and the patient receives a verification error or a prompt to obtain a new code.
    - expect: No authenticated patient session, Home or health data becomes available.

#### 1.4. Incomplete, nonnumeric and wrong codes cannot sign in (P1 · AC1, AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Record the sign-in start time and existing mailbox message identities. Fill Email address and Password with the patient's fixture credentials and select Sign in.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  3. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh six-digit code arrives.
  4. In independent fresh challenges, try an empty submission, a five-digit submission, a nonnumeric character and a six-digit value obtained by changing one digit of the current code. Observe the result after attempting Verify and continue where available.
    - expect: Incomplete or nonnumeric input is blocked or rejected. A complete wrong code is rejected with a verification error.
    - expect: No authenticated patient session, Home or health data becomes available.

#### 1.5. A consumed code cannot complete a fresh challenge (P1 · AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Record the sign-in start time and existing mailbox message identities. Fill Email address and Password with the patient's fixture credentials and select Sign in.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  3. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
  4. Fill Digit 1 of 6 through Digit 6 of 6 in order. If the screen still awaits submission, select Verify and continue.
    - expect: The verification succeeds, the app reaches #/patient/home, and the displayed patient identity matches the account provisioned for this run.
  5. Confirm Sign out and open a fresh signed-out context. Request a new challenge and confirm a new message arrived. Use a new challenge with a different code if the numeric values happen to match. Supply the previous successful code before its original expiry.
    - expect: The previous code is rejected.
    - expect: No authenticated patient session, Home or health data becomes available.

#### 1.6. A wrong password gives the same error for registered and unregistered emails (P1 · AC3)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Submit the active patient's email with an incorrect password and capture the visible error and resulting screen. In a separate clean context, submit a syntactically valid unregistered test-domain address with the same incorrect password.
    - expect: Both submissions show equivalent generic error wording and presentation. Both remain on the sign-in form without an OTP challenge or any indication of account existence.
    - expect: No authenticated patient session, Home or health data becomes available.
    - expect: The registered patient's test inbox receives no new sign-in code for the rejected submission.

#### 1.7. The fifth incorrect password locks the account (P1 · AC4)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
    - expect: The disposable account starts unlocked with zero failures.
  2. Submit a wrong password four times for this account, waiting for each response before the next attempt.
    - expect: Each submission shows a credential error and remains signed out. Attempts one through four show no lockout or contact-practice instruction.
  3. Submit the fifth wrong password for the same account.
    - expect: The account is locked and the patient is told to contact the practice.
  4. From a new signed-out context, submit the same patient's correct credentials.
    - expect: Neither a verification challenge nor an authenticated session is granted. Lockout guidance remains available.

#### 1.8. Correct credentials are still accepted after four wrong passwords (P1 · AC4)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Submit four incorrect passwords consecutively for this disposable patient. After the fourth response, submit the correct password for the same email.
    - expect: Verify it’s you appears with six digit inputs and the patient's masked destination. Patient Home and health data are still unavailable.
  3. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh code arrives.
  4. Fill Digit 1 of 6 through Digit 6 of 6 in order. If the screen still awaits submission, select Verify and continue.
    - expect: The verification succeeds, the app reaches #/patient/home, and the displayed patient identity matches the account provisioned for this run.

#### 1.9. Patients can complete sign-in in English and Spanish (P1 · AC5, AC1, AC2)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Run independently in EN and ES. On the blank sign-in page select the target language and inspect the heading, accessible field names, password visibility control and submit label.
    - expect: The selected language is indicated. English shows Sign in to ParimiPractice, Email address, Password and Sign in. Spanish shows Inicia sesión en ParimiPractice, Correo electrónico, Contraseña and Iniciar sesión. Patient-facing sign-in controls are understandable in the selected language.
  3. Enter the fixture email and password using the selected locale's controls and submit.
    - expect: The code challenge retains the selected language and provides understandable instructions, input names and verification action.
  4. Poll the patient's test mailbox through the pattern in fixtures/patient.ts (15 seconds, 250/500/1,000 ms intervals). Select a new message received after submission, scoped to this patient's mailbox. Keep the code as a string, including any leading zero.
    - expect: A fresh six-digit code arrives for the patient.
  5. Enter the code using the selected locale's six digit controls. Use that locale's verification action if needed.
    - expect: The verification succeeds, the app reaches #/patient/home, and the displayed patient identity matches the account provisioned for this run.

#### 1.10. Credential and lockout errors work in both languages (P2 · AC5, AC3, AC4)

**File:** `tests/auth/pp-8-sign-in.spec.ts`

**Steps:**
  1. On a reset seed environment, provision a unique active synthetic patient with a reserved test-domain mailbox, zero failed attempts and a fresh signed-out browser context. Open BASE_URL and select EN unless this scenario specifies ES.
  2. Use a separate disposable patient for each language. Toggle EN to ES and back, checking the form labels after each switch, then select the language under test.
    - expect: The expected heading, field names and submit action follow the selected language.
  3. Submit one incorrect password in the selected language.
    - expect: The generic credential error is understandable in that language and the patient remains on the localized form.
  4. Submit four more incorrect passwords for the same account, waiting for each response.
    - expect: On the fifth failure the patient sees understandable guidance in the selected language to contact the practice. No challenge or session is granted.
