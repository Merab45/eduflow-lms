import { GraduationCap } from "lucide-react";
import { useId } from "react";
import { school } from "../config/school.js";

/** Lakeview Crest College wordmark shared by the public and workspace interfaces. */
export function Brand({ inverse = false, onClick }) {
  return (
    <a
      className={`brand ${inverse ? "brand-inverse" : ""}`}
      href="#home"
      onClick={onClick}
      aria-label={`${school.name} learning portal`}
    >
      <span className="brand-icon">
        <svg viewBox="0 0 48 54" aria-hidden="true">
          <path d="M24 2 44 9v16c0 12-8 21-20 27C12 46 4 37 4 25V9L24 2Z" />
          <path d="M24 7 39 12v13c0 9-6 16-15 21-9-5-15-12-15-21V12l15-5Z" className="brand-crest-inner" />
          <path d="M14 22c4-2 7-1 10 1 3-2 6-3 10-1v12c-4-2-7-1-10 1-3-2-6-3-10-1V22Z" className="brand-crest-book" />
          <path d="M24 23v13" className="brand-crest-spine" />
          <path d="m24 11 1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3L24 11Z" className="brand-crest-star" />
        </svg>
      </span>
      <span>
        {school.name}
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
export function TextField({ label, icon: Icon, type = "text", trailingAction, ...props }) {
  const generatedId = useId();
  const inputId = props.id || generatedId;

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <span className="field-control">
        {Icon && <Icon size={17} />}
        <input id={inputId} type={type} {...props} />
        {trailingAction}
      </span>
    </div>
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
