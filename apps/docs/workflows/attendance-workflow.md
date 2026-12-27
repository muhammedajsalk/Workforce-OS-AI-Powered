# Attendance Workflow

## Check-in

1. Employee signs in.
2. Employee selects Check in.
3. API derives employee identity from the session.
4. API determines business date using organization timezone.
5. API checks for an existing attendance record.
6. API creates the record using server UTC time.
7. API calculates status according to configured work rules.
8. API returns the result and records the relevant event.

## Check-out

1. Employee selects Check out.
2. API finds the employee's open attendance record for the business date.
3. API validates that check-in exists and check-out does not.
4. API records server UTC time.
5. API calculates worked minutes.
6. API returns the updated record.

## Corrections

Employees submit a correction request with a reason. An authorized reviewer decides it. When approved, the backend preserves prior values, updates attendance, and writes an audit record.

## MVP constraints

One attendance record per employee per business day. Multiple shifts, overnight shifts, GPS, biometrics, and rotating QR codes are later enhancements.
