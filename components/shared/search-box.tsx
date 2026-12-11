import { Search } from "lucide-react";

export const SearchBox = function ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="focus-within:border-primary focus-within:ring-primary/15 flex h-10.5 w-full items-center gap-2 rounded-[11px] border bg-white px-3 shadow-xs transition-[border-color,box-shadow] focus-within:ring-3 sm:w-72">
      <Search className="text-subtle size-4" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
      />
    </label>
  );
};
