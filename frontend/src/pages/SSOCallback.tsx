import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";
import { Loader2 } from "lucide-react";

/**
 * SSO Callback Page
 * 
 * Handles the OAuth redirect callback from social sign-in providers
 * (Google, GitHub, etc.) and completes the authentication flow.
 */
export default function SSOCallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Completing sign in...
        </h2>
        <p className="text-gray-600">
          Please wait while we redirect you
        </p>
      </div>
      <AuthenticateWithRedirectCallback />
    </div>
  );
}
