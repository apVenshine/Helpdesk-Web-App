export default function Message({
  type = "error",
  message,
  errors = [],
  onDismiss,
}) {
  if (!message && (!errors || errors.length === 0)) {
    return null;
  }

  const isSuccess = type === "success";
  const className = isSuccess
    ? "alert alert-success"
    : "alert alert-error";

  return (
    <div
      className={className}
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
    >
      <div className="alert-row">
        <div>
          {message ? <p className="alert-title">{message}</p> : null}
          {Array.isArray(errors) && errors.length > 0 ? (
            <ul className="alert-list">
              {errors.map((err, idx) => (
                <li key={`${idx}-${err}`}>{err}</li>
              ))}
            </ul>
          ) : null}
        </div>
        {typeof onDismiss === "function" ? (
          <button
            type="button"
            className="alert-close"
            onClick={onDismiss}
            aria-label="Dismiss message"
          >
            &times;
          </button>
        ) : null}
      </div>
    </div>
  );
}
