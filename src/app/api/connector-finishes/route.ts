import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

const TABLE = "connector-type-finish";
const PRICING_TABLE = "connector-type-pricing";
const FINISH_COL = "connector-type-finish";

// POST — create new finish. Body: { display_name  }
export async function POST(request: NextRequest) {
  try {
    const { display_name } = await request.json();
    if (!display_name || typeof display_name !== "string") {
      return NextResponse.json({ error: "display_name required" }, { status: 400 });
    }

    const { data, error } = await supabaseServer
      .from(TABLE)
      .insert([{ display_name }])
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

// DELETE — remove finish and cascade prices. ?id=...
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  // Cascade: delete related prices first
  const pricesDel = await supabaseServer
    .from(PRICING_TABLE)
    .delete()
    .eq(FINISH_COL, id);

  if (pricesDel.error) {
    return NextResponse.json({ error: pricesDel.error.message }, { status: 500 });
  }

  const { error } = await supabaseServer.from(TABLE).delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
