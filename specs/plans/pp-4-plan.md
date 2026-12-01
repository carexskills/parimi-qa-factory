# PP-4 test plan — Patient books a visit and sees the copay

## Application Overview

PP-4 acceptance criteria are numbered AC-1 through AC-6 in ticket order. Scenarios start fresh with unique synthetic patients from the booking-patient fixture, using its mailbox OTP sign-in flow. Use tests/seed.spec.ts as the signed-in Silver Home reference. Use independent clinic dates or slots and clean up future bookings created by each scenario with the authenticated cancellation endpoint if they remain booked. A scenario passes when all of its expectations hold.

## Plan notes

- Observed on BASE_URL: Find care opens a provider booking calendar with enabled and disabled times, In person and Video visit options, and a reason field. An exploratory Silver video booking displayed the $15.00 copay before confirmation, in Visit booked, and on Visit receipt. Upcoming showed the entered synthetic reason and Video visit. Cancel visit opened a confirmation prompt and accepting it displayed Visit cancelled.
- Suspected product defect, AC-4 / BR-BOOK-05: Visit booked displayed the copay with no visit time. A separate Booked status message displayed the selected clinic-local time. The plan checks the observed status display and does not require a time inside the dialog.
- BR-BOOK-03 gives conflicting instructions for cancellation exactly at the start instant. The plan covers unambiguous before-start and after-start cases. Its after-start fixture uses the documented API ability to create a booked visit in the past. That API acceptance is also a suspected BR-BOOK-01 enforcement gap and is not a booking success expectation.
- PP-102 cancellation rules are outside this ticket.

## Test Scenarios

### 1. Patient booking and cancellation

**Seed:** `tests/seed.spec.ts`

#### 1.1. 01. Book an open future standard visit and verify Silver copay, clinic time and default reason [BR-BOOK-01, BR-BOOK-04, BR-BOOK-05, BR-BOOK-06]

**File:** `tests/booking/book-an-open-future-standard-visit.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient in a browser context set to America/New_York. From Home, choose Book a visit. On Find care, select Book on Daniel Okafor’s Primary Care card.
  2. Select In person and an enabled time on a future clinic weekday. Record the selected date and time in America/Los_Angeles. Leave Reason for visit empty.
    - expect: The copay before confirmation is $15.00 (BR-BOOK-04).
  3. Select Confirm booking and immediately inspect the booking response and Visit booked dialog.
    - expect: The booking succeeds (BR-BOOK-01).
    - expect: The Booked status message displays the selected clinic-local date and time, which differs from the browser-zone equivalent (observed, BR-BOOK-05).
    - expect: Visit booked displays a $15.00 copay (BR-BOOK-04).
  4. Select Done. In Appointments > Upcoming, locate the matching provider and slot. Open its Receipt.
    - expect: The matching appointment is booked (BR-BOOK-01), its reason is General visit (BR-BOOK-06), and Visit receipt shows a $15.00 copay (BR-BOOK-04).

#### 1.2. 02. Refuse a closed future slot [BR-BOOK-01]

**File:** `tests/booking/a-closed-future-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. From Home, choose Book a visit. On Find care, select Book on Daniel Okafor’s Primary Care card. Choose a future clinic weekday with a disabled time in Available times.
  2. Try to select that disabled time with no other time selected.
    - expect: The time cannot be selected and Confirm booking stays disabled (observed).
  3. Close the drawer and open Appointments > Upcoming.
    - expect: The patient has no booking (BR-BOOK-01).

#### 1.3. 03. Refuse a past slot [BR-BOOK-01]

**File:** `tests/booking/a-past-slot-cannot-be-booked.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. From Home, choose Book a visit. On Find care, select Book on Daniel Okafor’s Primary Care card. Use Previous month if needed to find the preceding clinic-local weekday.
  2. Attempt to select the past date.
    - expect: The date cannot be selected and a booking cannot be submitted for that date (BR-BOOK-01).
  3. Close the drawer and check Upcoming and Past under Appointments.
    - expect: No booking was created (BR-BOOK-01).

#### 1.4. 04. Refuse a second booking for the same slot [BR-BOOK-01, BR-BOOK-02]

**File:** `tests/booking/refuse-a-second-booking-for-the-same-slot.spec.ts`

**Steps:**
  1. Sign in two fresh Silver patients in separate browser contexts. From Home, choose Book a visit. On Find care, select Book on Daniel Okafor’s Primary Care card. In both contexts select the same future clinic date and enabled time before submitting either booking.
  2. Confirm as patient A and select Done, leaving patient B’s drawer open.
    - expect: A has a booked appointment for that slot (BR-BOOK-01).
  3. Confirm the previously selected slot as patient B. Inspect the result, then check Upcoming for B and reload Upcoming for A.
    - expect: B’s booking is refused and B has no matching booking. A’s booking remains booked (BR-BOOK-02).

#### 1.5. 05. Cancel a future visit without a fee and reopen its slot [BR-BOOK-03]

**File:** `tests/booking/cancel-a-future-visit-without-a-fee-and-reopen-its-slot.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. Use the authenticated provider slot lookup and POST /api/appointments to arrange a booked in-person visit on an enabled clinic slot at least one day in the future. Record the appointment ID and slot. Open Billing and record the balance and charge rows.
  2. Open Appointments > Upcoming, select Cancel visit for the matching appointment, and accept the prompt.
    - expect: The appointment is cancelled (BR-BOOK-03). Verify with GET /api/appointments for the same patient.
  3. Recheck Billing. From Home, choose Book a visit. On Find care, select Book on Daniel Okafor’s Primary Care card. Select the original clinic date.
    - expect: The balance and charge rows are unchanged and the original slot is enabled again (BR-BOOK-03).

#### 1.6. 06. Refuse cancellation after the visit starts [BR-BOOK-03]

**File:** `tests/booking/refuse-cancellation-after-the-visit-starts.spec.ts`

**Steps:**
  1. Sign in as a fresh Silver patient. With the patient’s authenticated session, POST /api/appointments for Daniel Okafor with an in-person visit starting one hour in the past in clinic-local time. Record the appointment ID and verify the fixture returned HTTP 201 and booked status before attempting cancellation. On a slot conflict use a nearby past minute within the documented 24-hour window.
  2. Open Appointments > Past and locate the arranged visit. Submit PATCH /api/appointments/{id} with status cancelled using the same patient session. Read GET /api/appointments afterward.
    - expect: The cancellation is refused and the appointment remains booked (BR-BOOK-03). Use the environment reset to clear the past fixture.

## Not implementable (no approved business rule)

- AC-2 (partial) — No approved rule defines the in-person versus video choice or persistence of a patient-entered reason verbatim. BR-BOOK-06 covers the reason requirement and the empty-reason default.
- AC-3 (partial) — No approved rule defines copays for plans or visit classes beyond the Silver standard visit in BR-BOOK-04.
- AC-4 (partial) — No approved rule defines confirmation copay amounts beyond the Silver standard visit in BR-BOOK-04.
