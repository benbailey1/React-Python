import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    onReset?: () => void;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): State {
        // UPdate state so the next render will show fallback UI
        return {
            hasError: true,
            error, 
            errorInfo: null,
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);

        // TODO: Log to reporting service 

        this.setState({
            error,
            errorInfo,
        });
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });

        if (this.props.onReset) {
            this.props.onReset();
        }
    };

    render() {
        if (this.state.hasError) {
            // check for custom fallback 
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // default fallback UI
            return (
                <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                    <Card className="max-w-2xl w-full">
                        <CardHeader>
                            <div className="flex items-center space-x-2">
                                <AlertTriangle className="h-8 w-8 text-red-600" />
                                <CardTitle className="text-2xl">Something went wrong</CardTitle>
                            </div>
                        <CardDescription>
                            An unexpected error occurred. This has been logged and we'll look into it.
                        </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Error Message */}
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <h3 className="font-semibold text-red-900 mb-2">Error Details:</h3>
                                <p className="text-sm text-red-800 font-mono">
                                {this.state.error?.toString()}
                                </p>
                            </div>

                            {/* Stack Trace (only in development) */}
                            {import.meta.env.DEV && this.state.errorInfo && (
                                <details className="bg-gray-100 border border-gray-300 rounded-lg p-4">
                                <summary className="cursor-pointer font-semibold text-gray-700 mb-2">
                                    Stack Trace (Development Only)
                                </summary>
                                <pre className="text-xs text-gray-600 overflow-auto max-h-64 mt-2">
                                    {this.state.errorInfo.componentStack}
                                </pre>
                                </details>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                onClick={this.handleReset}
                                className="flex-1"
                                variant="default"
                                >
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Try Again
                                </Button>
                                <Button
                                onClick={() => window.location.href = '/'}
                                className="flex-1"
                                variant="outline"
                                >
                                Go to Home
                                </Button>
                            </div>

                            {/* Help Text */}
                            <div className="text-sm text-gray-600 text-center pt-4 border-t">
                                <p>
                                If this problem persists, please try refreshing the page or contact support.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            );
        }

        // No error, render children normally
        return this.props.children;
    }
}

export default ErrorBoundary;