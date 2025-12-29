import { useSignUp } from "@clerk/clerk-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, Sparkles, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export default function SignUpPage() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle initial sign up
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    try {
      await signUp.create({
        emailAddress: email,
        password,
      });

      // Send email verification code
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
      toast.success("Verification code sent to your email!");
    } catch (err: any) {
      console.error("Error:", err.errors[0].longMessage);
      toast.error(err.errors[0].longMessage || "Failed to sign up");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle verification code submission
  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });

        // Always redirect to dashboard after successful signup
        toast.success("Account created successfully!");
        navigate("/dashboard", { replace: true });
      } else {
        console.log(completeSignUp);
        toast.error("Verification failed. Please try again.");
      }
    } catch (err: any) {
      console.error("Error:", err.errors[0].longMessage);
      toast.error(err.errors[0].longMessage || "Failed to verify");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle social sign up
  const handleSocialSignUp = (strategy: "oauth_google" | "oauth_github") => {
    if (!isLoaded) return;

    signUp.authenticateWithRedirect({
      strategy,
      redirectUrl: "/sso-callback",
      redirectUrlComplete: "/dashboard",
    });
  };

  if (pendingVerification) {
    return (
      <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="hidden sm:block absolute top-10 left-10 w-16 h-16 bg-green-400 border-4 border-black transform rotate-12 neo-shadow-lg" />
        <div className="hidden sm:block absolute bottom-10 right-10 w-20 h-20 bg-cyan-400 border-4 border-black transform -rotate-6 neo-shadow-lg" />

        <div className="w-full max-w-sm sm:max-w-md">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-green-400 border-2 sm:border-4 border-black px-4 sm:px-6 py-2 sm:py-3 neo-shadow transform -rotate-1">
              <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-white border-2 sm:border-4 border-black mb-2 sm:mb-3">
                <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-black" />
              </div>
              <h1 className="text-xl sm:text-3xl font-black uppercase text-black">Verify Email</h1>
              <p className="text-xs sm:text-sm font-bold text-black mt-1 break-all">Code sent to: {email}</p>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white border-2 sm:border-4 border-black p-4 sm:p-8 neo-shadow-lg">
            <form onSubmit={handleVerification} className="space-y-4 sm:space-y-6">
              {/* OTP Input */}
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={code}
                  onChange={(value) => setCode(value)}
                >
                  <InputOTPGroup className="gap-1 sm:gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="border-2 sm:border-4 border-black w-9 h-11 sm:w-12 sm:h-14 text-xl sm:text-2xl font-bold neo-shadow bg-yellow-50"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Verify Button */}
              <Button
                type="submit"
                className="w-full touch-target bg-green-400 hover:bg-green-500 text-black font-black text-base sm:text-lg uppercase border-2 sm:border-4 border-black neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : (
                  "Verify Account"
                )}
              </Button>

              {/* Back Button */}
              <button
                type="button"
                onClick={() => setPendingVerification(false)}
                className="w-full text-center text-black font-bold underline hover:text-purple-600 transition-colors text-sm sm:text-base"
              >
                ← Back to sign up
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      {/* Decorative Elements - Hidden on mobile */}
      <div className="hidden sm:block absolute top-10 right-10 w-20 h-20 bg-cyan-400 border-4 border-black transform -rotate-12 neo-shadow-lg" />
      <div className="hidden sm:block absolute bottom-10 left-10 w-16 h-16 bg-purple-400 border-4 border-black transform rotate-12 neo-shadow-lg" />
      <div className="hidden sm:block absolute top-1/3 left-20 w-12 h-12 bg-green-400 border-4 border-black rounded-full neo-shadow" />
      <div className="hidden sm:block absolute bottom-1/4 right-20 w-14 h-14 bg-pink-400 border-4 border-black transform rotate-45 neo-shadow" />

      {/* Main Card */}
      <div className="w-full max-w-sm sm:max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4 bg-white border-2 sm:border-4 border-black px-4 sm:px-6 py-2 sm:py-3 neo-shadow-lg transform rotate-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-400 border-2 sm:border-4 border-black flex items-center justify-center transform -rotate-12">
              <BookOpen size={16} className="text-black sm:hidden" />
              <BookOpen size={20} className="text-black hidden sm:block" />
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-black uppercase tracking-tight">Learn4All</h1>
          </div>
          <div className="bg-pink-400 border-2 sm:border-4 border-black px-4 sm:px-6 py-2 sm:py-3 neo-shadow transform -rotate-1">
            <h2 className="text-lg sm:text-2xl font-black text-black uppercase">Join Us Today!</h2>
            <p className="text-xs sm:text-sm font-bold text-black mt-1">Create your account to start learning</p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white border-2 sm:border-4 border-black p-4 sm:p-8 neo-shadow-lg transform hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] sm:hover:translate-x-[-4px] sm:hover:translate-y-[-4px] transition-all">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Email Field */}
            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="email" className="text-xs sm:text-sm font-black uppercase text-black">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-yellow-50 border-2 sm:border-4 border-black text-black placeholder:text-gray-500 font-bold neo-shadow focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus:translate-x-[-1px] focus:translate-y-[-1px] sm:focus:translate-x-[-2px] sm:focus:translate-y-[-2px] transition-all h-10 sm:h-11 text-sm sm:text-base"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1 sm:space-y-2">
              <Label htmlFor="password" className="text-xs sm:text-sm font-black uppercase text-black">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-yellow-50 border-2 sm:border-4 border-black text-black placeholder:text-gray-500 font-bold neo-shadow focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus:translate-x-[-1px] focus:translate-y-[-1px] sm:focus:translate-x-[-2px] sm:focus:translate-y-[-2px] transition-all h-10 sm:h-11 text-sm sm:text-base"
              />
            </div>

            {/* Sign Up Button */}
            <Button
              type="submit"
              className="w-full touch-target bg-cyan-400 hover:bg-cyan-500 text-black font-black uppercase text-base sm:text-lg border-2 sm:border-4 border-black neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Create Account
                </>
              )}
            </Button>

            {/* Divider */}
            <div className="relative my-4 sm:my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t-2 sm:border-t-4 border-black" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 sm:px-4 text-xs sm:text-sm font-black uppercase text-black">
                  Or
                </span>
              </div>
            </div>

            {/* Social Sign Up */}
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={() => handleSocialSignUp("oauth_google")}
                className="w-full touch-target bg-pink-400 hover:bg-pink-500 text-black font-bold border-2 sm:border-4 border-black neo-shadow hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all text-xs sm:text-base"
              >
                <Mail className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Continue with Google
              </Button>
            </div>
          </form>
        </div>

        {/* Sign In Link */}
        <div className="mt-4 sm:mt-6 text-center bg-orange-400 border-2 sm:border-4 border-black p-3 sm:p-4 neo-shadow transform rotate-1">
          <p className="text-xs sm:text-sm font-bold text-black">
            Already have an account?{" "}
            <Link to="/sign-in" className="font-black underline hover:text-purple-600 transition-colors">
              Sign In Here!
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

