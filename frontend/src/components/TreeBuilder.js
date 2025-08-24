import React, { useState } from 'react';
import { buildTree } from '../utils/api';

// Updated TreeBuilder component with new datasets
const TreeBuilder = ({ onTreeBuilt, serverOnline, loading, setLoading }) => {
  const [dataset, setDataset] = useState('iris');
  const [error, setError] = useState(null);

  const handleBuildTree = async () => {
    if (!serverOnline) {
      setError('Backend server is offline. Please start the Django server.');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const treeData = await buildTree(dataset);
      onTreeBuilt(treeData);
    } catch (error) {
      console.error('Error building tree:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <h2>Build Decision Tree</h2>
      <div className="form-group">
        <label htmlFor="dataset">Select Dataset:</label>
        <select 
          id="dataset" 
          value={dataset}
          onChange={(e) => setDataset(e.target.value)}
        >
          <option value="iris">Iris Dataset (Classification)</option>
          <option value="wine">Wine Dataset (Classification)</option>
        </select>
      </div>
      
      <div className="dataset-info">
        {dataset === 'iris' ? (
          <p>The Iris dataset contains 3 classes of 50 instances each, where each class refers to a type of iris plant.</p>
        ) : (
          <p>The Wine dataset contains the results of a chemical analysis of wines grown in the same region in Italy.</p>
        )}
      </div>
      
      <button 
        onClick={handleBuildTree} 
        disabled={!serverOnline || loading}
      >
        {loading ? 'Building Decision Tree...' : 'Build Decision Tree'}
      </button>
      
      {error && (
        <div className="error-message">
          <h4>Error:</h4>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};
export default TreeBuilder;