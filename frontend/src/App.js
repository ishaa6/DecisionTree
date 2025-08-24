import React, { useState, useEffect } from 'react';
import TreeBuilder from './components/TreeBuilder';
import TreeVisualization from './components/TreeVisualization';
import PredictionForm from './components/PredictionForm';
import ServerStatus from './components/ServerStatus';
import { checkServerStatus } from './utils/api';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  const [treeData, setTreeData] = useState(null);
  const [serverOnline, setServerOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [sampleData, setSampleData] = useState(null);
  const [serverStatusLoading, setServerStatusLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        setServerStatusLoading(true);
        await checkServerStatus();
        setServerOnline(true);
      } catch (error) {
        setServerOnline(false);
        console.error('Server status check failed:', error.message);
      } finally {
        setServerStatusLoading(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleTreeBuilt = (data) => {
    setTreeData(data);
    setPredictionResult(null);
    setSampleData(null);
  };

  const handlePrediction = (result, sample) => {
    setPredictionResult(result);
    setSampleData(sample);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Decision Tree Visualizer</h1>
        <p className="description">
          Build, visualize, and make predictions with decision trees on various datasets.
        </p>
        <ServerStatus 
          serverOnline={serverOnline} 
          loading={serverStatusLoading} 
        />
      </header>
      
      <div className="main-content">
        <div className="control-panel">
          <ErrorBoundary>
            <TreeBuilder 
              onTreeBuilt={handleTreeBuilt} 
              serverOnline={serverOnline}
              loading={loading}
              setLoading={setLoading}
            />
          </ErrorBoundary>
          
          <ErrorBoundary>
            <PredictionForm
              treeData={treeData}
              serverOnline={serverOnline}
              loading={loading}
              setLoading={setLoading}
              onPredicted={handlePrediction}
            />
          </ErrorBoundary>
        </div>
        
        <div className="visualization-panel">
          <h2>Decision Tree Visualization</h2>
          <ErrorBoundary>
            {treeData ? (
              <TreeVisualization 
                treeData={treeData}
                sampleData={sampleData}
                autoplay={true}
                stepDelay={1000}
              />
            ) : (
              <div className="placeholder">
                <h3>No Tree Built Yet</h3>
                <p>Build a decision tree using the panel on the left to see the visualization here.</p>
              </div>
            )}
          </ErrorBoundary>
          
          {predictionResult && (
            <div className="prediction-summary">
              <h3>Prediction Result</h3>
              <div className="result-card">
                <div className="result-class">
                  Predicted: <strong>
                    {treeData && treeData.targetNames && treeData.targetNames[predictionResult.prediction] 
                      ? treeData.targetNames[predictionResult.prediction] 
                      : `Class ${predictionResult.prediction}`
                    }
                  </strong>
                </div>
                <div className="result-confidence">
                  Confidence: <strong>{(Math.max(...predictionResult.probabilities) * 100).toFixed(2)}%</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;