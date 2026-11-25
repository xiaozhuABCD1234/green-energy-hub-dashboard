import type { ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
}

export function SectionTitle({
  title,
  subtitle,
  action,
  as: Tag = "h2",
}: SectionTitleProps) {
  return (
    <div className="section-title">
      <div>
        <Tag>{title}</Tag>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
