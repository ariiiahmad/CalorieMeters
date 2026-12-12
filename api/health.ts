export function GET() {
  return new Response(JSON.stringify({ ok: true, aiEnabled: Boolean(process.env.GEMINI_API_KEY) }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
