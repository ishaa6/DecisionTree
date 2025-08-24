import pandas as pd
import numpy as np
from sklearn.datasets import load_iris, load_wine, load_breast_cancer, load_diabetes, fetch_california_housing, load_digits
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor, export_text
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split

def get_sample_data(dataset_name):
    """Load sample dataset"""
    try:
        if dataset_name == 'iris':
            data = load_iris()
            feature_names = [name.replace(' ', '_').lower() for name in data.feature_names]
            target_names = list(data.target_names)
            problem_type = 'classification'
            
        elif dataset_name == 'wine':
            data = load_wine()
            feature_names = [name.replace(' ', '_').lower() for name in data.feature_names]
            target_names = list(data.target_names)
            problem_type = 'classification'
            
        elif dataset_name == 'breast_cancer':
            data = load_breast_cancer()
            feature_names = [name.replace(' ', '_').replace('_mean', '').lower() for name in data.feature_names]
            target_names = ['malignant', 'benign']
            problem_type = 'classification'
            
        elif dataset_name == 'digits':
            data = load_digits()
            feature_names = [f'pixel_{i}' for i in range(data.data.shape[1])]
            target_names = [str(i) for i in range(10)]
            problem_type = 'classification'
            
        elif dataset_name == 'diabetes':
            data = load_diabetes()
            feature_names = [
                'age', 'sex', 'bmi', 'bp', 
                's1_tc', 's2_ldl', 's3_hdl', 
                's4_tch', 's5_ltg', 's6_glu'
            ]
            target_names = ['progression']  # Regression target
            problem_type = 'regression'
            
        elif dataset_name == 'california_housing':
            data = fetch_california_housing()
            feature_names = [
                'med_inc', 'house_age', 'avg_rooms', 
                'avg_bedrms', 'population', 'avg_occupancy', 
                'latitude', 'longitude'
            ]
            target_names = ['med_house_value']
            problem_type = 'regression'
            
        elif dataset_name == 'titanic':
            # Load Titanic dataset from a URL
            url = "https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv"
            df = pd.read_csv(url)
            
            # Preprocess the data
            df = df[['Survived', 'Pclass', 'Sex', 'Age', 'SibSp', 'Parch', 'Fare', 'Embarked']].dropna()
            df['Sex'] = df['Sex'].map({'male': 0, 'female': 1})
            df['Embarked'] = df['Embarked'].map({'C': 0, 'Q': 1, 'S': 2})
            
            feature_names = ['pclass', 'sex', 'age', 'sibsp', 'parch', 'fare', 'embarked']
            target_names = ['died', 'survived']
            problem_type = 'classification'
            
            return {
                'feature_names': feature_names,
                'target_names': target_names,
                'data': df.drop('Survived', axis=1).values.tolist(),
                'target': df['Survived'].values.tolist(),
                'problem_type': problem_type
            }
            
        else:
            raise ValueError(f"Unknown dataset: {dataset_name}")
        
        return {
            'feature_names': feature_names,
            'target_names': target_names,
            'data': data.data.tolist(),
            'target': data.target.tolist(),
            'problem_type': problem_type
        }
    except Exception as e:
        print(f"Error loading dataset {dataset_name}: {str(e)}")
        raise

def build_decision_tree(X, y, max_depth=3, min_samples_leaf=2, problem_type='classification'):
    """Build and return a decision tree classifier or regressor"""
    try:
        if problem_type == 'classification':
            clf = DecisionTreeClassifier(
                max_depth=max_depth,
                min_samples_leaf=min_samples_leaf,
                random_state=42
            )
        else:  # regression
            clf = DecisionTreeRegressor(
                max_depth=max_depth,
                min_samples_leaf=min_samples_leaf,
                random_state=42
            )
            
        clf.fit(X, y)
        return clf
    except Exception as e:
        print(f"Error building decision tree: {str(e)}")
        raise

def tree_to_json(tree, feature_names, problem_type='classification'):
    """Convert sklearn tree to JSON representation"""
    try:
        tree_ = tree.tree_
        
        def recurse(node, depth=0):
            if tree_.feature[node] != -2:  # Not a leaf node
                feature_index = tree_.feature[node]
                if feature_index < len(feature_names):
                    feature_name = feature_names[feature_index]
                else:
                    feature_name = f"feature_{feature_index}"
                
                return {
                    'id': node,
                    'type': 'decision',
                    'feature': feature_name,
                    'threshold': float(tree_.threshold[node]),
                    'left': recurse(tree_.children_left[node], depth + 1),
                    'right': recurse(tree_.children_right[node], depth + 1),
                    'samples': int(tree_.n_node_samples[node]),
                    'impurity': float(tree_.impurity[node])
                }
            else:  # Leaf node
                if problem_type == 'classification':
                    return {
                        'id': node,
                        'type': 'leaf',
                        'value': tree_.value[node].tolist()[0],
                        'class': int(np.argmax(tree_.value[node])),
                        'samples': int(tree_.n_node_samples[node]),
                        'impurity': float(tree_.impurity[node])
                    }
                else:  # regression
                    return {
                        'id': node,
                        'type': 'leaf',
                        'value': float(tree_.value[node][0][0]),
                        'samples': int(tree_.n_node_samples[node]),
                        'impurity': float(tree_.impurity[node]),
                        'mse': float(np.var(tree_.value[node]))
                    }
        
        return recurse(0)
    except Exception as e:
        print(f"Error converting tree to JSON: {str(e)}")
        raise

def predict_with_tree(tree, features, feature_names, problem_type='classification'):
    """Make a prediction using the decision tree"""
    try:
        # Convert features to the correct order based on feature_names
        ordered_features = []
        for name in feature_names:
            # Handle different feature name formats
            clean_name = name.replace(' ', '_').lower()
            if clean_name in features:
                ordered_features.append(float(features[clean_name]))
            elif name in features:
                ordered_features.append(float(features[name]))
            else:
                # Try to find a matching feature name
                found = False
                for key in features.keys():
                    if key.replace(' ', '_').lower() == clean_name:
                        ordered_features.append(float(features[key]))
                        found = True
                        break
                if not found:
                    ordered_features.append(0.0)  # Default value if feature missing
        
        if problem_type == 'classification':
            prediction = tree.predict([ordered_features])[0]
            probabilities = tree.predict_proba([ordered_features])[0]
            
            return {
                'prediction': int(prediction),
                'probabilities': probabilities.tolist(),
                'class_name': str(prediction)  # Will be mapped to actual name in frontend
            }
        else:  # regression
            prediction = tree.predict([ordered_features])[0]
            
            return {
                'prediction': float(prediction),
                'probabilities': [1.0],  # Not applicable for regression
                'value': float(prediction)
            }
            
    except Exception as e:
        print(f"Error making prediction: {str(e)}")
        raise

# Sample data for each dataset to use in the prediction form
def get_default_values(dataset_name):
    """Return default values for each dataset to pre-fill the prediction form"""
    if dataset_name == 'iris':
        return {
            'sepal_length_cm': 5.0,
            'sepal_width_cm': 3.5,
            'petal_length_cm': 1.5,
            'petal_width_cm': 0.2
        }
    elif dataset_name == 'wine':
        return {
            'alcohol': 12.0,
            'malic_acid': 2.0,
            'ash': 2.5,
            'alcalinity_of_ash': 18.0,
            'magnesium': 95.0,
            'total_phenols': 2.5,
            'flavanoids': 2.0,
            'nonflavanoid_phenols': 0.3,
            'proanthocyanins': 1.5,
            'color_intensity': 4.0,
            'hue': 1.0,
            'od280_od315_of_diluted_wines': 2.5,
            'proline': 800.0
        }
    elif dataset_name == 'breast_cancer':
        return {
            'radius': 15.0,
            'texture': 20.0,
            'perimeter': 100.0,
            'area': 700.0,
            'smoothness': 0.1,
            'compactness': 0.15,
            'concavity': 0.1,
            'concave_points': 0.05,
            'symmetry': 0.2,
            'fractal_dimension': 0.06
        }
    elif dataset_name == 'digits':
        # For digits, we typically use images, but we'll provide some default values
        return {f'pixel_{i}': 5.0 for i in range(10)}  # Just a subset
    elif dataset_name == 'diabetes':
        return {
            'age': 50.0,
            'sex': 1.0,
            'bmi': 25.0,
            'bp': 80.0,
            's1_tc': 200.0,
            's2_ldl': 120.0,
            's3_hdl': 50.0,
            's4_tch': 4.0,
            's5_ltg': 4.5,
            's6_glu': 100.0
        }
    elif dataset_name == 'california_housing':
        return {
            'med_inc': 3.0,
            'house_age': 25.0,
            'avg_rooms': 5.0,
            'avg_bedrms': 1.0,
            'population': 1000.0,
            'avg_occupancy': 3.0,
            'latitude': 35.0,
            'longitude': -120.0
        }
    elif dataset_name == 'titanic':
        return {
            'pclass': 2.0,
            'sex': 1.0,  # 1 = female, 0 = male
            'age': 30.0,
            'sibsp': 0.0,  # siblings/spouses
            'parch': 0.0,  # parents/children
            'fare': 30.0,
            'embarked': 1.0  # 0 = C, 1 = Q, 2 = S
        }
    else:
        return {}