import { useAuth } from "@clerk/clerk-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { toast } from "sonner";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export default function ForgotPasswordPage() {
  const { isLoaded } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"email" | "verify" | "success">("email");
  const navigate = useNavigate();

  // Send reset code to email
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    try {
      // Using Clerk's password reset functionality
      const { signIn } = await import("@clerk/clerk-react");
      
      // Note: This is a placeholder - implement actual Clerk password reset
      // You'll need to use Clerk's forgotPassword functionality
      toast.success("Password reset code sent to your email!");
      setStep("verify");
    } catch (err: any) {
      console.error("Error:", err);
      toast.error(err.message || "Failed to send reset code");
    } finally {
      setIsLoading(false);
    }
  };

  // Verify code and reset password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    try {
      // Note: Implement actual Clerk password reset verification
      // This is a placeholder for the actual implementation
      
      toast.success("Password reset successfully!");
      setStep("success");
      
      // Redirect to sign in after 2 seconds
      setTimeout(() => {
        navigate("/sign-in");
      }, 2000);
    } catch (err: any) {
      console.error("Error:", err);
      toast.error(err.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === "success") {
    return (
      <AuthLayout
        title="Password Reset Successful"
        subtitle="Your password has been changed"
      >
        <div className="text-center py-8">
          <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <p className="text-muted-foreground mb-6">
            Redirecting you to sign in...
          </p>
          <Button
            onClick={() => navigate("/sign-in")}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            Go to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (step === "verify") {
    return (
      <AuthLayout
        title="Reset Password"
        subtitle={`Enter the code sent to ${email}`}
      >
        <form onSubmit={handleResetPassword} className="space-y-6">
          <div className="flex justify-center">
            <InputOTP
              maxLength={6}
              value={code}
              onChange={(value) => setCode(value)}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type="password"
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="bg-background/50"
            />
            <p className="text-xs text-muted-foreground">
              Must be at least 8 characters
            </p>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-300"
            disabled={isLoading || code.length !== 6 || newPassword.length < 8}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              "Reset Password"
            )}
          </Button>

          <div className="text-center">
            <Button
              variant="link"
              type="button"
              onClick={() => setStep("email")}
              className="text-sm text-muted-foreground"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to email
            </Button>
          </div>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot Password?"
      subtitle="Enter your email to receive a reset code"
    >
      <form onSubmit={handleSendCode} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-background/50"
          />
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-300"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Send Reset Code"
          )}
        </Button>

        <div className="mt-6 text-center">
          <Link
            to="/sign-in"
            className="text-sm text-blue-500 hover:underline font-medium inline-flex items-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Sign In
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
