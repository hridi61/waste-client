import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as { _mongo?: MongoClient };

function getClient() {
  if (!globalForMongo._mongo) {
    const c = new MongoClient(process.env.MONGODB_URI!, { maxPoolSize: 5 });
    // connection বন্ধ হলে পুরনোটা ফেলে দেওয়া হবে
    c.on("topologyClosed", () => {
      if (globalForMongo._mongo === c) globalForMongo._mongo = undefined;
    });
    globalForMongo._mongo = c;
  }
  return globalForMongo._mongo;
}

// প্রতিবার বর্তমান connection ব্যবহার করবে
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real: any = getClient().db();
    const value = real[prop];
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [
    "https://waste-client-phi.vercel.app",
    "https://waste-client-git-main-hridi1.vercel.app",
    "http://localhost:3000",
  ],
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: false },
      phone: { type: "string", required: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: (user as any).role,
        }),
        expirationTime: "1h",
      },
    }),
    nextCookies(),
  ],
});