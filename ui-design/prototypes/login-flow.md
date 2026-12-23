# Login & Dual-OTP Flow

1. User navigates to `/register` and submits Name, Email, Phone Number, and Password.
2. Backend hashes password, creates user, generates two 6-digit OTPs (`EMAIL` & `PHONE`), and returns JWT + verification targets.
3. User lands on `/verify-otp`, verifies Email OTP and Phone OTP independently, and proceeds to `/dashboard`.
4. Returning users sign in via `/login` (or the Demo Client Quick Sign-In button).
