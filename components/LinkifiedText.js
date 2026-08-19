const URL_PATTERN = /(https?:\/\/[^\s]+)/g;

export default function LinkifiedText({ text, className }) {
  if (!text) return null;
  const segments = text.split(URL_PATTERN);

  return (
    <p className={`whitespace-pre-wrap ${className || ""}`}>
      {segments.map((segment, i) =>
        /^https?:\/\//.test(segment) ? (
          <a
            key={i}
            href={segment}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-accent hover:underline"
          >
            {segment}
          </a>
        ) : (
          <span key={i}>{segment}</span>
        )
      )}
    </p>
  );
}
