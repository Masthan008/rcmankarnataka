import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

  let resourceType: unknown;
  try {
    ({ resourceType } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (resourceType !== "image" && resourceType !== "video") {
    return NextResponse.json({ error: "Unsupported media type." }, { status: 400 });
  }

  const required = [
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.CLOUDINARY_API_KEY,
    process.env.CLOUDINARY_API_SECRET,
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    process.env.ADMIN_EMAIL,
  ];
  if (required.some((value) => !value)) {
    return NextResponse.json({ error: "Server integrations are not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user?.email || user.email.toLowerCase() !== process.env.ADMIN_EMAIL!.toLowerCase()) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (adminError || !adminRow) {
    return NextResponse.json({ error: "This account is not enabled for admin uploads." }, { status: 403 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "rcman/products";
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = createHash("sha1").update(stringToSign).digest("hex");

  return NextResponse.json(
    {
      timestamp,
      folder,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
