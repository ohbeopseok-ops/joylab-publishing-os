// Static builds and local preview use the reviewed archive fallback.
// Production Worker intercepts this same address with the official public feed.
export function GET() {
  return new Response(JSON.stringify({source:'unavailable',videos:[]}),{
    headers:{'Content-Type':'application/json; charset=utf-8'}
  });
}
