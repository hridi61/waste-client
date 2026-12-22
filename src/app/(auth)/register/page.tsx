"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { signUp, signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  name: z.string().min(2, "নাম দিতে হবে"),
  email: z.string().email("সঠিক email দাও"),
  phone: z.string().regex(/^(?:\+?88)?01[3-9]\d{8}$/, "সঠিক বাংলাদেশি নম্বর দাও"),
  password: z
    .string()
    .min(8, "কমপক্ষে ৮ অক্ষর")
    .regex(/[A-Z]/, "একটি বড় হাতের অক্ষর লাগবে")
    .regex(/\d/, "একটি সংখ্যা লাগবে"),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: FormValues) => {
    const { error } = await signUp.email({
      name: v.name,
      email: v.email,
      password: v.password,
      phone: v.phone,
    } as any);
    if (error) return toast.error(error.message || "Registration failed");
    toast.success("Account তৈরি হয়েছে!");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4 rounded-xl border p-6">
        <h1 className="text-2xl font-bold">Create Account</h1>
        {(["name", "email", "phone", "password"] as const).map((f) => (
          <div key={f} className="space-y-1">
            <Label className="capitalize">{f}</Label>
            <Input type={f === "password" ? "password" : "text"} {...register(f)} />
            {errors[f] && <p className="text-sm text-red-500">{errors[f]?.message}</p>}
          </div>
        ))}
        <Button className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : "Register"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
        >
          Continue with Google
        </Button>
        <p className="text-sm text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-green-600">Login</Link>
        </p>
      </form>
    </div>
  );
}