import { auth, db } from "../src/lib/auth";

async function createUser(
  name: string,
  email: string,
  password: string,
  role: string,
  phone: string
) {
  const exists = await db.collection("user").findOne({ email });
  if (exists) return console.log("Already exists:", email);

  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser(
    {
      name,
      email,
      phone,
      role,
      isActive: true,
      emailVerified: true,
    } as any,
    { method: "admin" }
  );

  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await ctx.password.hash(password),
  } as any);

  console.log("Created:", role, email);
}

(async () => {
  await createUser("Super Admin", "admin@wastehub.com", "Admin@12345", "admin", "01700000001");
  await createUser("Demo Operator", "operator@wastehub.com", "Operator@12345", "operator", "01700000002");
  await createUser("Demo Customer", "customer@wastehub.com", "Customer@12345", "customer", "01700000003");
  process.exit(0);
})();