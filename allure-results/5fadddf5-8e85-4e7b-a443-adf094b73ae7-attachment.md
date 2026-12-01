# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: booking/refuse-cancellation-after-the-visit-starts.spec.ts >> Patient booking and cancellation >> Refuse cancellation after the start
- Location: tests/booking/refuse-cancellation-after-the-visit-starts.spec.ts:9:7

# Error details

```
Error: Past visit arrangement returned HTTP 409
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - generic [ref=e4]:
    - complementary "Main navigation" [ref=e5]:
      - link "ParimiPractice Care network portal" [ref=e6] [cursor=pointer]:
        - /url: "#/patient/home"
        - generic [ref=e11]:
          - text: ParimiPractice
          - generic [ref=e12]: Care network portal
      - navigation [ref=e13]:
        - generic [ref=e14]: My care
        - link "Home" [ref=e15] [cursor=pointer]:
          - /url: "#/patient/home"
        - link "Find care" [ref=e19] [cursor=pointer]:
          - /url: "#/patient/find"
        - link "Appointments" [ref=e23] [cursor=pointer]:
          - /url: "#/patient/appointments"
        - link "Messages" [ref=e27] [cursor=pointer]:
          - /url: "#/patient/messages"
        - link "Test results" [ref=e31] [cursor=pointer]:
          - /url: "#/patient/labs"
        - link "Medications" [ref=e35] [cursor=pointer]:
          - /url: "#/patient/meds"
        - link "Consent forms" [ref=e39] [cursor=pointer]:
          - /url: "#/patient/consent"
        - link "Vitals" [ref=e43] [cursor=pointer]:
          - /url: "#/patient/vitals"
        - link "Pre-visit intake" [ref=e47] [cursor=pointer]:
          - /url: "#/patient/intake"
        - link "Lab orders" [ref=e51] [cursor=pointer]:
          - /url: "#/patient/lab-orders"
        - generic [ref=e55]: Account
        - link "Insurance" [ref=e56] [cursor=pointer]:
          - /url: "#/patient/insurance"
        - link "Billing" [ref=e60] [cursor=pointer]:
          - /url: "#/patient/billing"
        - link "Settings" [ref=e64] [cursor=pointer]:
          - /url: "#/settings"
        - link "Documents" [ref=e68] [cursor=pointer]:
          - /url: "#/patient/documents"
        - generic [ref=e72]: Training
        - link "Design system" [ref=e73] [cursor=pointer]:
          - /url: "#/design-system"
      - generic [ref=e77]: ParimiPractice Network · 20 locations · 12 statesv1.0.0 · fictional data
    - generic [ref=e78]:
      - banner [ref=e79]:
        - heading "Home" [level=1] [ref=e80]
        - group "Language" [ref=e81]:
          - button "EN" [pressed] [ref=e82] [cursor=pointer]
          - button "ES" [ref=e83] [cursor=pointer]
        - button "Notifications" [ref=e84] [cursor=pointer]
        - generic [ref=e87]:
          - generic [aria-hidden] [ref=e88]: TP
          - generic [ref=e89]:
            - generic [ref=e90]: Test Patient1df9355d3001
            - text: Patient
          - button "Sign out" [ref=e91] [cursor=pointer]
      - main [ref=e92]:
        - generic [ref=e93]:
          - generic [ref=e94]:
            - heading "Good to see you, Test" [level=2] [ref=e95]
            - paragraph [ref=e96]: Tuesday, December 1 · ParimiPractice Riverbend Clinic, San Jose
          - region "Announcement" [ref=e98]:
            - generic [ref=e99]:
              - text: It’s time for your annual physical
              - paragraph [ref=e100]: Most plans cover it at no cost. Book in under a minute.
            - link "Book my physical" [ref=e101] [cursor=pointer]:
              - /url: "#/patient/find"
          - generic [ref=e102]:
            - region [ref=e103]:
              - generic [ref=e104]:
                - heading "Your next appointment" [level=3] [ref=e105]
                - link "All appointments" [ref=e106] [cursor=pointer]:
                  - /url: "#/patient/appointments"
              - paragraph [ref=e108]:
                - text: No upcoming visits.
                - link "Book one" [ref=e109] [cursor=pointer]:
                  - /url: "#/patient/find"
                - text: .
            - generic [ref=e110]:
              - heading "Quick actions" [level=3] [ref=e112]
              - generic [ref=e113]:
                - link "Book a visit" [ref=e114] [cursor=pointer]:
                  - /url: "#/patient/find"
                - link "Message my care team" [ref=e115] [cursor=pointer]:
                  - /url: "#/patient/messages"
                - link "Refill a prescription" [ref=e116] [cursor=pointer]:
                  - /url: "#/patient/meds"
                - link "Pay a bill" [ref=e117] [cursor=pointer]:
                  - /url: "#/patient/billing"
      - contentinfo [ref=e122]:
        - generic [ref=e123]: ParimiPractice is a fictional training application. Not a real medical service. All names and data are fictional. No PHI.
        - link "Challenge map" [ref=e124] [cursor=pointer]:
          - /url: "#/challenges"
        - generic [ref=e125] [cursor=pointer]:
          - switch "Chaos mode" [ref=e126]
          - text: Chaos mode
        - button "Chaos settings" [ref=e127] [cursor=pointer]
```

# Test source

```ts
  1  | // Spec: specs/plans/pp-4-plan.md; BR-IDs: BR-BOOK-03.
  2  | import { appointmentSession, test, expect } from '../../fixtures/booking-patient.js';
  3  | import { addDays } from '../../helpers/dates.js';
  4  | import { PatientBooking, provider } from '../../pages/PatientBooking.js';
  5  | 
  6  | test.use({ trace: 'off', screenshot: 'off', video: 'off' });
  7  | 
  8  | test.describe('Patient booking and cancellation', () => {
  9  |   test('Refuse cancellation after the start', async ({ page, newSilverPatient }) => {
  10 |     // 1. Sign in and arrange a booked visit one hour before the current clinic time.
  11 |     await newSilverPatient(page);
  12 |     const { headers, providerId } = await appointmentSession(page, provider);
  13 | 
  14 |     const past = addDays(new Date(), -1 / 24);
  15 |     const clinic = { timeZone: 'America/Los_Angeles' };
  16 |     const start = past.toLocaleDateString('en-CA', clinic) + 'T' + past.toLocaleTimeString('en-GB', clinic);
  17 |     const reason = 'PP-4 cancellation cutoff';
  18 |     const arrange = await page.request.post('/api/appointments', {
  19 |       headers,
  20 |       data: { providerId, start, type: 'In person', reason },
  21 |     });
  22 |     if (arrange.status() !== 201) {
> 23 |       throw new Error(`Past visit arrangement returned HTTP ${arrange.status()}`);
     |             ^ Error: Past visit arrangement returned HTTP 409
  24 |     }
  25 |     const appointment = await arrange.json() as { id: string; status: string };
  26 |     try {
  27 |       if (appointment.status !== 'booked') throw new Error('Past visit must start booked');
  28 | 
  29 |       // 2. Inspect Past and attempt cancellation using the same patient's session.
  30 |       const booking = new PatientBooking(page);
  31 |       await booking.appointments();
  32 |       await page.getByRole('tab', { name: 'Past', exact: true }).click();
  33 |       const row = page.getByRole('tabpanel').getByRole('row')
  34 |         .filter({ hasText: provider })
  35 |         .filter({ has: page.getByText(reason, { exact: true }) });
  36 |       await expect(row).toBeVisible();
  37 |       const refusal = await page.request.patch(`/api/appointments/${appointment.id}`, {
  38 |         headers,
  39 |         data: { status: 'cancelled' },
  40 |       });
  41 |       expect.soft(refusal.status(), 'patient cancellation after the visit starts must be refused')
  42 |         .toBeGreaterThanOrEqual(400);
  43 |       expect.soft(refusal.status()).toBeLessThan(500);
  44 | 
  45 |       // 3. Read the appointment list and verify the arranged visit remains booked.
  46 |       const list = await page.request.get('/api/appointments', { headers });
  47 |       expect(list.ok()).toBe(true);
  48 |       const { items: appointments } = await list.json() as {
  49 |         items: { id: string; status: string }[];
  50 |       };
  51 |       expect(appointments.find(({ id }) => id === appointment.id)?.status).toBe('booked');
  52 |     } finally {
  53 |       await page.request.patch(`/api/appointments/${appointment.id}`, {
  54 |         headers,
  55 |         data: { status: 'cancelled' },
  56 |       });
  57 |     }
  58 |   });
  59 | });
  60 | 
```