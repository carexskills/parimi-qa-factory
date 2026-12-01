# PP-4 test plan — Patient books a visit and sees the copay

## Application Overview

PP-4 covers booking and cancelling a synthetic patient visit. AC1–AC6 refer to the six acceptance criteria in ticket order.

## Starting state

Start each scenario from the versioned seed pack in a fresh browser context. Use `tests/seed.spec.ts` for the seeded exploration flow and the `newSilverPatient` fixture pattern in `fixtures/booking-patient.ts` for independent patients. Provision a uniquely named synthetic Silver patient, submit the sign-in form, poll the synthetic mailbox for that address and a message newer than the sign-in attempt, and submit its OTP. Use separate contexts for the two patients in the double-booking case. Keep credentials, tokens and OTP values out of artifacts.

Use scenario-owned provider slots. Select future dates and identify times in the clinic's time zone. Record each created appointment ID and use the fixture reset to remove scenario-owned data, including arranged past appointments. Each scenario passes when all listed expectations hold and fails when any expectation is violated.

## Plan notes

- **Observed** at BASE_URL with the Silver seed. Find care → Daniel Okafor → Book opened a calendar with enabled and disabled times, In person and Video visit radios, a Reason for visit field, and Confirm booking. The drawer identified the clinic time zone as America/Los_Angeles. The standard in-person flow displayed $15.00 in the drawer, Visit booked, and Visit receipt. Done opened Appointments → Upcoming, where the blank reason appeared as General visit. Cancel visit opened a native confirmation prompt, which was accepted for the exploratory booking.
- **Suspected product defect (AC4, BR-BOOK-05).** For the exploratory December 4 booking at 8:00 AM clinic time, the Visit booked dialog showed the $15.00 copay and omitted the visit time. The Upcoming row and the receipt displayed the selected time. The confirmation-time assertion is deferred pending resolution.
- BR-BOOK-03 specifies both allowance and refusal at the exact start instant. The scenarios use times strictly before and strictly after the start. The proposed PP-102 cancellation window is outside PP-4 scope.

## Test Scenarios

### 1. Patient booking and cancellation

**Seed:** `tests/seed.spec.ts`

#### 1.1. Book an open future standard visit and verify the Silver copay and default reason · @BR-BOOK-01 @BR-BOOK-04 @BR-BOOK-06 · AC1, AC2 (blank reason), AC3, AC4 (copay) · P1

**File:** `tests/booking/book-an-open-future-standard-visit.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Open Find care, click Book on Daniel Okafor’s card, select In person for the standard visit, and select an enabled time on a future clinic date.
  2. Leave Reason for visit blank and inspect the copay before pressing Confirm booking.
    - expect: The pre-confirmation copay is $15.00 (BR-BOOK-04).
  3. Press Confirm booking.
    - expect: Visit booked opens (observed).
    - expect: The confirmation copay is $15.00 (BR-BOOK-04).
  4. Click Done and locate the exact provider, date and time under Appointments → Upcoming (observed navigation).
    - expect: The selected visit is booked (BR-BOOK-01) and has reason General visit (BR-BOOK-06).
  5. Open Receipt on that row.
    - expect: Visit receipt shows a $15.00 copay (BR-BOOK-04).

#### 1.2. Refuse a closed future slot · @BR-BOOK-01 · AC1 · P1

**File:** `tests/booking/a-closed-future-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh patient. Open Book for Daniel Okafor and choose the third future clinic weekday. Record a disabled time from Available times after the date loads. The exploratory date had disabled times at 11:00 AM, 11:30 AM and 2:00 PM. Use the actual disabled time for the selected date.
    - expect: The closed time is displayed as disabled (observed).
  2. Attempt to choose the closed time using the normal UI, with no other time selected.
    - expect: The closed time cannot be selected or confirmed (BR-BOOK-01).
  3. Close the drawer and check Appointments → Upcoming.
    - expect: There is no booking for the patient at that provider and time (BR-BOOK-01).

#### 1.3. Refuse a past slot · @BR-BOOK-01 · AC1 · P1

**File:** `tests/booking/a-past-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh patient. Open Book for Daniel Okafor. Identify the most recent weekday strictly before the current clinic date, and use Previous month if needed to reach it.
  2. Try to select that date and an ordinary clinic time. If selection is permitted, try Confirm booking.
    - expect: The flow blocks selection or refuses the attempted booking for the past time (BR-BOOK-01).
  3. Open Appointments and check both Upcoming and Past for the attempted provider and time.
    - expect: No appointment was created for the attempted time (BR-BOOK-01).

#### 1.4. Refuse the second patient’s booking for the same slot · @BR-BOOK-01 @BR-BOOK-02 · AC1, AC6 · P1

**File:** `tests/booking/refuse-a-second-booking-for-the-same-slot.spec.ts`

**Steps:**
  1. Sign in as two fresh patients in isolated browser contexts. In both contexts open Daniel Okafor’s Book drawer and select the same enabled future clinic-local date and time.
  2. Press Confirm booking as patient A, click Done, and locate the matching row in Appointments → Upcoming.
    - expect: A has a booked visit for that slot (BR-BOOK-01).
  3. With the original selection still open as patient B, press Confirm booking. Check both patients’ Upcoming lists.
    - expect: The second attempt is refused and only patient A has a booked visit for that provider and slot (BR-BOOK-02).

#### 1.5. Cancel before the start without a fee and reopen the slot · @BR-BOOK-03 · AC5 · P2

**File:** `tests/booking/cancel-a-future-visit-without-a-fee-and-reopen-its-slot.spec.ts`

**Steps:**
  1. Create a booked visit for a fresh patient by posting to /api/appointments under the patient’s authenticated session. Use an open slot on the next clinic weekday. Record the appointment ID, provider, start and patient's baseline balance and charge rows in Billing.
  2. Open Appointments → Upcoming and choose Cancel visit on the matching row. Accept the native prompt (observed). Check the appointment status and compare Billing with the baseline.
    - expect: The visit is cancelled and no cancellation charge is added (BR-BOOK-03).
  3. Reopen the same provider’s Book drawer and select the original date.
    - expect: The original time is available for selection again (BR-BOOK-03).

#### 1.6. Refuse cancellation after the start · @BR-BOOK-03 · AC5 · P2

**File:** `tests/booking/refuse-cancellation-after-the-visit-starts.spec.ts`

**Steps:**
  1. Sign in as a fresh patient and use the patient’s authenticated session to POST /api/appointments with a scenario-owned provider and a start one hour in the past. Use the verified fixture path in docs/system-map.md. Record the returned appointment ID and verify HTTP 201 and initial status booked as fixture preconditions.
  2. Open Appointments → Past and locate the arranged visit by provider, start and the unique fixture reason. If the matching row offers Cancel visit, use it and accept any native prompt. If the control is absent, attempt the cancellation through PATCH /api/appointments/{id} with status cancelled under the same patient's authenticated session.
    - expect: The cancellation attempt is refused (BR-BOOK-03).
  3. Refresh Appointments or read the patient’s appointment list with GET /api/appointments and locate the arranged ID.
    - expect: The appointment remains booked (BR-BOOK-03).

## Not implementable (no approved business rule)

- **AC2 (visit modality selection and persistence of a supplied reason)** — No approved rule defines the required visit modalities or how a supplied reason is stored. BR-BOOK-06 covers a booking reason and the blank default.
- **AC3 (other plans or visit categories)** — BR-BOOK-04 approves a copay expectation for Silver standard visits only.
