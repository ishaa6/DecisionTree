import React, { useState, useEffect } from 'react';
import { makePrediction, getDefaultValues } from '../utils/api';

const PredictionForm = ({ treeData, serverOnline, loading, setLoading, onPredicted }) => {
  const [predictionResult, setPredictionResult] = useState(null);
  const [featureValues, setFeatureValues] = useState({});
  const [featureNames, setFeatureNames] = useState([]);

  // Update feature names when treeData changes
  useEffect(() => {
    if (treeData && treeData.featureNames) {
      setFeatureNames(treeData.featureNames);
      setFeatureValues({}); // Reset feature values
      setPredictionResult(null); // Reset prediction result
    }
  }, [treeData]);

  const handlePredict = async () => {
    if (!serverOnline || !treeData) return;
    
    setLoading(true);
    try {
      const result = await makePrediction(
        featureValues, 
        treeData.featureNames,
        treeData.dataset
      );
      setPredictionResult(result);
      if (onPredicted) {
        onPredicted(result, featureValues);
      }
    } catch (error) {
      console.error('Error making prediction:', error);
      alert('Failed to make prediction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureChange = (featureName, value) => {
    setFeatureValues(prev => ({
      ...prev,
      [featureName]: parseFloat(value) || 0
    }));
  };

  // Set default values for the selected dataset
  const setDefaultValues = async () => {
    if (!treeData) return;
    
    try {
      const defaults = await getDefaultValues(treeData.dataset);
      setFeatureValues(defaults);
    } catch (error) {
      console.error('Error getting default values:', error);
      
      // Fallback defaults if API fails
      if (treeData.dataset === 'iris') {
        setFeatureValues({
          'sepal_length_cm': 5.0,
          'sepal_width_cm': 3.5,
          'petal_length_cm': 1.5,
          'petal_width_cm': 0.2
        });
      } else if (treeData.dataset === 'wine') {
        setFeatureValues({
          'alcohol': 12.0,
          'malic_acid': 2.0,
          'ash': 2.5,
          'alcalinity_of_ash': 18.0
        });
      } else if (treeData.dataset === 'breast_cancer') {
        setFeatureValues({
          'radius': 15.0,
          'texture': 20.0,
          'perimeter': 100.0
        });
      }
      // Add more fallbacks for other datasets as needed
    }
  };

  if (!treeData) {
    return (
      <div className="panel">
        <h2>Make Prediction</h2>
        <p>Build a model first to enable predictions</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <h2>Make Prediction</h2>
      
      <div className="prediction-instructions">
        <p>Enter values for the features below to make a prediction:</p>
        <button 
          onClick={setDefaultValues} 
          className="default-values-btn"
          disabled={!serverOnline}
        >
          Use Example Values
        </button>
      </div>
      
      <div className="prediction-features">
        {featureNames.slice(0, 8).map((feature, index) => ( // Show only first 8 features
          <div className="form-group" key={index}>
            <label htmlFor={`feature-${index}`}>
              {feature}:
            </label>
            <input 
              type="number" 
              id={`feature-${index}`}
              step="0.1"
              value={featureValues[feature] || ''}
              onChange={(e) => handleFeatureChange(feature, e.target.value)}
              placeholder={`Enter ${feature}`}
            />
          </div>
        ))}
        {featureNames.length > 8 && (
          <p className="feature-note">
            Showing first 8 of {featureNames.length} features. 
            Other features will use default values.
          </p>
        )}
      </div>
      
      <button 
        onClick={handlePredict} 
        disabled={!serverOnline || loading}
        className="predict-btn"
      >
        {loading ? 'Predicting...' : 'Make Prediction'}
      </button>
      
      {predictionResult && (
        <div className="prediction-result">
          <h4>Prediction Result:</h4>
          <div className="result-class">
            {treeData.targetNames && treeData.targetNames[predictionResult.prediction] 
              ? treeData.targetNames[predictionResult.prediction] 
              : `Class ${predictionResult.prediction}`
            }
          </div>
          <div className="result-confidence">
            Confidence: {(Math.max(...predictionResult.probabilities) * 100).toFixed(2)}%
          </div>
          <div className="result-probabilities">
            {predictionResult.probabilities.map((prob, index) => (
              <div key={index} className="probability-bar">
                <span className="class-name">
                  {treeData.targetNames && treeData.targetNames[index] 
                    ? treeData.targetNames[index] 
                    : `Class ${index}`
                  }: 
                </span>
                <div className="bar-container">
                  <div 
                    className="bar" 
                    style={{ width: `${prob * 100}%` }}
                  ></div>
                </div>
                <span className="percentage">
                  {(prob * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionForm;