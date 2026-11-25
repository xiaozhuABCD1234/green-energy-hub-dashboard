import type { Site, SiteId } from "../../types";

interface SiteSwitcherProps {
  sites: Site[];
  value: SiteId;
  onChange: (siteId: SiteId) => void;
}
export function SiteSwitcher({ sites, value, onChange }: SiteSwitcherProps) {
  return (
    <label className="site-switcher">
      园区
      <select
        aria-label="切换园区"
        value={value}
        onChange={(event) => onChange(event.target.value as SiteId)}
      >
        {sites.map((site) => (
          <option value={site.id} key={site.id}>
            {site.name}
          </option>
        ))}
      </select>
    </label>
  );
}
