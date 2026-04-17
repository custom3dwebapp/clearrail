import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

const FINISH_TABLE = "connector-type-finish";
const OPTION_TABLE = "connector-type-option";
const PRICING_TABLE = "connector-type-pricing";
const FINISH_COL = "connector-type-finish";
const OPTION_COL = "connector-type-option";

// GET — returns { finishes, options, prices }
export async function GET() {
  const [finishesRes, optionsRes, pricesRes] = await Promise.all([
    supabaseServer.from(FINISH_TABLE).select("id, display_name").order("created_at"),
    supabaseServer.from(OPTION_TABLE).select("id, display_name").order("created_at"),
    supabaseServer.from(PRICING_TABLE).select("*"),
  ]);

  if (finishesRes.error) {
    return NextResponse.json({ error: finishesRes.error.message }, { status: 500 });
  }
  if (optionsRes.error) {
    return NextResponse.json({ error: optionsRes.error.message }, { status: 500 });
  }
  if (pricesRes.error) {
    return NextResponse.json({ error: pricesRes.error.message }, { status: 500 });
  }

  const prices = (pricesRes.data ?? []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    finishId: row[FINISH_COL] as string,
    optionId: row[OPTION_COL] as string,
    price: row.price as number,
  }));

  return NextResponse.json({
    finishes: finishesRes.data ?? [],
    options: optionsRes.data ?? [],
    prices,
  });
}

// POST — upsert a price cell. Body: { finishId, optionId, price, id? }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { finishId, optionId, price, id } = body;

    if (!finishId || !optionId) {
      return NextResponse.json(
        { error: "finishId and optionId are required" },
        { status: 400 }
      );
    }

    const row: Record<string, unknown> = {
      [FINISH_COL]: finishId,
      [OPTION_COL]: optionId,
      price: Number(price) || 0,
    };
    if (id) row.id = id;

    const { data, error } = id
      ? await supabaseServer.from(PRICING_TABLE).upsert([row])
      : await supabaseServer.from(PRICING_TABLE).insert([row]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

// DELETE — delete a price row by id. ?id=...
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await supabaseServer.from(PRICING_TABLE).delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
