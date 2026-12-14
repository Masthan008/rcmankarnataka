import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { INDEXNOW_KEY, SITE_URL, getAbsoluteUrl } from "@/lib/seo";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let originHost = "";
  if (origin) {
    try {
      originHost = new URL(origin).host;
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }
  if (!origin || !host || originHost !== host) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { urls?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const rawPaths = Array.isArray(body.urls) ? body.urls : [];
  const urlList = Array.from(
    new Set(
      rawPaths
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((pathOrUrl) => {
          if (pathOrUrl.startsWith(SITE_URL)) return pathOrUrl;
          if (pathOrUrl.startsWith("/")) return getAbsoluteUrl(pathOrUrl);
          return null;
        })
        .filter((item): item is string => item !== null)
    )
  ).slice(0, 50);

  if (urlList.length === 0) {
    return NextResponse.json({ error: "No valid URLs provided." }, { status: 400 });
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    !process.env.ADMIN_EMAIL
  ) {
    return NextResponse.json({ error: "Server integrations are not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (
    authError ||
    !user?.email ||
    user.email.toLowerCase() !== process.env.ADMIN_EMAIL.toLowerCase()
  ) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (adminError || !adminRow) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const hostname = new URL(SITE_URL).host;
  try {
    const response = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: hostname,
        key: INDEXNOW_KEY,
        keyLocation: getAbsoluteUrl(`/${INDEXNOW_KEY}.txt`),
        urlList,
      }),
    });

    return NextResponse.json(
      { ok: response.ok, status: response.status, submitted: urlList.length },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach IndexNow endpoint." },
      { status: 502 }
    );
  }
}
