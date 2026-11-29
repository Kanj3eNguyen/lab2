/** Fetch a JSON model from the app's API. Reject on HTTP and network errors. */
async function fetchModel(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail = error?.message ? `: ${error.message}` : "";
    throw new Error(`Unable to load data (HTTP ${response.status})${detail}`);
  }
  return response.json();
}

export default fetchModel;
