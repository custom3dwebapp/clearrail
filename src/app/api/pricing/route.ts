import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const tag = request.nextUrl.searchParams.get("tag");
  let query = supabaseServer
    .from("clearrailpricing")
    .select("*")
    .order("itemName", { ascending: true });

  if (tag) {
    query = query.eq("tag", tag);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const hasId = body.id !== "" && body.id !== null && body.id !== undefined;
    const payload = hasId
      ? body
      : (() => {
          const { id, ...rest } = body;
          void id;
          return rest;
        })();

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

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await supabaseServer
    .from("clearrailpricing")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
