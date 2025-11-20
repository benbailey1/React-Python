import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ComponentErrorFallbackProps {
    error: Error;
    resetError: () => void;
    componentName?: string;
}

/**
 * A smaller error fallback UI for wrapping individual components
 * Use in conjunction with ErrorBoundary for more granualr error handling
 */

function ComponentErrorFallback({
    error,
    resetError,
    componentName = 'This component'
}: ComponentErrorFallbackProps) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <CardTitle className="text-base text-red-900">
            {componentName} encountered an error
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-red-800">
          {error.message || 'An unexpected error occurred'}
        </p>
        <Button
          onClick={resetError}
          size="sm"
          variant="outline"
          className="w-full border-red-300 text-red-700 hover:bg-red-100"
        >
          <RefreshCw className="h-3 w-3 mr-2" />
          Retry
        </Button>
      </CardContent>
    </Card>
  );
}

export default ComponentErrorFallback;