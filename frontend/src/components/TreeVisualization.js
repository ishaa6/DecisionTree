import React, { useEffect, useState } from "react";

// Branch component without animation
function Branch({ x1, y1, x2, y2, isActive }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={isActive ? "#4f46e5" : "#d1d5db"}
      strokeWidth={isActive ? 3 : 2}
    />
  );
}

// Node component without animation
function TreeNode({ node, x, y, isActive, isFinal, featureNames, targetNames, problemType }) {
  const isLeaf = !node.left && !node.right;
  const nodeWidth = isLeaf ? 110 : 150;
  const nodeHeight = isLeaf ? 70 : 90;

  // Colors based on activity state
  const colors = isFinal ? 
    { bg: "#dcfce7", border: "#22c55e", text: "#166534" } : 
    isActive ? 
    { bg: "#dbeafe", border: "#3b82f6", text: "#1e40af" } : 
    { bg: "#f9fafb", border: "#e5e7eb", text: "#374151" };

  // Clean feature name by removing underscores and adding spaces
  const cleanFeatureName = (name) => {
    if (!name) return "feature";
    return name.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  };

  // Get the proper feature name with fallback
  const getFeatureName = () => {
    if (!node.feature) return "feature";
    return cleanFeatureName(node.feature);
  };

  // Get the proper class name for leaf nodes
  const getClassName = () => {
    if (!isLeaf || node.value === undefined) return "";
    
    if (problemType === 'regression') {
      return `Value: ${node.value.toFixed(2)}`;
    }
    
    // For classification, get the class name
    if (node.class !== undefined) {
      return targetNames && targetNames[node.class] ? targetNames[node.class] : `Class ${node.class}`;
    }
    
    // Fallback for different tree structures
    if (typeof node.value === 'number') {
      return targetNames && targetNames[node.value] ? targetNames[node.value] : `Class ${node.value}`;
    }
    
    return "Unknown class";
  };

  return (
    <g>
      {/* Node background */}
      <rect
        x={x - nodeWidth / 2}
        y={y - nodeHeight / 2}
        width={nodeWidth}
        height={nodeHeight}
        rx="12"
        fill={colors.bg}
        stroke={colors.border}
        strokeWidth={isFinal ? 3 : isActive ? 2 : 1.5}
      />
      
      {/* Node content */}
      {isLeaf ? (
        <>
          <text
            x={x}
            y={y - 15}
            textAnchor="middle"
            fontSize="14"
            fontFamily="Arial, sans-serif"
            fill={colors.text}
            fontWeight="bold"
          >
            {getClassName()}
          </text>
          <text
            x={x}
            y={y + 5}
            textAnchor="middle"
            fontSize="12"
            fontFamily="Arial, sans-serif"
            fill="#6b7280"
          >
            {node.samples} samples
          </text>
        </>
      ) : (
        <>
          <text
            x={x}
            y={y - 20}
            textAnchor="middle"
            fontSize="13"
            fontFamily="Arial, sans-serif"
            fill={colors.text}
            fontWeight="bold"
          >
            {getFeatureName()}
          </text>
          <text
            x={x}
            y={y + 0}
            textAnchor="middle"
            fontSize="12"
            fontFamily="Arial, sans-serif"
            fill={colors.text}
          >
            ≤ {typeof node.threshold === 'number' ? node.threshold.toFixed(2) : node.threshold}
          </text>
          <text
            x={x}
            y={y + 20}
            textAnchor="middle"
            fontSize="11"
            fontFamily="Arial, sans-serif"
            fill="#6b7280"
          >
            {node.samples} samples
          </text>
        </>
      )}
    </g>
  );
}

// Recursive tree renderer with improved spacing
function renderTree(node, x, y, level, activePath, finalNode, depth, featureNames, targetNames, problemType) {
  if (!node) return [];
  
  // Calculate dynamic spacing based on tree depth
  const verticalSpacing = 160;
  const baseHorizontalSpacing = 220;
  const horizontalSpacing = baseHorizontalSpacing * Math.pow(0.7, Math.min(depth, 4));

  const isActive = activePath.includes(node.id);
  const isFinal = finalNode === node.id;

  const elements = [];

  // Render the current node
  elements.push(
    <TreeNode 
      key={`node-${node.id}`} 
      node={node} 
      x={x} 
      y={y} 
      isActive={isActive} 
      isFinal={isFinal}
      featureNames={featureNames}
      targetNames={targetNames}
      problemType={problemType}
    />
  );

  // Left branch and child
  if (node.left && depth < 10) {
    const leftX = x - horizontalSpacing;
    const leftY = y + verticalSpacing;
    
    elements.push(
      <Branch
        key={`line-left-${node.id}`}
        x1={x}
        y1={y + 45}
        x2={leftX}
        y2={leftY - 45}
        isActive={isActive}
      />
    );
    
    elements.push(
      ...renderTree(
        node.left, leftX, leftY, level + 1, 
        activePath, finalNode, depth + 1, 
        featureNames, targetNames, problemType
      )
    );
  }

  // Right branch and child
  if (node.right && depth < 10) {
    const rightX = x + horizontalSpacing;
    const rightY = y + verticalSpacing;
    
    elements.push(
      <Branch
        key={`line-right-${node.id}`}
        x1={x}
        y1={y + 45}
        x2={rightX}
        y2={rightY - 45}
        isActive={isActive}
      />
    );
    
    elements.push(
      ...renderTree(
        node.right, rightX, rightY, level + 1, 
        activePath, finalNode, depth + 1, 
        featureNames, targetNames, problemType
      )
    );
  }

  return elements;
}

// Format feature names for display
const formatFeatureName = (name) => {
  return name.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
};

// Main Component without animation
export default function TreeVisualization({
  treeData,
  sampleData = null,
}) {
  const [activePath, setActivePath] = useState([]);
  const [finalNode, setFinalNode] = useState(null);

  // Function to find the path through the tree based on sample data
  function getPath(node, sample, path = []) {
    if (!node) return path;
    
    // Add current node to path
    path.push(node.id);
    
    // If it's a leaf node, we're done
    if (!node.left && !node.right) {
      return path;
    }
    
    // Get the feature value from the sample
    const featureValue = sample[node.feature];
    
    // Continue down the appropriate branch
    if (featureValue <= node.threshold) {
      return getPath(node.left, sample, path);
    } else {
      return getPath(node.right, sample, path);
    }
  }

  // Set active path when sample data changes
  useEffect(() => {
    if (treeData && treeData.tree && sampleData) {
      try {
        const path = getPath(treeData.tree, sampleData);
        setActivePath(path);
        setFinalNode(path[path.length - 1]);
      } catch (error) {
        console.error("Error calculating path:", error);
        setActivePath([]);
        setFinalNode(null);
      }
    } else {
      setActivePath([]);
      setFinalNode(null);
    }
  }, [treeData, sampleData]);

  if (!treeData || !treeData.tree) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 border-2 border-dashed border-gray-300 rounded-xl">
        <div className="text-center p-6">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
          <p className="text-lg font-medium text-gray-600">No tree data available</p>
          <p className="text-gray-500 mt-2">Build a decision tree first to see the visualization</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full p-6 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        {sampleData && (
          <div className="text-sm text-gray-500">
            Showing path for current sample
          </div>
        )}
      </div>
      
      <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden bg-gray-50 p-4">
        <svg width="100%" height="100%" viewBox="0 0 1400 1000">
          {renderTree(
            treeData.tree, 
            700, 120, 0, 
            activePath, finalNode, 0, 
            treeData.featureNames, 
            treeData.targetNames,
            treeData.problem_type
          )}
        </svg>
      </div>
      
      {sampleData && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-3">Values:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {Object.entries(sampleData).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200">
                <span className="text-sm font-medium text-gray-700">
                  {formatFeatureName(key)}:
                </span>
                <span className="text-sm font-semibold text-gray-900 ml-2">
                  {typeof value === 'number' ? value.toFixed(4) : value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}