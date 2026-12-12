# Student account login and provisioning

The web client never queries the private student directory by admission number and never receives the Supabase service-role key. Admission lookup, roster eligibility checks, and trusted account invitations run in Supabase Edge Functions.

## Required deployment steps

1. Apply `202612110002_secure_admin_password_resets.sql` first to create the `password_reset_audit` table and admin directory functions, then apply `202612110004_secure_student_portal_auth.sql` and `202612110005_student_account_provisioning.sql`. The live schema check found `students` and `profiles` but no `auth_user_id` column or `password_reset_audit` table.
2. Configure Supabase Edge Function secrets:
   - `ALLOWED_APP_ORIGINS`: comma-separated exact browser origins (no trailing slash), including the deployed project site origin `https://merab45.github.io` and the local Vite origin in use (for example `http://localhost:5173`). Add other ports only when needed.
   - `PUBLIC_APP_URL`: `https://merab45.github.io/eduflow-lms/`
   - `LOCAL_APP_URL`: the local Vite URL, for example `http://localhost:5173/`.
3. Add the two return URLs to Supabase **Authentication → URL Configuration → Redirect URLs**: `https://merab45.github.io/eduflow-lms/**` and the selected local URL with `/**`.
4. Deploy these functions: `student-login`, `student-registration-check`, and `admin-provision-student`. Keep JWT verification disabled only for the two public functions; the admin provisioning function must retain JWT verification. The functions also validate origin and the administrator's confirmed Auth identity plus active database role.
5. Ensure Supabase Auth email delivery is configured. Self-registration requires email confirmation; account invitations send the student a link to set a password.
6. Replace demonstration roster rows with institution-verified records before expecting anyone to sign in. Demo records use `.invalid` addresses and are explicitly blocked from registration and account provisioning.

## Student access behavior

- Existing linked students use **Student Portal** (`?page=student-login`) with their admission number or the registered email and existing password.
- New portal registration requires an exact active, non-demo admission-number, full-name and email match. Unique roster and profile constraints plus the Auth trigger prevent duplicate links.
- An active real roster row without a portal identity can receive an invitation only from an authenticated, confirmed active administrator in the Students tab. The trigger links the created Auth user to `students.auth_user_id`.
- The login function returns no tokens unless the password is valid and the roster row plus trusted profile both show an active student account. Admission numbers are never converted to an email in frontend code.
- Reset links require the registered email address. Password reset does not reveal whether an account exists.

## Verification boundary

The inspected production roster contains 200 generated `DEMO/` records; every one has `is_demo = true`, including 160 marked Active. It has zero non-demo student records and zero Auth users matching non-demo student emails. Those records are synthetic, not approved test accounts, and are blocked from account creation. Import institution-verified student records before doing end-to-end account tests. The repository build can verify client compilation only. Successful sign-in, email delivery, RLS, and account linking must be verified after applying migrations and deploying functions against the connected Supabase project with authorized student test accounts. Never paste student passwords or the service-role key into the project, GitHub variables, or chat.
