/**
 * Error display component for Dashboard
 * 
 * Shows user-friendly error messages when data fetching fails
 */

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

interface DashboardErrorProps {
  message: string;
  onRetry?: () => void;
}

export const DashboardError = ({ message, onRetry }: DashboardErrorProps) => {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 bg-white/5 backdrop-blur-md border border-red-500/30 space-y-6">
        <div className="flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <AlertCircle size={32} className="text-red-400" />
          </div>
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-white">
            Unable to Load Dashboard
          </h2>
          <p className="text-gray-300 text-sm">
            {message}
          </p>
        </div>

        {onRetry && (
          <Button
            onClick={onRetry}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <RefreshCw size={16} className="mr-2" />
            Try Again
          </Button>
        )}

        <div className="text-center">
          <p className="text-xs text-gray-400">
            If this problem persists, please contact support or try refreshing the page.
          </p>
        </div>
      </Card>
    </div>
  );
};
