import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex w-full flex-col gap-1.5">
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-neutral-800">
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={`min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-base text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/20 ${error ? "border-red-500" : ""} ${className}`}
          {...props}
        />
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
      </div>
    );
  },
);

Input.displayName = "Input";