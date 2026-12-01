import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  IdCard,
  LockKeyhole,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Brand } from "../components/ui.jsx";
import "./create-account.css";

const initialValues = {
  accountType: "student",
  fullName: "",
  identity: "",
  email: "",
  phone: "",
  invitationCode: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
};

function validateRegistration(values) {
  const errors = {};
  const normalizedPhone = values.phone.replace(/[\s()-]/g, "");

  if (!values.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  if (!values.identity.trim()) {
    errors.identity =
      values.accountType === "student"
        ? "Enter your admission number or student ID."
        : "Enter your staff ID.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your institution email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter an email address in a valid format.";
  }

  if (!normalizedPhone) {
    errors.phone = "Enter your phone number.";
  } else if (!/^(?:\+?254|0)?[17]\d{8}$/.test(normalizedPhone)) {
    errors.phone = "Enter a valid Kenyan mobile number.";
  }

  if (values.accountType === "lecturer" && !values.invitationCode.trim()) {
    errors.invitationCode = "Lecturer registration needs an invitation code.";
  }

  if (!values.password) {
    errors.password = "Create a password.";
  } else if (
    values.password.length < 8 ||
    !/[a-z]/.test(values.password) ||
    !/[A-Z]/.test(values.password) ||
    !/\d/.test(values.password)
  ) {
    errors.password =
      "Use at least 8 characters with an uppercase letter, lowercase letter and number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "The passwords do not match.";
  }

  if (!values.termsAccepted) {
    errors.termsAccepted = "Accept the terms and conditions to continue.";
  }

  return errors;
}

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "" };

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
    password.length >= 12,
  ].filter(Boolean).length;

  if (score >= 4) return { score, label: "Strong" };
  if (score >= 3) return { score, label: "Good" };
  return { score, label: "Needs work" };
}

function RegistrationField({
  id,
  label,
  icon: Icon,
  error,
  children,
  ...props
}) {
  return (
    <div className={`register-field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <span className="register-input-wrap">
        {Icon && <Icon className="register-field-icon" size={17} aria-hidden="true" />}
        {children ?? <input id={id} {...props} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />}
      </span>
      {error && (
        <span className="register-field-error" id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function RegistrationArtwork() {
  return (
    <aside className="register-art-panel" aria-label="EduFlow learning tools">
      <div className="register-art-glow register-art-glow-one" />
      <div className="register-art-glow register-art-glow-two" />
      <div className="register-art-copy">
        <span className="register-art-kicker">
          <Sparkles size={14} /> YOUR DIGITAL CAMPUS
        </span>
        <h2>Learning that moves with you.</h2>
        <p>
          Keep your courses, coursework and progress connected in one place.
        </p>
      </div>

      <div className="register-learning-card" aria-hidden="true">
        <div className="register-learning-top">
          <span className="register-learning-icon">
            <BookOpenCheck size={19} />
          </span>
          <span className="register-learning-label">THIS SEMESTER</span>
          <span className="register-learning-menu">•••</span>
        </div>
        <div className="register-learning-title">
          <span>YOUR LEARNING OVERVIEW</span>
          <b>Build your next chapter</b>
        </div>
        <div className="register-learning-progress">
          <div className="register-progress-ring">
            <span>68<small>%</small></span>
          </div>
          <div>
            <b>Keep up the momentum</b>
            <small>Your learning journey starts here</small>
          </div>
        </div>
        <div className="register-learning-bottom">
          <span><i /> Course materials</span>
          <span><i /> Assignments</span>
          <span><i /> Academic progress</span>
        </div>
      </div>

      <div className="register-art-note">
        <ShieldCheck size={16} /> Designed for colleges and TVET institutions
      </div>
      <span className="register-pattern register-pattern-one" />
      <span className="register-pattern register-pattern-two" />
    </aside>
  );
}

export default function CreateAccountPage({ onLogin, onHome, onRegister }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const submissionLock = useRef(false);

  const passwordStrength = getPasswordStrength(values.password);

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;

    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setNotice("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submissionLock.current) return;

    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setNotice("");
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);

    try {
      const result = await onRegister(values);

      if (result?.error) {
        setNotice(result.error);
      } else if (result?.needsEmailConfirmation) {
        setNotice(
          "If registration can be completed for that address, check your institution email for a confirmation link before signing in.",
        );
      }
    } catch {
      setNotice(
        "We could not reach the authentication service. Check your connection and try again.",
      );
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-page-glow" aria-hidden="true" />
      <header className="register-header">
        <Brand
          onClick={(event) => {
            event.preventDefault();
            onHome();
          }}
        />
        <p>
          Already have an account?{" "}
          <button type="button" onClick={onLogin}>
            Sign in
          </button>
        </p>
      </header>

      <div className="register-layout">
        <section className="register-card" aria-labelledby="register-title">
          <div className="register-form-heading">
            <span className="register-heading-icon">
              <GraduationCap size={19} />
            </span>
            <span className="register-step-label">JOIN YOUR DIGITAL CAMPUS</span>
            <h1 id="register-title">Create Your EduFlow Account</h1>
            <p>
              Join your institution&apos;s digital learning platform and access
              your courses, assignments and academic resources.
            </p>
          </div>

          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className="register-field register-role-field">
              <label htmlFor="accountType">I am joining as</label>
              <span className="register-input-wrap">
                <UsersRound className="register-field-icon" size={17} aria-hidden="true" />
                <select
                  id="accountType"
                  name="accountType"
                  value={values.accountType}
                  onChange={updateField}
                >
                  <option value="student">Student</option>
                  <option value="lecturer">Lecturer</option>
                </select>
              </span>
            </div>

            <div className="register-form-grid">
              <RegistrationField
                id="fullName"
                name="fullName"
                label="Full name"
                icon={UserRound}
                required
                value={values.fullName}
                onChange={updateField}
                error={errors.fullName}
                placeholder="Enter your full name"
                autoComplete="name"
              />
              <RegistrationField
                id="identity"
                name="identity"
                label={values.accountType === "student" ? "Admission number or student ID" : "Staff ID"}
                icon={IdCard}
                required
                value={values.identity}
                onChange={updateField}
                error={errors.identity}
                placeholder={values.accountType === "student" ? "e.g. EDU/2026/001" : "Enter your staff ID"}
                autoComplete="off"
              />
              <RegistrationField
                id="email"
                name="email"
                label="Institution email address"
                icon={Mail}
                type="email"
                required
                value={values.email}
                onChange={updateField}
                error={errors.email}
                placeholder="you@college.ac.ke"
                autoComplete="email"
              />
              <RegistrationField
                id="phone"
                name="phone"
                label="Phone number"
                icon={Phone}
                type="tel"
                required
                value={values.phone}
                onChange={updateField}
                error={errors.phone}
                placeholder="0712 345 678"
                autoComplete="tel"
              />
              {values.accountType === "lecturer" && (
                <div className="register-role-note">
                  <ShieldCheck size={16} />
                  <span>
                    Lecturer access requires an invitation code and institution
                    approval. Administrator accounts cannot be created here.
                  </span>
                </div>
              )}
              {values.accountType === "lecturer" && (
                <RegistrationField
                  id="invitationCode"
                  name="invitationCode"
                  label="Institution invitation code"
                  icon={ShieldCheck}
                  required
                  value={values.invitationCode}
                  onChange={updateField}
                  error={errors.invitationCode}
                  placeholder="Enter your invitation code"
                  autoComplete="off"
                />
              )}
              <RegistrationField
                id="password"
                name="password"
                label="Password"
                icon={LockKeyhole}
                type={showPassword ? "text" : "password"}
                required
                value={values.password}
                onChange={updateField}
                error={errors.password}
                placeholder="At least 8 characters"
                autoComplete="new-password"
              >
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={updateField}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : "password-strength"}
                />
                <button
                  className="register-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </RegistrationField>
              <RegistrationField
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm password"
                icon={LockKeyhole}
                type={showConfirmPassword ? "text" : "password"}
                required
                value={values.confirmPassword}
                onChange={updateField}
                error={errors.confirmPassword}
                placeholder="Enter your password again"
                autoComplete="new-password"
              >
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={values.confirmPassword}
                  onChange={updateField}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                />
                <button
                  className="register-password-toggle"
                  type="button"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </RegistrationField>
            </div>

            <div className="register-password-strength" id="password-strength" aria-live="polite">
              <div className="register-strength-bars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={step <= passwordStrength.score ? `strength-${passwordStrength.score}` : ""}
                  />
                ))}
              </div>
              <span>
                {passwordStrength.label
                  ? `Password strength: ${passwordStrength.label}`
                  : "Use 8+ characters, uppercase, lowercase and a number"}
              </span>
            </div>

            <div className="register-terms-field">
              <label className="register-terms">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  required
                  checked={values.termsAccepted}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.termsAccepted)}
                  aria-describedby={errors.termsAccepted ? "terms-error" : undefined}
                />
                <span>
                  I accept the <b>terms and conditions</b> for using EduFlow LMS.
                </span>
              </label>
              {errors.termsAccepted && (
                <span className="register-field-error" id="terms-error" role="alert">
                  {errors.termsAccepted}
                </span>
              )}
            </div>

            <button
              className="register-submit"
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="register-submit-spinner" size={17} />
                  Checking details…
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={17} />
                </>
              )}
            </button>

            {notice && (
              <div className="register-notice" role="status">
                <ShieldCheck size={18} />
                <p>{notice}</p>
              </div>
            )}
          </form>

          <p className="register-mobile-switch">
            Already have an account?{" "}
            <button type="button" onClick={onLogin}>
              Sign in
            </button>
          </p>

          <div className="register-security-note">
            <ShieldCheck size={15} />
            <span>Passwords are handled by Supabase Auth. Lecturer access requires institution approval.</span>
          </div>
        </section>

        <RegistrationArtwork />
      </div>

      <footer className="register-footer">
        <button type="button" onClick={onLogin}>
          <ArrowLeft size={14} /> Back to sign in
        </button>
        <span>Made for learning in Kenya</span>
      </footer>
    </main>
  );
}
