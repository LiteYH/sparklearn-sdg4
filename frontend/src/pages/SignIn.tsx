import { useSignIn } from "@clerk/clerk-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Github, Mail, BookOpen, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuthRedirect } from "@/hooks/useAuth";

export default function SignInPage() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Redirect if already signed in
  useAuthRedirect();

  // Handle manual email/password sign in
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        
        // Get redirect URL from location state or default to dashboard
        const from = (location.state as any)?.from?.pathname || "/dashboard";
        navigate(from, { replace: true });
        toast.success("Welcome back!");
      } else {
        console.log(result);
        toast.error("Something went wrong during sign in.");
      }
    } catch (err: any) {
      console.error("Error:", err.errors[0].longMessage);
      toast.error(err.errors[0].longMessage || "Failed to sign in");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle social sign in
  const handleSocialSignIn = (strategy: "oauth_google" | "oauth_github") => {
    if (!isLoaded) return;

    signIn.authenticateWithRedirect({
      strategy,
      redirectUrl: "/sso-callback",
      redirectUrlComplete: "/dashboard",
    });
  };

  return (
    <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      {/* Decorative Elements - Hidden on mobile */}
      <div className="hidden sm:block absolute top-10 left-10 w-20 h-20 bg-purple-400 border-4 border-black transform rotate-12 neo-shadow-lg" />
      <div className="hidden sm:block absolute bottom-10 right-10 w-16 h-16 bg-cyan-400 border-4 border-black transform -rotate-12 neo-shadow-lg" />
      <div className="hidden sm:block absolute top-1/3 right-20 w-12 h-12 bg-pink-400 border-4 border-black rounded-full neo-shadow" />
      <div className="hidden sm:block absolute bottom-1/4 left-20 w-14 h-14 bg-green-400 border-4 border-black transform rotate-45 neo-shadow" />

      {/* Main Card */}
      <div className="w-full max-w-sm sm:max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4 bg-white border-2 sm:border-4 border-black px-4 sm:px-6 py-2 sm:py-3 neo-shadow-lg transform -rotate-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-400 border-2 sm:border-4 border-black flex items-center justify-center transform rotate-12">
              <BookOpen size={16} className="text-black sm:hidden" />
              <BookOpen size={20} className="text-black hidden sm:block" />
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-black uppercase tracking-tight">Learn4All</h1>
          </div>
          <div className="bg-cyan-400 border-2 sm:border-4 border-black px-4 sm:px-6 py-2 sm:py-3 neo-shadow transform rotate-1">
            <h2 className="text-lg sm:text-2xl font-black text-black uppercase">Welcome Back!</h2>
            <p className="text-xs sm:text-sm font-bold text-black mt-1">Sign in to continue learning</p>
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs sm:text-sm font-black uppercase text-black">
                  Password
                </Label>
                <Link
                  to="/forgot-password"
                  className="text-xs sm:text-sm font-bold text-black underline hover:text-purple-600 transition-colors"
                >
                  Forgot?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-yellow-50 border-2 sm:border-4 border-black text-black font-bold neo-shadow focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:focus:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] focus:translate-x-[-1px] focus:translate-y-[-1px] sm:focus:translate-x-[-2px] sm:focus:translate-y-[-2px] transition-all h-10 sm:h-11 text-sm sm:text-base"
              />
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              className="w-full touch-target bg-purple-400 hover:bg-purple-500 text-black font-black uppercase text-base sm:text-lg border-2 sm:border-4 border-black neo-shadow hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Sign In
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

            {/* Social Sign In */}
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <Button
                type="button"
                onClick={() => handleSocialSignIn("oauth_google")}
                className="touch-target bg-pink-400 hover:bg-pink-500 text-black font-bold border-2 sm:border-4 border-black neo-shadow hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all text-xs sm:text-base"
              >
                <Mail className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                Google
              </Button>
              <Button
                type="button"
                onClick={() => handleSocialSignIn("oauth_github")}
                className="touch-target bg-cyan-400 hover:bg-cyan-500 text-black font-bold border-2 sm:border-4 border-black neo-shadow hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] sm:hover:translate-x-[-2px] sm:hover:translate-y-[-2px] transition-all text-xs sm:text-base"
              >
                <Github className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                GitHub
              </Button>
            </div>
          </form>
        </div>

        {/* Sign Up Link */}
        <div className="mt-4 sm:mt-6 text-center bg-green-400 border-2 sm:border-4 border-black p-3 sm:p-4 neo-shadow transform -rotate-1">
          <p className="text-xs sm:text-sm font-bold text-black">
            Don't have an account?{" "}
            <Link to="/sign-up" className="font-black underline hover:text-purple-600 transition-colors">
              Sign Up Now!
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
