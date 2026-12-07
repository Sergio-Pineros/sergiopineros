let periodStart = 0;
let requests = 0;

export async function POST(request: Request) {
  const key = process.env.NORI_DEEPGRAM_API_KEY;
  if (!key) return new Response(null, { status: 503 });
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const limit = 44 + 16000 * 2 * 8;
  const length = Number(request.headers.get("content-length"));
  if (length < 46 || length > limit || request.headers.get("content-type") !== "audio/wav") return new Response(null, { status: 400 });
  const audio = await request.arrayBuffer();
  if (audio.byteLength !== length) return new Response(null, { status: 400 });
  const view = new DataView(audio);
  if (view.getUint32(0) !== 0x52494646 || view.getUint32(8) !== 0x57415645 || view.getUint32(12) !== 0x666d7420 || view.getUint32(16,true) !== 16 || view.getUint16(20,true) !== 1 || view.getUint16(22,true) !== 1 || view.getUint32(24,true) !== 16000 || view.getUint16(34,true) !== 16 || view.getUint32(36) !== 0x64617461 || view.getUint32(40,true) !== length-44) return new Response(null,{status:400});
  if (Date.now() - periodStart >= 60000) { periodStart = Date.now(); requests = 0; }
  if (requests >= 30) return new Response(null, {status:429});
  requests++;
  try {
    const response = await fetch("https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&keyterm=towel&keyterm=lavender&keyterm=sage&keyterm=termina%20de%20cocinar%20la%20cena", {
      method: "POST", headers: { Authorization: "Token " + key, "Content-Type": "audio/wav" }, body: audio, signal: AbortSignal.timeout(12000), cache: "no-store"
    });
    if (!response.ok) return new Response(null, {status:502});
    const data = await response.json();
    return Response.json({ text: data.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? "" }, {headers: {"Cache-Control":"no-store"}});
  } catch { return new Response(null,{status:503}); }
}
