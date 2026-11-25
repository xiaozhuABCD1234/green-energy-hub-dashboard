interface StateNoticeProps {
  type: "empty" | "error";
  title?: string;
  description?: string;
  action?: () => void;
}
export function StateNotice({
  type,
  title,
  description,
  action,
}: StateNoticeProps) {
  const fallbackTitle = type === "empty" ? "暂无数据" : "数据加载失败";
  return (
    <section
      className={`state-notice state-notice--${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <h3>{title ?? fallbackTitle}</h3>
      {description && <p>{description}</p>}
      {action && (
        <button type="button" onClick={action}>
          重试
        </button>
      )}
    </section>
  );
}
