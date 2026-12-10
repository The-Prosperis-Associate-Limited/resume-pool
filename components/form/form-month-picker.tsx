"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Controller, get, type Control, type FieldErrors, type FieldValues, type Path } from "react-hook-form";
import { cn } from "@/lib/utils";
import { FIELD_CLASS, FieldShell } from "./field-shell";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EARLIEST_YEAR = 1960;

interface Props<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  errors?: FieldErrors<TFieldValues>;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  containerClassName?: string;
}

interface PickerProps {
  id: string;
  name: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
  selectRef: React.Ref<HTMLSelectElement>;
}

function MonthYearSelects({ id, name, value, invalid, onChange, onBlur, selectRef }: PickerProps) {
  const [draft, setDraft] = useState({ month: "", year: "" });
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  const month = match ? match[2] : draft.month;
  const year = match ? match[1] : draft.year;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const years = Array.from({ length: currentYear - EARLIEST_YEAR + 1 }, (_, index) => String(currentYear - index));

  const update = (nextMonth: string, nextYear: string) => {
    const tooLate = nextYear === String(currentYear) && Number(nextMonth) > currentMonth;
    const safeMonth = tooLate ? "" : nextMonth;
    setDraft({ month: safeMonth, year: nextYear });
    onChange(safeMonth && nextYear ? `${nextYear}-${safeMonth}` : "");
  };

  const selectClass = (empty: boolean) => cn(FIELD_CLASS, "h-11 appearance-none pr-9", empty && "text-subtle");

  return (
    <div className="grid grid-cols-[1fr_1fr] gap-2">
      <div className="relative">
        <select
          id={id}
          name={`${name}-month`}
          ref={selectRef}
          aria-label="Month"
          aria-invalid={invalid}
          value={month}
          onChange={(event) => update(event.target.value, year)}
          onBlur={onBlur}
          className={selectClass(!month)}
        >
          <option value="" disabled>
            Month
          </option>
          {MONTHS.map((label, index) => {
            const monthValue = String(index + 1).padStart(2, "0");
            return (
              <option
                key={monthValue}
                value={monthValue}
                disabled={year === String(currentYear) && index + 1 > currentMonth}
                className="text-foreground"
              >
                {label}
              </option>
            );
          })}
        </select>
        <ChevronDown className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
      </div>
      <div className="relative">
        <select
          name={`${name}-year`}
          aria-label="Year"
          aria-invalid={invalid}
          value={year}
          onChange={(event) => update(month, event.target.value)}
          onBlur={onBlur}
          className={selectClass(!year)}
        >
          <option value="" disabled>
            Year
          </option>
          {years.map((option) => (
            <option key={option} value={option} className="text-foreground">
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
      </div>
    </div>
  );
}

export function FormMonthPicker<TFieldValues extends FieldValues>({
  control,
  name,
  errors,
  label,
  hint,
  containerClassName,
}: Props<TFieldValues>) {
  const id = useId();
  const error = (get(errors, name) as { message?: string } | undefined)?.message;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <FieldShell id={id} label={label} hint={hint} error={error} className={containerClassName}>
          <MonthYearSelects
            id={id}
            name={field.name}
            value={field.value ?? ""}
            invalid={!!error}
            onChange={field.onChange}
            onBlur={field.onBlur}
            selectRef={field.ref}
          />
        </FieldShell>
      )}
    />
  );
}
