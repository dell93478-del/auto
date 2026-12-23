# Booking Flow

1. From `/cars/:id`, user picks a paint finish and clicks `Book Test Drive` (passing `?car=...&color=...` to `/booking`).
2. User chooses `TEST_DRIVE` or `PURCHASE_RESERVATION`, selects showroom location, date/time, and notes.
3. `POST /api/bookings` persists the appointment and renders the confirmation view linking to `/dashboard`.
