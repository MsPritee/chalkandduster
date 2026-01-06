import React, { useState } from 'react';
import Card from './Card';
import Button from './global/ui/Button';
import { runAllFirebaseTests } from '../utils/firebaseTest';

interface TestResults {
  connection: boolean;
  permissions: {
    success: boolean;
    results: Record<string, boolean>;
  };
}

const FirebaseTestPanel: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResults | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    setTestResults(null);
    
    try {
      const results = await runAllFirebaseTests();
      setTestResults(results);
    } catch (error) {
      console.error('Test execution failed:', error);
      setTestResults({
        connection: false,
        permissions: { success: false, results: {} }
      });
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusColor = (passed: boolean) => {
    return passed ? 'text-green-600' : 'text-red-600';
  };

  const getStatusIcon = (passed: boolean) => {
    return passed ? '✅' : '❌';
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card className="mb-6">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">Firebase Diagnostics</h2>
          <p className="text-gray-600 mb-6">
            Test Firebase connectivity and permissions to diagnose dashboard errors.
          </p>
          
          <div className="flex gap-4 mb-6">
            <Button
              onClick={runTests}
              disabled={isRunning}
              variant="primary"
              size="md"
            >
              {isRunning ? 'Running Tests...' : 'Run Firebase Tests'}
            </Button>
            
            {testResults && (
              <Button
                onClick={() => setShowDetails(!showDetails)}
                variant="secondary"
                size="md"
              >
                {showDetails ? 'Hide Details' : 'Show Details'}
              </Button>
            )}
          </div>

          {testResults && (
            <div className="space-y-4">
              {/* Connection Status */}
              <div className={`p-4 rounded-lg border ${
                testResults.connection 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getStatusIcon(testResults.connection)}</span>
                  <div>
                    <h3 className={`font-semibold ${getStatusColor(testResults.connection)}`}>
                      Firebase Connection
                    </h3>
                    <p className="text-sm text-gray-600">
                      {testResults.connection 
                        ? 'Successfully connected to Firebase' 
                        : 'Failed to connect to Firebase'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Permissions Status */}
              <div className={`p-4 rounded-lg border ${
                testResults.permissions.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getStatusIcon(testResults.permissions.success)}</span>
                  <div>
                    <h3 className={`font-semibold ${getStatusColor(testResults.permissions.success)}`}>
                      Collection Permissions
                    </h3>
                    <p className="text-sm text-gray-600">
                      {testResults.permissions.success 
                        ? 'All collections accessible' 
                        : 'Some collections are not accessible'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Detailed Results */}
              {showDetails && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                  <h4 className="font-semibold mb-3 text-gray-900">Detailed Results</h4>
                  <div className="space-y-2">
                    {Object.entries(testResults.permissions.results).map(([collection, accessible]) => (
                      <div key={collection} className="flex items-center justify-between p-2 bg-white rounded border">
                        <span className="font-medium text-gray-700 capitalize">{collection}</span>
                        <span className={getStatusColor(accessible)}>
                          {getStatusIcon(accessible)} {accessible ? 'Accessible' : 'Not Accessible'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {!testResults.connection || !testResults.permissions.success ? (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <h4 className="font-semibold mb-2 text-yellow-800">Recommendations</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    {!testResults.connection && (
                      <>
                        <li>• Check Firebase configuration in src/firebase.ts</li>
                        <li>• Verify Firebase project settings and API keys</li>
                        <li>• Check network connectivity</li>
                      </>
                    )}
                    {!testResults.permissions.success && (
                      <>
                        <li>• Verify Firestore security rules</li>
                        <li>• Check if collections exist in your database</li>
                        <li>• Ensure proper authentication is configured</li>
                      </>
                    )}
                  </ul>
                </div>
              ) : (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-800">✅ All Tests Passed</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Firebase is properly configured and accessible. Dashboards should work correctly.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default FirebaseTestPanel;
