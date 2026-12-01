# PP-4 test plan — Patient books a visit and sees the copay

## Application Overview

This plan covers the patient booking flow in PP-4. The ticket's six unnumbered acceptance criteria are called AC1–AC6 in ticket order.

## Plan notes

- **Observed** at `BASE_URL` using the signed-in Silver seed. Find care → Daniel Okafor → Book opened a calendar, enabled and disabled times, In person and Video visit radios, and Reason for visit. The in-person standard visit showed $15.00 before confirmation, in Visit booked, and in Visit receipt. Done opened Appointments → Upcoming. A blank reason appeared as General visit. The exploratory appointment was cancelled through Cancel visit and the native confirmation prompt, and the app reported “Visit cancelled.”
- **Suspected product defect (AC4, BR-BOOK-05).** Visit booked showed the copay but omitted the visit time. The time appeared in a separate transient “Booked” toast marked `aria-hidden`, and later in Appointments and the receipt. Confirmation-time coverage is deferred because the confirmation dialog itself lacks the time.
- BR-BOOK-03 gives conflicting instructions at the exact start instant. Cover strictly before and strictly after, and defer the exact-start case pending clarification. PP-102 cancellation rules are outside PP-4 scope.

## Seed and starting state

- **Seed file** `tests/seed.spec.ts`. **Target Playwright spec** `tests/booking/pp-4.spec.ts`.
- Start each scenario in a fresh browser context on the versioned synthetic seed pack. Provision unique synthetic patients and scenario-owned provider slots. Use the seed's `signedInSilverPatient` setup and follow the pattern in `fixtures/patient.ts` for distinct accounts. Submit configured credentials, poll the synthetic mailbox for a message addressed to that patient and newer than the sign-in attempt, and submit the matching OTP. Keep credentials and codes out of artifacts. The demo seed signs in one patient. Scenario 4 requires two provisioned patients in isolated contexts.
- Resolve test dates against the clinic and the application clock. Provide open, closed, past, and booked slot states through controlled seed data as required. For time-dependent cases, control the application clock as well as the browser where supported. Treat unavailable setup data as a fixture blocker. Use the reset process to remove scenario data. Each scenario passes when all stated expectations hold.

## Scenarios

### 1. Book an open future standard visit and check the Silver copay and default reason

**Tags** @BR-BOOK-01 @BR-BOOK-04 @BR-BOOK-06 · **AC1, AC2 (blank reason), AC3, AC4 (copay)** · P1

1. Sign in as a Silver patient. In Find care, click Book on Daniel Okafor's card. Select In person, then the seeded future date and an enabled time in Available times.
2. Leave Reason for visit empty. Before pressing Confirm booking, verify the standard visit copay is $15.00 (BR-BOOK-04).
3. Press Confirm booking. Verify Visit booked opens (observed) and shows $15.00 (BR-BOOK-04).
4. Click Done. Under Appointments → Upcoming, locate the new booked row by provider and slot (BR-BOOK-01, observed navigation). Verify its reason is General visit (BR-BOOK-06).
5. Open Receipt for that row. Verify Visit receipt shows a $15.00 copay (BR-BOOK-04).

### 2. A closed future slot cannot be booked

**Tags** @BR-BOOK-01 · **AC1** · P1

1. Sign in and open Book for the seeded provider. Select the future date containing a seeded closed slot. Leave all other times unselected.
2. Inspect the closed time in Available times. Where it is displayed, verify it is disabled (observed for closed times). Attempt to select it using the normal UI and verify the patient cannot proceed with that time (BR-BOOK-01).
3. Open Appointments → Upcoming and verify the patient has no booking for that provider and slot (BR-BOOK-01).

### 3. A past slot cannot be booked

**Tags** @BR-BOOK-01 · **AC1** · P1

1. Seed a slot that would otherwise be open on the previous clinic-local day. Sign in and open the provider's booking calendar.
2. Navigate to the slot's month if needed. Attempt to choose that past date and time through the ordinary booking flow. If it can be selected, press Confirm booking.
3. Verify the UI prevents selection or the submission is refused, and check Appointments for the absence of a new visit for that provider and slot (BR-BOOK-01).

### 4. Refuse a second booking for the same slot

**Tags** @BR-BOOK-01 @BR-BOOK-02 · **AC1, AC6** · P1

1. Sign in as two unique synthetic patients in separate browser contexts, using the mailbox flow for each. Open Book for the same provider and select the same seeded future slot in both contexts.
2. Confirm as patient A and verify the matching row is booked under Appointments → Upcoming (BR-BOOK-01).
3. With patient B's previously selected time still in the booking dialog, press Confirm booking. Verify the second attempt is refused. Check both patients' appointments and verify only patient A has a booking for that provider and slot (BR-BOOK-02).

### 5. Cancel a future visit without a fee and reopen its slot

**Tags** @BR-BOOK-03 · **AC5** · P2

1. Sign in as the owner of a seeded booked visit starting the next clinic-local day. Record the provider, date, time, and the existing charges tied to the booking.
2. Open Appointments → Upcoming, choose Cancel visit on the matching row, and accept the native confirmation prompt (observed). Verify the visit is cancelled and no cancellation fee has been added (BR-BOOK-03). Compare the booking's charges using the test environment's billing records.
3. From Find care, reopen Book for the same provider and date. Verify the original time is open again (BR-BOOK-03).

### 6. Refuse cancellation after the visit has started

**Tags** @BR-BOOK-03 · **AC5** · P2

1. Seed a booked visit and sign in as its owner. Open the matching Upcoming row just before start.
2. Advance the controlled application clock to strictly after the start. From the existing row, attempt Cancel visit and accept the prompt if offered.
3. Verify cancellation is unavailable or refused, the appointment remains booked, and the time has not been released (BR-BOOK-03).

## Not implementable (no approved business rule)

- **AC2 (visit modality selection and non-empty reason behavior)** — No approved rule defines which modalities must be offered or how a patient-entered reason is handled. BR-BOOK-06 supplies the blank-reason default.
- **AC3 (copays beyond Silver standard visits)** — BR-BOOK-04 defines the price and display points for Silver standard visits only.

## Test Scenarios
