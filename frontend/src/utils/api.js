// utils/api.js - Updated to handle different dataset responses
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// utils/api.js - Add this function
export const getDefaultValues = async (dataset) => {
  try {
    const response = await api.post('/get-defaults/', {
      dataset
    });
    return response.data.defaults;
  } catch (error) {
    console.error('Get defaults failed:', error.message);
    // Return fallback defaults
    if (dataset === 'iris') {
      return {
        'sepal_length_cm': 5.0,
        'sepal_width_cm': 3.5,
        'petal_length_cm': 1.5,
        'petal_width_cm': 0.2
      };
    } else if (dataset === 'wine') {
      return {
        'alcohol': 12.0,
        'malic_acid': 2.0
      };
    }
    return {};
  }
};

// Check server status
export const checkServerStatus = async () => {
  try {
    const response = await api.get('/status/');
    return response.data;
  } catch (error) {
    console.error('Server status check failed:', error.message);
    throw new Error('Server is not responding');
  }
};

// Build decision tree
export const buildTree = async (dataset) => {
  try {
    const response = await api.post('/build-tree/', {
      dataset
    });
    
    // Ensure the response has the expected structure
    const treeData = response.data;
    
    // Add dataset name to the response for display
    treeData.dataset = dataset;
    
    return treeData;
  } catch (error) {
    console.error('Build tree failed:', error.message);
    throw new Error('Failed to build decision tree. Make sure the backend is running.');
  }
};

// Make prediction
export const makePrediction = async (features, featureNames, dataset) => {
  try {
    const response = await api.post('/predict/', {
      features,
      featureNames,
      dataset
    });
    
    return response.data;
  } catch (error) {
    console.error('Prediction failed:', error.message);
    throw new Error('Failed to make prediction. Make sure the backend is running.');
  }
};