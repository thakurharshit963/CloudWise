import { estimate } from "../../../lib/cloudwise";
export async function POST(req) {
  try { const body = await req.json(); return Response.json(estimate(body)); }
  catch { return Response.json({error:"Invalid request"}, {status:400}); }
}
