import { useSignUp } from "@clerk/clerk-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Github, Mail, Sparkles, BookOpen, Trophy } from "lucide-react";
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
      <div className="min-h-screen w-full bg-[#FFE951] flex items-center justify-center p-3 sm:p-4">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `repeating-linear-gradient(0deg, #000 0px, #000 2px, transparent 2px, transparent 20px),
                             repeating-linear-gradient(90deg, #000 0px, #000 2px, transparent 2px, transparent 20px)`
          }} />
        </div>

        <div className="relative w-full max-w-sm sm:max-w-md">
          {/* Main Card */}
          <div className="bg-white border-2 sm:border-4 border-black neo-shadow-lg p-4 sm:p-8">
            {/* Header */}
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-[#FF6B6B] border-2 sm:border-4 border-black mb-3 sm:mb-4">
                <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black uppercase mb-2">Verify Email</h1>
              <p className="text-sm sm:text-lg font-bold break-all">Code sent to: {email}</p>
            </div>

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
                        className="border-2 sm:border-4 border-black w-9 h-11 sm:w-12 sm:h-14 text-xl sm:text-2xl font-bold neo-shadow"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Verify Button */}
              <Button
                type="submit"
                className="w-full touch-target bg-[#4ECDC4] hover:bg-[#3DBDB4] text-black font-black text-base sm:text-lg uppercase border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] sm:hover:translate-x-[4px] sm:hover:translate-y-[4px] transition-all"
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
                className="w-full text-center text-black font-bold underline hover:no-underline text-sm sm:text-base"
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
    <div className="min-h-screen w-full bg-[#FFE951] flex">
      {/* Left Side - Hero Section */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-12">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `repeating-linear-gradient(45deg, #000 0px, #000 2px, transparent 2px, transparent 20px),
                             repeating-linear-gradient(-45deg, #000 0px, #000 2px, transparent 2px, transparent 20px)`
          }} />
        </div>

        <div className="relative z-10 max-w-xl">
          {/* Logo/Title Card */}
          <div className="bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] p-8 mb-8 transform -rotate-2">
            <h1 className="text-6xl font-black uppercase mb-4">
              Spark<span className="text-[#FF6B6B]">Learn</span>
            </h1>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 bg-[#4ECDC4] border-2 border-black"></div>
              <div className="w-3 h-3 bg-[#FF6B6B] border-2 border-black"></div>
              <div className="w-3 h-3 bg-[#95E1D3] border-2 border-black"></div>
            </div>
          </div>

          {/* Features Cards */}
          <div className="space-y-4">
            <div className="bg-[#4ECDC4] border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 transform rotate-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white border-4 border-black flex items-center justify-center">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-xl uppercase">Learn Smart</h3>
                  <p className="font-bold">AI-powered personalized learning</p>
                </div>
              </div>
            </div>

            <div className="bg-[#FF6B6B] border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 transform -rotate-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white border-4 border-black flex items-center justify-center">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-xl uppercase text-white">Track Progress</h3>
                  <p className="font-bold text-white">Badges & Leaderboards</p>
                </div>
              </div>
            </div>

            <div className="bg-[#95E1D3] border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 transform rotate-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white border-4 border-black flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-xl uppercase">Get Smarter</h3>
                  <p className="font-bold">Interactive quizzes daily</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Sign Up Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8">
        {/* Mobile Logo */}
        <div className="absolute top-4 left-4 sm:top-8 sm:left-8 lg:hidden">
          <h1 className="text-2xl sm:text-3xl font-black uppercase">
            Spark<span className="text-[#FF6B6B]">Learn</span>
          </h1>
        </div>

        <div className="w-full max-w-sm sm:max-w-md relative">
          {/* Main Sign Up Card */}
          <div className="bg-white border-2 sm:border-4 border-black neo-shadow-lg p-4 sm:p-8 mt-16 sm:mt-0">
            {/* Header */}
            <div className="mb-4 sm:mb-6">
              <h2 className="text-2xl sm:text-4xl font-black uppercase mb-1 sm:mb-2">Sign Up</h2>
              <p className="text-sm sm:text-lg font-bold">Start your learning journey!</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-5">
              {/* Email Input */}
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="email" className="text-xs sm:text-sm font-black uppercase">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-10 sm:h-12 border-2 sm:border-4 border-black neo-shadow focus:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:focus:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:translate-x-[1px] focus:translate-y-[1px] sm:focus:translate-x-[2px] sm:focus:translate-y-[2px] transition-all font-bold text-sm sm:text-base"
                />
              </div>

              {/* Password Input */}
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="password" className="text-xs sm:text-sm font-black uppercase">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-10 sm:h-12 border-2 sm:border-4 border-black neo-shadow focus:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:focus:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:translate-x-[1px] focus:translate-y-[1px] sm:focus:translate-x-[2px] sm:focus:translate-y-[2px] transition-all font-bold text-sm sm:text-base"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full touch-target bg-[#FF6B6B] hover:bg-[#FF5252] text-white font-black text-base sm:text-lg uppercase border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] sm:hover:translate-x-[4px] sm:hover:translate-y-[4px] transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : (
                  "Create Account"
                )}
              </Button>

              {/* Divider */}
              <div className="relative my-4 sm:my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t-2 sm:border-t-4 border-black border-dashed" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 sm:px-4 text-xs sm:text-sm font-black uppercase">
                    Or Continue With
                  </span>
                </div>
              </div>

              {/* Social Buttons */}
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialSignUp("oauth_google")}
                  className="touch-target bg-white hover:bg-[#4ECDC4] border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all font-black text-xs sm:text-base"
                >
                  <Mail className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Google
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialSignUp("oauth_github")}
                  className="touch-target bg-white hover:bg-[#95E1D3] border-2 sm:border-4 border-black neo-shadow hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] sm:hover:translate-x-[2px] sm:hover:translate-y-[2px] transition-all font-black text-xs sm:text-base"
                >
                  <Github className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  GitHub
                </Button>
              </div>
            </form>

            {/* Sign In Link */}
            <div className="mt-4 sm:mt-6 text-center">
              <p className="text-sm sm:text-base font-bold">
                Already have an account?{" "}
                <Link 
                  to="/sign-in" 
                  className="text-[#FF6B6B] font-black uppercase underline hover:no-underline"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>

          {/* Decorative Elements - Hidden on small screens */}
          <div className="absolute -top-4 -right-4 w-8 h-8 bg-[#4ECDC4] border-4 border-black transform rotate-45 hidden md:block"></div>
          <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-[#FF6B6B] border-4 border-black hidden md:block"></div>
        </div>
      </div>
    </div>
  );
}
