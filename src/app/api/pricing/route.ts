import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabaseServer
    .from("clearrailpricing")
    .select("*")
    .order("itemName", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Drop empty id so Postgres auto-generates it on insert.
    // Keep id for upsert when it's a real value (edit flow).
    const hasId = body.id !== "" && body.id !== null && body.id !== undefined;
    const payload = hasId ? body : (() => { const { id, ...rest } = body; void id; return rest; })();

    const query = supabaseServer.from("clearrailpricing");
    const { data, error } = hasId
      ? await query.upsert([payload])
      : await query.insert([payload]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
