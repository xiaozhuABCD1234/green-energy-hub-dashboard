import type { CSSProperties, PropsWithChildren, ReactNode } from "react";

interface EdgePanelProps extends PropsWithChildren {
  title: string;
  className?: string;
  action?: ReactNode;
  style?: CSSProperties;
}

export function EdgePanel({
  title,
  className = "",
  action,
  style,
  children,
}: EdgePanelProps) {
  return (
    <section className={`edge-panel ${className}`.trim()} style={style}>
      <header className="edge-panel__header">
        <div>
          <h2>{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
