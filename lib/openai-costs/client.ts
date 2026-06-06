export function getOpenAIAdminKeyConfigured() {
  return Boolean(process.env.OPENAI_ADMIN_KEY);
}

// TODO: fetch organization costs when Phase 5 is explicitly implemented.
// TODO: paginate buckets and group by project_id, line_item, and api_key_id.
// TODO: store api_cost_buckets without exposing admin keys to the browser.
