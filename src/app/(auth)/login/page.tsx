"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z.string().email("সঠিক email দাও"),
  password: z.string().min(1, "Password দাও"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: FormValues) => {
    const { data, error } = await signIn.email({ email: v.email, password: v.password });
    if (error) return toast.error(error.message || "Login failed");
    toast.success("Login successful");
    router.push(getDashboardPath((data?.user as any)?.role));
    router.refresh();
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md space-y-4 rounded-xl border p-6">
        <h1 className="text-2xl font-bold">Login</h1>
        <div className="space-y-1">
          <Label>Email</Label>
          <Input type="email" {...register("email")} />
          {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Password</Label>
          <Input type="password" {...register("password")} />
          {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
        </div>
        <Button className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : "Login"}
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
          নতুন user? <Link href="/register" className="text-green-600">Register</Link>
        </p>
      </form>
    </div>
  );
}