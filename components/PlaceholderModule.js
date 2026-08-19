export default function PlaceholderModule({ title, description }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted">
        此模組尚未建置，後續步驟會加入完整功能。
      </div>
    </div>
  );
}
