const EVENT_NAME = "mf:bus";

function publish(type, payload, source) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(EVENT_NAME, {
      detail: { type, payload, source }
    })
  );
}

function subscribe(type, handler) {
  if (typeof window === "undefined") return () => {};

  const listener = (evt) => {
    const detail = evt && evt.detail ? evt.detail : {};
    if (detail.type !== type) return;
    handler(detail.payload, detail.source);
  };

  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}

module.exports = {
  publish,
  subscribe
};
