import { useEffect, useState, useCallback } from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

/**
 * Re-export useAuth from Clerk for convenience
 */
export { useAuth } from "@clerk/clerk-react";

/**
 * Custom hook to sync user profile with backend after Clerk authentication.
 */
export function useProfileSync() {
  const { user, isSignedIn, isLoaded } = useUser();
  const { getToken } = useClerkAuth();
  const [isProfileSynced, setIsProfileSynced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const syncProfile = useCallback(async () => {
    if (!isLoaded || !isSignedIn || !user) {
      return;
    }

    // Check if already synced in this session
    const syncedFlag = sessionStorage.getItem(`profile_synced_${user.id}`);
    if (syncedFlag === "true") {
      setIsProfileSynced(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      
      if (!token) {
        console.error("Failed to get authentication token");
        setError("Failed to get authentication token");
        setIsLoading(false);
        return;
      }

      // Generate a valid username (min 3 chars)
      const emailPrefix = user.primaryEmailAddress?.emailAddress?.split("@")[0] || "";
      const username = user.username || user.firstName || (emailPrefix.length >= 3 ? emailPrefix : `user_${user.id.slice(-6)}`);
      
      // Ensure username is at least 3 characters
      const validUsername = username.length >= 3 ? username : `user_${user.id.slice(-6)}`;

      console.log("🔄 Syncing profile for user:", user.id);
      
      // Check if profile exists
      const checkResponse = await fetch(`${API_BASE_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (checkResponse.ok) {
        console.log("✅ Profile already exists");
        sessionStorage.setItem(`profile_synced_${user.id}`, "true");
        setIsProfileSynced(true);
        setIsLoading(false);
        return;
      }

      if (checkResponse.status === 404) {
        console.log("📝 Creating new profile...");
        
        const userData = {
          clerk_id: user.id,
          email: user.primaryEmailAddress?.emailAddress || `${user.id}@placeholder.com`,
          username: validUsername,
        };
        
        console.log("📦 Sending user data:", userData);

        const createResponse = await fetch(`${API_BASE_URL}/users/`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(userData),
        });

        if (createResponse.ok) {
          console.log("✅ Profile created successfully");
          sessionStorage.setItem(`profile_synced_${user.id}`, "true");
          setIsProfileSynced(true);
        } else {
          const errorData = await createResponse.json().catch(() => ({ detail: "Unknown error" }));
          console.error("❌ Failed to create profile:", errorData);
          setError(errorData.detail || "Failed to create profile");
        }
      } else {
        console.error("❌ Failed to check profile status:", checkResponse.status);
        setError("Failed to check profile status");
      }
    } catch (err) {
      console.error("❌ Profile sync error:", err);
      setError("Network error while syncing profile");
    } finally {
      setIsLoading(false);
    }
  }, [user, isSignedIn, isLoaded, getToken]);

  useEffect(() => {
    syncProfile();
  }, [syncProfile]);

  return { isProfileSynced, isLoading, error, retry: syncProfile };
}

/**
 * Custom hook to redirect authenticated users away from auth pages.
 */
export function useAuthRedirect() {
  const { isSignedIn, isLoaded } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isSignedIn, isLoaded, navigate]);
}
