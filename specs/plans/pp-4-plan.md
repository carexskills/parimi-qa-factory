# PP-4 test plan — Patient books a visit and sees the copay

## Application Overview

Number AC-1 through AC-6 in ticket order. Start each scenario in a fresh browser context with its own temporary synthetic Silver patient from the booking-patient fixture. Follow its mailbox OTP flow by signing in, polling the test mailbox for a code received after the sign-in request, and entering that code in the UI. Use distinct provider slots across scenarios. Cancel any future bookings that remain at teardown using the patient session and PATCH /api/appointments/{id}. Clear past fixtures through the environment’s normal seed reset. Every listed expectation must pass.

## Plan notes

- Observed on BASE_URL. Find care opens the provider’s booking drawer with In person, Video visit, Reason for visit and enabled and disabled times. Confirm booking is disabled until an enabled time is selected. A synthetic Silver Video visit showed $15.00 in the drawer, confirmation and receipt. Upcoming showed Video visit and the entered synthetic reason. Cancel visit opened a confirmation prompt and accepting it returned to Appointments.
- Suspected product defect for AC-4 / BR-BOOK-05. The Visit booked dialog displayed the copay and omitted the appointment time. A separate Booked status displayed the selected clinic-local date and time. Record this defect for investigation.
- RESOLVED 2026-12-02: confirmed a product defect (deterministic, not flake). Fixed app-side in carexskills/parimipractice-app@32f289a: the Visit booked dialog now shows the clinic-local appointment time. Released as ghcr.io/carexskills/parimi-qa-factory/parimipractice-app@sha256:05893a0d647070ee6d67628acd0a7d6e3e621ce2ceb19bd4e3e4673589a41ae0 (tag sha-32f289a); validated end to end by green promote run 46930448412 (image digest 05893a0d, qa_ref=main). The released 1.0.0 image predates this fix and the current main suite; dispatch the current released digest (docs/promotion.md).
- BR-BOOK-03 both permits and refuses cancellation at the exact start instant. The before-start and after-start cases use the unambiguous sides of that boundary. PP-102 rules apply to a separate release.

## Test Scenarios

### 1. Patient booking and cancellation

**Seed:** `tests/seed.spec.ts`

#### 1.1. Book an open future standard visit and verify Silver copay and default reason [BR-BOOK-01, BR-BOOK-04, BR-BOOK-06]

**File:** `tests/booking/book-an-open-future-standard-visit.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Open Home > Book a visit, then choose Book on Daniel Okafor’s Primary Care card.
  2. Choose In person and an enabled time on a future clinic weekday. Record its date and time in America/Los_Angeles. Leave Reason for visit empty.
    - expect: The drawer shows a $15.00 copay before submission (BR-BOOK-04).
  3. Select Confirm booking and inspect Visit booked.
    - expect: The selected future slot is booked (BR-BOOK-01).
    - expect: Visit booked shows a $15.00 copay (BR-BOOK-04).
  4. Select Done. Locate the booked provider and time in Appointments > Upcoming and open Receipt.
    - expect: The reason is General visit (BR-BOOK-06).
    - expect: Visit receipt shows a $15.00 copay (BR-BOOK-04).

#### 1.2. Refuse a closed future slot [BR-BOOK-01]

**File:** `tests/booking/a-closed-future-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Open Home > Book a visit, then choose Book on Daniel Okafor’s Primary Care card. Use the authenticated GET /api/providers/{id}/slots for a future date to identify a closed time. Choose that date in the drawer.
  2. Attempt to select the closed time with no other time selected.
    - expect: The time is disabled and Confirm booking stays disabled (observed).
  3. Submit the closed slot with the same patient session through POST /api/appointments using the provider, slot start, In person and a synthetic reason. Close the drawer and open Appointments > Upcoming.
    - expect: The request is refused and no appointment is created (BR-BOOK-01).

#### 1.3. Refuse a past slot [BR-BOOK-01]

**File:** `tests/booking/a-past-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Open Home > Book a visit, then choose Book on Daniel Okafor’s Primary Care card. Locate the preceding clinic weekday in the calendar. Use Previous month if needed.
  2. Attempt to select the past date. With the same patient session, submit an in-person booking through POST /api/appointments for that provider and a clinic-local start on the past date. Check Appointments > Upcoming and Past.
    - expect: The past slot cannot be booked. The API refuses the request and neither list shows an appointment for the attempted slot (BR-BOOK-01).

#### 1.4. Refuse a second booking for the same slot [BR-BOOK-01, BR-BOOK-02]

**File:** `tests/booking/refuse-a-second-booking-for-the-same-slot.spec.ts`

**Steps:**
  1. Sign in as two fresh Silver patients in separate contexts. In both contexts, open Find care > Daniel Okafor > Book and select the same enabled future date and time before either patient confirms.
  2. Confirm as patient A and select Done. Leave patient B’s drawer open.
    - expect: A has a booked appointment for the selected slot in Upcoming (BR-BOOK-01).
  3. Confirm the previously selected slot as B. Check Upcoming as B and refresh Upcoming as A.
    - expect: The second attempt is refused. B has no matching booking and A still has the booked slot (BR-BOOK-02).

#### 1.5. Cancel a future visit without a fee and reopen its slot [BR-BOOK-01, BR-BOOK-03]

**File:** `tests/booking/cancel-a-future-visit-without-a-fee-and-reopen-its-slot.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Use GET /api/providers/{id}/slots and POST /api/appointments with the patient session to book an enabled in-person slot for Daniel Okafor at least one day ahead. Record the appointment ID and date and time. In Billing, record the starting balance and charge rows.
  2. Open Appointments > Upcoming. Choose Cancel visit for the arranged appointment and accept the prompt. Read GET /api/appointments with the same session.
    - expect: The appointment status is cancelled (BR-BOOK-03).
  3. Revisit Billing, then open Find care > Daniel Okafor > Book and select the original date.
    - expect: The balance and charge rows equal their starting values and the original slot is enabled again (BR-BOOK-03).

#### 1.6. Refuse cancellation after the visit starts [BR-BOOK-03]

**File:** `tests/booking/refuse-cancellation-after-the-visit-starts.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. With that session, arrange a booked In person appointment for Daniel Okafor via POST /api/dev/appointments. Set start to roughly one hour in the past expressed in America/Los_Angeles and give it a unique synthetic reason. On slot conflict, choose a nearby past minute. Check for HTTP 201 and booked status as fixture preconditions and keep the appointment ID.
  2. Locate the arranged appointment in Appointments > Past using the reason. Submit PATCH /api/appointments/{id} with status cancelled as the same patient and read GET /api/appointments afterward.
    - expect: The request is refused and the arranged appointment remains booked (BR-BOOK-03).

## Not implementable (no approved business rule)

- AC-2 (partial) — No approved rule specifies the visit-type choice or verbatim persistence of a non-empty reason. BR-BOOK-06 covers the empty-reason default.
- AC-3 (partial) — No approved rule defines pre-confirmation copays outside a Silver standard visit.
- AC-4 (partial) — No approved rule defines confirmation copay amounts outside a Silver standard visit.
