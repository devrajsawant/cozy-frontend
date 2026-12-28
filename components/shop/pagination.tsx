import Icon from "../icon";

type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (value) =>
      value === 1 || value === totalPages || Math.abs(value - page) <= 1,
  );

  return (
    <nav
      aria-label="Product pages"
      className="mt-12 flex flex-wrap items-center justify-center gap-2 border-t border-[#C9B8A7] pt-8"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="flex h-10 w-10 items-center justify-center border border-[#C9B8A7] hover:bg-[#E9E0D5] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Icon name="chevron" className="h-4 w-4 rotate-180" />
      </button>
      {pages.map((value, index) => (
        <span key={value} className="flex items-center gap-2">
          {index > 0 && value - pages[index - 1] > 1 && (
            <span className="px-1 text-sm" aria-hidden="true">
              …
            </span>
          )}
          <button
            type="button"
            aria-label={`Page ${value}`}
            aria-current={value === page ? "page" : undefined}
            onClick={() => onChange(value)}
            className={`h-10 w-10 border text-sm ${value === page ? "border-[#514238] bg-[#514238] text-[#F8F5EF]" : "border-[#C9B8A7] hover:bg-[#E9E0D5]"}`}
          >
            {value}
          </button>
        </span>
      ))}
      <button
        type="button"
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className="flex h-10 w-10 items-center justify-center border border-[#C9B8A7] hover:bg-[#E9E0D5] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Icon name="chevron" className="h-4 w-4" />
      </button>
    </nav>
  );
}
