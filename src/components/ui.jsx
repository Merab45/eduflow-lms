import { GraduationCap } from "lucide-react";

/** EduFlow wordmark shared by the public and workspace interfaces. */
export function Brand({ inverse = false, onClick }) {
  return (
    <a
      className={`brand ${inverse ? "brand-inverse" : ""}`}
      href="#home"
      onClick={onClick}
      aria-label="EduFlow LMS"
    >
      <span className="brand-icon">
        <GraduationCap size={19} />
      </span>
      <span>
        EduFlow <i>LMS</i>
      </span>
    </a>
  );
}

/** Standard action button; visual variants are defined in the design system. */
export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button className={`button button-${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}

/** Surface container used for dashboard panels and placeholder content. */
export function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

/** Labeled form field with an optional decorative icon. */
export function TextField({ label, icon: Icon, type = "text", ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="field-control">
        {Icon && <Icon size={17} />}
        <input type={type} {...props} />
      </span>
    </label>
  );
}

/** Small reusable table with a readable empty state before live data exists. */
export function DataTable({
  columns,
  rows,
  empty = "No records to show yet.",
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="table-empty" colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
