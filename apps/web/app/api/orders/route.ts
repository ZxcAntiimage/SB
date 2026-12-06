// Same-origin endpoint for browsers. The Go service is reachable only inside Compose.
export async function POST(request: Request) {
  const key = request.headers.get("Idempotency-Key")
  if (!key || key.length > 160) return Response.json({error:"invalid idempotency key"}, {status:400})
  try {
    const response = await fetch(new URL("/api/orders",process.env.BACKEND_URL || "http://127.0.0.1:8080"), {
      method:"POST",
      headers:{"Content-Type":"application/json","Idempotency-Key":key},
      body:request.body, duplex:"half", redirect:"error",
      signal:AbortSignal.timeout(15000),cache:"no-store"
    } as RequestInit & {duplex:"half"})
    return new Response(response.body,{status:response.status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})
  } catch {
    return Response.json({error:"order service unavailable"}, {status:502})
  }
}
