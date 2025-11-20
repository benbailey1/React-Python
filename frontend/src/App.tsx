import ErrorBoundary from '@/components/error/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import { Toaster } from "@/components/ui/sonner"

// import { useEffect, useState } from 'react';
// import { healthCheck } from './services/api';

function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
      <Toaster position="top-center" richColors/>
    </ErrorBoundary>
  );
//   const [status, setStatus] = useState<string>('Checking...');

//   useEffect(() => {
//     const checkHealth = async () => {
//       try {
//         const response = await healthCheck();
//         setStatus(`✅ Connected: ${response.status}`);
//       } catch (error) {
//         setStatus(`❌ Connection failed: ${error}`);
//       }
//     };
    
//     checkHealth();
//   }, []);

//   return (
//     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
//       <div className="bg-white p-8 rounded-lg shadow-md">
//         <h1 className="text-3xl font-bold text-blue-600">
//           API Connection Test
//         </h1>
//         <p className="mt-4 text-gray-600">{status}</p>
//       </div>
//     </div>
//   );
}

export default App;