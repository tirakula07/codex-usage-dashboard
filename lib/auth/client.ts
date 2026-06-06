export async function getCsrfToken() {
  const response = await fetch("/api/auth/csrf", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Could not create CSRF token.");
  }
  const body = (await response.json()) as { token: string };
  return body.token;
}

export async function postJsonWithCsrf(path: string, body?: unknown) {
  const token = await getCsrfToken();
  return fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Codex-CSRF": token,
    },
    body: JSON.stringify(body ?? {}),
  });
}
