import { auth, db } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Name দিতে হবে"),
  email: z.string().email("সঠিক email দাও"),
  phone: z.string().regex(/^(?:\+?88)?01[3-9]\d{8}$/, "সঠিক ফোন নম্বর দাও"),
  password: z.string().min(8, "Password কমপক্ষে ৮ অক্ষর"),
});

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || (session.user as any).role !== "admin")
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });

  const { name, email, phone, password } = parsed.data;
  if (await db.collection("user").findOne({ email }))
    return NextResponse.json({ message: "Email already exists" }, { status: 409 });

  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser(
    { name, email, phone, role: "operator", isActive: true, emailVerified: true } as any,
    { method: "admin" }
  );

  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(password),
  } as any);

  return NextResponse.json({ success: true, id: user.id }, { status: 201 });
}