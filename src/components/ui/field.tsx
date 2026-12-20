"use client";
import { createContext, useContext, useId } from "react";
import { PasswordInput } from "./password-input";
export const Errors = createContext<Record<string, string>>({});
export function Field({
  name,
  label,
  type = "text",
  options,
  value,
  required = false,
  wide = false,
  hint,
  placeholder,
  min,
  maxLength,
  autoComplete,
  onChange,
}: {
  name: string;
  label: string;
  type?: string;
  options?: readonly string[] | Record<string, string>;
  value?: string | number | boolean | string[] | null;
  required?: boolean;
  wide?: boolean;
  hint?: React.ReactNode;
  placeholder?: string;
  min?: string;
  maxLength?: number;
  autoComplete?: string;
  onChange?: (value: string) => void;
}) {
  const err = useContext(Errors)[name];
  const id = useId();
  const Wrapper = type === "password" ? "div" : "label";
  const Caption = type === "password" ? "label" : "span";
  const attrs = {
    name,
    required,
    placeholder,
    min,
    maxLength,
    autoComplete,
    "aria-invalid": !!err,
    "aria-label": label,
    defaultValue: Array.isArray(value) ? value.join("\n") : String(value ?? ""),
    onChange: onChange
      ? (
          e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
          >,
        ) => onChange(e.target.value)
      : undefined,
  };
  return (
    <Wrapper
      className={
        "min-w-0 text-sm font-medium flex gap-1.5 " +
        (type === "checkbox" ? "items-center flex-wrap gap-2.5" : "flex-col ") +
        (wide ? " sm:col-span-2" : "")
      }
    >
      <Caption
        htmlFor={type === "password" ? id : undefined}
        className="flex items-center gap-1 text-[13px] font-semibold text-(--foreground)"
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-danger">
            *
          </span>
        )}
      </Caption>
      {type === "password" ? (
        <PasswordInput id={id} {...attrs} />
      ) : options ? (
        <select {...attrs}>
          {(Array.isArray(options)
            ? options.map((v) => [v, v])
            : Object.entries(options)
          ).map(([k, v]) => (
            <option key={k} value={k}>
              {v || "Select…"}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea rows={4} {...attrs} />
      ) : type === "checkbox" ? (
        <input
          type="checkbox"
          name={name}
          required={required}
          aria-invalid={!!err}
          defaultChecked={!!value}
          onChange={
            onChange ? (e) => onChange(e.target.checked ? "on" : "") : undefined
          }
        />
      ) : (
        <input type={type} {...attrs} />
      )}
      {hint && <small className="text-xs text-muted">{hint}</small>}
      {err && (
        <span role="alert" className="text-xs font-medium text-danger">
          {err}
        </span>
      )}
    </Wrapper>
  );
}
