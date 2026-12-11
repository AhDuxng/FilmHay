export const DEFAULT_FILTERS = Object.freeze({
  type: '',
  category: '',
  country: '',
  year: '',
});

// Values of VSMov's `type` filter that return results on /danh-sach and /tim-kiem.
const TYPE_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'series', label: 'Phim bộ' },
  { value: 'single', label: 'Phim lẻ' },
];

const FilterSidebar = ({ filters, onChange, genres = [], countries = [], years = [] }) => {
  const update = (key, value) => onChange((current) => ({ ...current, [key]: value }));
  const reset = () => onChange({ ...DEFAULT_FILTERS });

  return (
    <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-6">
      <div className="glass-panel rounded-xl p-6 flex flex-col gap-6">
        <div className="flex justify-between items-center border-b border-outline pb-4">
          <h2 className="font-headline-md text-body-lg font-semibold text-on-surface">Bộ lọc</h2>
          <button type="button" onClick={reset} className="font-label-sm text-label-sm text-secondary hover:text-primary transition-colors uppercase tracking-wider">Đặt lại</button>
        </div>
        
        <div className="flex flex-col gap-3">
          <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Loại phim</label>
          <select
            className="w-full bg-surface-container-high border-outline rounded-lg text-on-surface font-body-md text-body-md focus:ring-primary focus:border-primary p-2"
            value={filters.type}
            onChange={(event) => update('type', event.target.value)}
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        
        <div className="flex flex-col gap-3">
          <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Thể loại</label>
          <select
            className="w-full bg-surface-container-high border-outline rounded-lg text-on-surface font-body-md text-body-md focus:ring-primary focus:border-primary p-2"
            value={filters.category}
            onChange={(event) => update('category', event.target.value)}
          >
            <option value="">Tất cả</option>
            {genres.map((genre) => (
              <option key={genre.slug} value={genre.slug}>{genre.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3">
          <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Quốc gia</label>
          <select
            className="w-full bg-surface-container-high border-outline rounded-lg text-on-surface font-body-md text-body-md focus:ring-primary focus:border-primary p-2"
            value={filters.country}
            onChange={(event) => update('country', event.target.value)}
          >
            <option value="">Tất cả</option>
            {countries.map((country) => (
              <option key={country.slug} value={country.slug}>{country.name}</option>
            ))}
          </select>
        </div>
        
        <div className="flex flex-col gap-3">
          <label className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Năm phát hành</label>
          <select
            className="w-full bg-surface-container-high border-outline rounded-lg text-on-surface font-body-md text-body-md focus:ring-primary focus:border-primary p-2"
            value={filters.year}
            onChange={(event) => update('year', event.target.value)}
          >
            <option value="">Tất cả</option>
            {years.slice(0, 80).map((yearItem) => (
              <option key={yearItem.year} value={yearItem.year}>{yearItem.year}</option>
            ))}
          </select>
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
