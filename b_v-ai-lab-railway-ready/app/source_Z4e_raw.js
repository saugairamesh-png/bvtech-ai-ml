Z4e(e,t){const r=e[e.length-1]||"target";return(e.length>1?e.slice(0,e.length-1):["feature1","feature2"]).map(a=>`'${a}'`).join(", "),t==="python"?`# ====================================================================
# SMS AI LAB REPORT - PRODUCTION DATA CLEANING & ETL PIPELINE
# LANGUAGE: PYTHON (PANDAS, NUMPY & SCIKIT-LEARN)
# ====================================================================

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.impute import SimpleImputer

def run_data_cleaning_pipeline(csv_path: str):
    print("Starting production data cleaning pipeline...")
    
    # 1. Load Raw Dataset
    df = pd.read_csv(csv_path)
    original_shape = df.shape
    print(f"Loaded raw dataset with shape: {original_shape}")
    
    # 2. De-duplicate rows
    initial_count = len(df)
    df.drop_duplicates(inplace=True)
    duplicate_count = initial_count - len(df)
    if duplicate_count > 0:
        print(f"Purged {duplicate_count} duplicate rows from workspace.")
        
    # 3. Handle Null / Missing Values
    # Categorical Columns: Impute with most frequent value
    categorical_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
    if len(categorical_cols) > 0:
        print(f"Categorical columns detected: {categorical_cols}")
        cat_imputer = SimpleImputer(strategy='most_frequent')
        df[categorical_cols] = cat_imputer.fit_transform(df[categorical_cols])
        
    # Numeric Columns: Impute with column mean
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if len(numeric_cols) > 0:
        print(f"Numeric columns detected: {numeric_cols}")
        num_imputer = SimpleImputer(strategy='mean')
        df[numeric_cols] = num_imputer.fit_transform(df[numeric_cols])
        
    # 4. Outlier Filtering (Z-score approach)
    print("Filtering extreme outliers (Z-score thresholds exceeding 3.0)...")
    for col in numeric_cols:
        if col != '${r}':  # Keep core label pristine
            col_mean = df[col].mean()
            col_std = df[col].std()
            if col_std > 0:
                df = df[np.abs((df[col] - col_mean) / col_std) < 3.0]
                
    filtered_shape = df.shape
    print(f"Outlier processing finished. Pruned {original_shape[0] - filtered_shape[0]} outlier rows.")
    
    # 5. Text / String Normalization (Lowercasing, Whitespace stripping)
    print("Standardizing string casing and whitespace stripping...")
    for col in categorical_cols:
        df[col] = df[col].astype(str).str.strip().str.lower()
        
    # 6. Categorical Variable Label Encoding
    print("Performing categorical label encoding...")
    label_encoders = {}
    for col in categorical_cols:
        if col != '${r}' or df[col].dtype == 'object':
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col])
            label_encoders[col] = le
            
    # 7. Standard Normal Feature Scaling
    features_to_scale = [col for col in numeric_cols if col != '${r}']
    if len(features_to_scale) > 0:
        print(f"Standard scaling numeric features: {features_to_scale}")
        scaler = StandardScaler()
        df[features_to_scale] = scaler.fit_transform(df[features_to_scale])
        
    print(f"ETL Cleaning Complete. Final dataset shape: {df.shape}")
    cleaned_csv_path = "dataset_cleaned.csv"
    df.to_csv(cleaned_csv_path, index=False)
    print(f"Successfully exported clean structured CSV to: {cleaned_csv_path}")
    return df

if __name__ == "__main__":
    run_data_cleaning_pipeline("dataset.csv")
`:`/**
 * ====================================================================
 * SMS AI LAB REPORT - PRODUCTION DATA CLEANING & ETL PIPELINE
 * LANGUAGE: JAVASCRIPT / TYPESCRIPT
 * ====================================================================
 */

interface Row {
  [key: string]: any;
}

export function cleanCSVDataset(rawData: Row[]): Row[] {
  console.log(\`Initializing data cleaning pipeline for \${rawData.length} rows...\`);
  
  if (rawData.length === 0) return [];

  // 1. Drop Duplicate rows
  const uniqueRows: Row[] = [];
  const seenEntries = new Set<string>();
  
  for (const row of rawData) {
    const stringified = JSON.stringify(row);
    if (!seenEntries.has(stringified)) {
      seenEntries.add(stringified);
      uniqueRows.push({ ...row });
    }
  }
  console.log(\`De-duplication completed. Removed \${rawData.length - uniqueRows.length} duplicates.\`);

  // 2. Identify Column Datatypes
  const columns = Object.keys(uniqueRows[0] || {});
  const numericColumns: string[] = [];
  const textColumns: string[] = [];
  
  columns.forEach(col => {
    const nonNullSample = uniqueRows.find(r => r[col] !== undefined && r[col] !== null)?.[col];
    if (typeof nonNullSample === 'number' || !isNaN(Number(nonNullSample))) {
      numericColumns.push(col);
    } else {
      textColumns.push(col);
    }
  });

  // Calculate means for empty numerical field imputation
  const numericMeans: Record<string, number> = {};
  numericColumns.forEach(col => {
    let sum = 0;
    let count = 0;
    uniqueRows.forEach(row => {
      const value = Number(row[col]);
      if (!isNaN(value)) {
        sum += value;
        count++;
      }
    });
    numericMeans[col] = count > 0 ? sum / count : 0;
  });

  // 3. Impute, Clean, and Formulate Structured Return JSON
  const cleanedData = uniqueRows.map(row => {
    const cleanedRow: Row = {};
    
    // Process Numerical Columns
    numericColumns.forEach(col => {
      const originalValue = row[col];
      if (originalValue === undefined || originalValue === null || isNaN(Number(originalValue))) {
        cleanedRow[col] = numericMeans[col]; // Mean Imputation
      } else {
        cleanedRow[col] = Number(originalValue);
      }
    });

    // Process Textual Columns
    textColumns.forEach(col => {
      const originalValue = row[col];
      if (originalValue === undefined || originalValue === null) {
        cleanedRow[col] = "missing_value";
      } else {
        cleanedRow[col] = String(originalValue).trim().toLowerCase(); // Normalize string spacing and capitals
      }
    });

    return cleanedRow;
  });

  console.log(\`Data cleaning success. Compiled \${cleanedData.length} fully structured rows.\`);
  return cleanedData;
}
`}function 