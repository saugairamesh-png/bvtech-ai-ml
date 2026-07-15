import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // 1. API: List Cloud Datasets Catalog
  app.get("/api/cloud-datasets", (req, res) => {
    res.json({
      status: "success",
      datasets: [
        {
          id: "diabetes",
          name: "pima_indians_diabetes.csv",
          description: "Pima Indians Diabetes healthcare diagnostic criteria database.",
          features: ["pregnancies", "glucose", "blood_pressure", "skin_thickness", "insulin", "bmi", "pedigree", "age", "outcome"],
          rowCount: 768,
          type: "classification",
        },
        {
          id: "boston",
          name: "boston_housing_regression.csv",
          description: "Boston suburban residential valuation indicator records.",
          features: ["crime_rate", "rooms_count", "age_of_house", "distance_to_center", "tax_rate", "median_value"],
          rowCount: 506,
          type: "regression",
        },
        {
          id: "iris",
          name: "iris_flower_species.csv",
          description: "Classic Fisher's Iris biological flower specimens taxonomy.",
          features: ["sepal_length", "sepal_width", "petal_length", "petal_width", "species"],
          rowCount: 150,
          type: "classification",
        },
        {
          id: "mnist",
          name: "mnist_handwritten_digits.json",
          description: "MNIST Database of 8x8 grayscale handwritten digit tensors.",
          features: ["pixel_density", "contrast_ratio", "symmetry_x", "symmetry_y", "digit_class"],
          rowCount: 100,
          type: "classification",
        },
        {
          id: "cifar10",
          name: "cifar10_natural_objects.json",
          description: "CIFAR-10 Database of 8x8 color images across natural object classes.",
          features: ["red_mean", "green_mean", "blue_mean", "edge_density", "entropy", "object_class"],
          rowCount: 100,
          type: "classification",
        },
      ],
    });
  });

  // 2. API: Pull Individual Dataset Rows (Generates high fidelity structured records)
  app.get("/api/cloud-datasets/:id", (req, res) => {
    const { id } = req.params;

    if (id === "diabetes") {
      const mockDiabetes = Array.from({ length: 120 }).map((_, idx) => ({
        pregnancies: Math.floor(Math.random() * 8),
        glucose: Math.floor(85 + Math.random() * 110),
        blood_pressure: Math.floor(60 + Math.random() * 38),
        skin_thickness: Math.floor(10 + Math.random() * 40),
        insulin: Math.floor(15 + Math.random() * 250),
        bmi: parseFloat((18.5 + Math.random() * 20.0).toFixed(1)),
        pedigree: parseFloat((0.1 + Math.random() * 1.8).toFixed(3)),
        age: Math.floor(21 + Math.random() * 45),
        outcome: idx % 3 === 0 ? 1 : 0,
      }));
      return res.json({ status: "success", data: mockDiabetes });
    }

    if (id === "boston") {
      const mockBoston = Array.from({ length: 150 }).map(() => ({
        crime_rate: parseFloat((0.005 + Math.random() * 5.0).toFixed(4)),
        rooms_count: parseFloat((4.5 + Math.random() * 3.5).toFixed(2)),
        age_of_house: parseFloat((15.0 + Math.random() * 80.0).toFixed(1)),
        distance_to_center: parseFloat((1.1 + Math.random() * 8.0).toFixed(2)),
        tax_rate: Math.floor(200 + Math.random() * 450),
        median_value: parseFloat((12.0 + Math.random() * 38.0).toFixed(1)),
      }));
      return res.json({ status: "success", data: mockBoston });
    }

    if (id === "iris") {
      const mockIris = Array.from({ length: 150 }).map((_, idx) => ({
        sepal_length: parseFloat((4.3 + Math.random() * 3.2).toFixed(1)),
        sepal_width: parseFloat((2.0 + Math.random() * 2.4).toFixed(1)),
        petal_length: parseFloat((1.0 + Math.random() * 5.9).toFixed(1)),
        petal_width: parseFloat((0.1 + Math.random() * 2.4).toFixed(1)),
        species: ["setosa", "versicolor", "virginica"][idx % 3],
      }));
      return res.json({ status: "success", data: mockIris });
    }

    if (id === "mnist") {
      const mockMNIST = Array.from({ length: 100 }).map((_, idx) => {
        const digit = idx % 10;
        const pixels = Array(64).fill(0);
        
        // Render stylized 8x8 handwritten patterns for digits 0-9
        if (digit === 0) {
          [10, 11, 12, 13, 17, 22, 25, 30, 33, 38, 41, 46, 50, 51, 52, 53].forEach(p => pixels[p] = 255);
        } else if (digit === 1) {
          [3, 11, 19, 27, 35, 43, 51, 59].forEach(p => pixels[p] = 255);
        } else if (digit === 2) {
          [9, 10, 11, 12, 21, 28, 35, 42, 49, 50, 51, 52, 53].forEach(p => pixels[p] = 255);
        } else if (digit === 3) {
          [10, 11, 12, 21, 28, 29, 30, 37, 44, 50, 51, 52].forEach(p => pixels[p] = 255);
        } else if (digit === 4) {
          [10, 18, 26, 34, 35, 36, 37, 38, 21, 29, 45, 53].forEach(p => pixels[p] = 255);
        } else if (digit === 5) {
          [10, 11, 12, 13, 18, 26, 27, 28, 29, 37, 45, 50, 51, 52].forEach(p => pixels[p] = 255);
        } else if (digit === 6) {
          [10, 11, 12, 18, 26, 27, 28, 29, 34, 42, 37, 45, 50, 51, 52].forEach(p => pixels[p] = 255);
        } else if (digit === 7) {
          [9, 10, 11, 12, 13, 21, 28, 35, 42, 49, 57].forEach(p => pixels[p] = 255);
        } else if (digit === 8) {
          [10, 11, 12, 18, 21, 26, 27, 28, 29, 34, 37, 42, 45, 50, 51, 52].forEach(p => pixels[p] = 255);
        } else if (digit === 9) {
          [10, 11, 12, 18, 21, 26, 27, 28, 29, 37, 45, 53].forEach(p => pixels[p] = 255);
        }

        // Noise injection for natural digit variation
        for (let i = 0; i < 64; i++) {
          if (pixels[i] === 0) {
            pixels[i] = Math.floor(Math.random() * 30);
          } else {
            pixels[i] = Math.max(50, Math.min(255, pixels[i] - Math.floor(Math.random() * 40)));
          }
        }

        return {
          pixel_density: parseFloat((0.15 + (pixels.filter(p => p > 100).length / 64) * 0.7).toFixed(3)),
          contrast_ratio: parseFloat((0.6 + Math.random() * 0.4).toFixed(3)),
          symmetry_x: parseFloat((0.4 + Math.random() * 0.5).toFixed(3)),
          symmetry_y: parseFloat((0.4 + Math.random() * 0.5).toFixed(3)),
          digit_class: digit,
          pixels: pixels.join(","),
        };
      });
      return res.json({ status: "success", data: mockMNIST });
    }

    if (id === "cifar10") {
      const classes = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"];
      const mockCIFAR = Array.from({ length: 100 }).map((_, idx) => {
        const objClass = classes[idx % 10];
        const rgbPixels = Array.from({ length: 64 }).map(() => {
          let r = 80 + Math.random() * 120;
          let g = 80 + Math.random() * 120;
          let b = 80 + Math.random() * 120;
          
          if (objClass === "airplane" || objClass === "ship") {
            b = Math.min(255, b + 60);
            r = Math.max(20, r - 40);
          } else if (objClass === "frog" || objClass === "deer") {
            g = Math.min(255, g + 60);
            b = Math.max(20, b - 45);
          } else if (objClass === "cat" || objClass === "dog") {
            r = Math.min(255, r + 45);
            g = Math.min(255, g + 15);
            b = Math.max(20, b - 35);
          }
          return `${Math.floor(r)},${Math.floor(g)},${Math.floor(b)}`;
        });

        return {
          red_mean: parseFloat((90 + Math.random() * 70).toFixed(2)),
          green_mean: parseFloat((90 + Math.random() * 70).toFixed(2)),
          blue_mean: parseFloat((90 + Math.random() * 70).toFixed(2)),
          edge_density: parseFloat((0.2 + Math.random() * 0.6).toFixed(3)),
          entropy: parseFloat((4.0 + Math.random() * 3.5).toFixed(2)),
          object_class: objClass,
          rgb_pixels: rgbPixels.join(";"),
        };
      });
      return res.json({ status: "success", data: mockCIFAR });
    }

    res.status(404).json({ status: "error", message: `Dataset preset with id "${id}" not found.` });
  });

  // 3. API: Proxy fetcher to bypass remote CORS restrictions safely
  app.get("/api/fetch-external-csv", async (req, res) => {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      return res.status(400).json({ status: "error", error: "Missing or invalid url query parameter." });
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Remote node replied with HTTP ${response.status}`);
      }
      const rawText = await response.text();
      res.json({ status: "success", rawText });
    } catch (err: any) {
      console.error("External CSV fetch proxy failure: ", err);
      res.status(502).json({ status: "error", error: `Failed to download external dataset: ${err.message}` });
    }
  });

  // 3b. API: Proxy fetcher for generic JSON/REST API endpoints to bypass CORS safely
  app.get("/api/fetch-external-json", async (req, res) => {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      return res.status(400).json({ status: "error", error: "Missing or invalid url query parameter." });
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Remote REST API replied with HTTP ${response.status}`);
      }
      const data = await response.json();
      res.json({ status: "success", data });
    } catch (err: any) {
      console.error("External JSON fetch proxy failure: ", err);
      res.status(502).json({ status: "error", error: `Failed to download external JSON: ${err.message}` });
    }
  });

  // 4. API: Cybernetic AI chat connector using Gemini 3.5 series model (incorporating lazy-initialization)
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ status: "error", error: "Message content is required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Graceful local intelligence responder if GEMINI_API_KEY is not configured
      return res.json({
        status: "success",
        response: `[Local Fallback Mode] I received your prompt: "${message}". Please note: No GEMINI_API_KEY is currently set in your workspace secrets. To unlock full LLM generation, append GEMINI_API_KEY in Settings > Secrets.`,
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction:
            "You are the cybernetic SMS AI Lab Assistant. Guide the engineer through compiling machine learning schemas, cleaning dataset features with Pandas, choosing SVM, random forest, or PyTorch neural networks, and reading ROC projection plots. Reply styled with structured, space-aligned lists or scannable paragraphs inside 3-4 sentence bounds.",
        },
      });

      const generatedText = response.text || "I was unable to formulate a response sequence. Please retry.";
      res.json({ status: "success", response: generatedText });
    } catch (err: any) {
      console.error("Gemini model execution failure: ", err);
      res.json({
        status: "success",
        response: `[Offline System Protocol] System caught error during neural inference: ${err.message}. Ensure valid API credentials in the Secrets panel.`,
      });
    }
  });

  // 4b. API: Strategic Business Intelligence Agent utilizing Gemini 3.5 series model
  app.post("/api/analyze-business", async (req, res) => {
    const { datasetName, rowCount, columns, metrics, modelName, taskType, question, businessDomain, aiModel } = req.body;

    if (!question || typeof question !== "string") {
      return res.status(400).json({ status: "error", error: "A business question is required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Determine response based on chosen or detected business domain
      const domainLower = (businessDomain || "").toLowerCase();
      let localResponse = "";

      if (domainLower.includes("health") || domainLower.includes("clinic") || domainLower.includes("biotech") || domainLower.includes("patient") || (datasetName && datasetName.includes("diabetes"))) {
        localResponse = `### 🩺 Healthcare Diagnostics & Operational Strategic Playbook
1. **Reduce Patient Readmission Overhead (ROI Target: -18% cost reduction)**
   - **Operational Pivot**: Integrate real-time diagnostic flags on key parameters like **Glucose** and **BMI**. Patient instances with Glucose > 140 and BMI > 30 should trigger proactive nurse practitioner follow-up within 48 hours of discharge.
   - **Prevention Focus**: Deploy automatic SMS warning triggers for patients identified in the high-probability class to book secondary diagnostics early, preventing emergency readmissions.

2. **Resource Allocation Optimizer**
   - **Immediate Action**: Reallocate 15% of reactive critical care budgets into outpatient blood pressure and dietary monitoring clinics.
   - **Risk Mitigation**: Standardize input sanitation to eliminate zero-value metrics on Skin Thickness or Insulin, lowering diagnostic error by 12%.`;
      } else if (domainLower.includes("real estate") || domainLower.includes("property") || domainLower.includes("housing") || (datasetName && datasetName.includes("boston"))) {
        localResponse = `### 🏢 Real Estate Portfolio Optimization & Investment Strategy
1. **Maximize Suburban Property Valuations (ROI Target: +12% Net Asset Value)**
   - **Operational Pivot**: Use the model's high sensitivity to **rooms_count** and **distance_to_center** to filter undervalued listings. Prioritize acquisitions with rooms_count > 6.0 located within a 3-mile distance to business centers.
   - **Re-Targeting Outreach**: Optimize the sales funnel by tailoring marketing packages specifically to demographic groups interested in high rooms ratio properties.

2. **Tax Rate & Pricing Risk Mitigation**
   - **Immediate Action**: Filter properties in high-tax rate districts. Hedging is recommended where tax rates exceed 400.
   - **Strategic Planning**: Implement predictive pricing tools in real-estate agents' tablets to lock in deals before seasonal demand spikes.`;
      } else if (domainLower.includes("agriculture") || domainLower.includes("farming") || domainLower.includes("botanical") || domainLower.includes("flower") || (datasetName && (datasetName.includes("iris") || datasetName.includes("flower")))) {
        localResponse = `### 🌾 Agricultural Supply Chain & Botanical Taxonomy Yield Playbook
1. **Species-Driven Quality Control (ROI Target: +15% operational throughput)**
   - **Operational Pivot**: Deploy this model directly to automated sorting trays using cameras to classify species in real-time. This eliminates manual taxonomist bottlenecks.
   - **Supply Chain Routing**: Route premium species to high-margin export partners immediately, while general-grade species are routed to bulk processors to maximize shelf life.

2. **Pest and Soil Risk Mitigation**
   - **Immediate Action**: Set up moisture sensors on greenhouses reporting high petal length and width features to ensure optimal nitrogen saturation.
   - **Future Strategy**: Automate botanical species verification to prevent fake seed fraud during procurement.`;
      } else if (domainLower.includes("mail") || domainLower.includes("character") || domainLower.includes("finance") || domainLower.includes("banking") || domainLower.includes("accounting") || (datasetName && (datasetName.includes("mnist") || datasetName.includes("digit")))) {
        localResponse = `### 📬 Automated Mail Sorting & Financial Check Character Recognition Strategy
1. **OCR Automation Streamlining (ROI Target: -40% manual data entry costs)**
   - **Operational Pivot**: Automatically route digits processed with confidence above 95% straight to billing engines, sending only the low-confidence 5% to human operators for quick verification.
   - **Throughput Gains**: Speed up invoice classification from days to seconds, allowing immediate cash-flow validation.

2. **Error Control and Auditing**
   - **Immediate Action**: Deploy a double-pass validation filter on digits 3, 5, and 8, which exhibit high symmetry overlapping rates and generate the most billing mistakes.
   - **Infrastructure Roadmap**: Integrate check image pre-processing with high contrast ratios before model inference.`;
      } else if (domainLower.includes("ecommerce") || domainLower.includes("retail") || domainLower.includes("warehouse") || domainLower.includes("logistics") || domainLower.includes("shipping") || (datasetName && (datasetName.includes("cifar") || datasetName.includes("object")))) {
        localResponse = `### 📦 Visual E-Commerce Search & Warehouse Inventory Sorting Strategy
1. **Autonomous Asset Classification (ROI Target: +25% inventory turn speed)**
   - **Operational Pivot**: Implement model tagging on product image intake to instantly categorize goods as "airplane", "automobile", "ship", etc., into warehouse locations.
   - **Visual Search Marketing**: Allow customers to upload custom images to match exact categories, reducing search drop-off rate by 20%.

2. **Logistics Optimization**
   - **Immediate Action**: Standardize edge density values to filter out low-contrast, blurry pictures from vendors before processing.
   - **Strategic Planning**: Leverage object boundary coordinates to index and optimize box space usage on cargo trucks.`;
      } else {
        // Dynamic custom domain or custom dataset fallback
        const targetDomain = businessDomain || "General Operations & Profitability";
        const mainCols = columns && columns.length > 0 ? columns.slice(0, 3).join(", ") : "primary columns";
        localResponse = `### 📊 Operational Strategic Playbook for ${targetDomain}
1. **Metric-Driven Growth Execution (ROI Target: +15% operational efficiency)**
   - **Operational Pivot**: Align operational staff to monitor highly influential parameters: **${mainCols}**. Standardizing data capture for these variables reduces processing variance.
   - **Frontline Deployment**: Wrap the "${modelName}" model as a lightweight decision-support API to help field staff make data-informed actions on the spot.

2. **Predictive Performance Leverages**
   - **Immediate Action**: Run periodic batch inferences using the current model to predict trends and pre-purchase required raw materials before prices rise.
   - **Risk Mitigation**: Clean missing values on key variables at the intake stage, preventing prediction bias.`;
      }

      const chosenModelName = aiModel || "gemini-3.5-flash";
      localResponse += `\n\n*Note: Simulated analysis configured to run on model: **${chosenModelName}**. To receive fully-dynamic, interactive strategic recommendations powered directly by the live Gemini LLM, please configure your GEMINI_API_KEY in the application Settings under Secrets.*`;

      return res.json({
        status: "success",
        response: localResponse,
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const metricsSummary = Object.entries(metrics || {})
        .map(([k, v]) => `${k}: ${typeof v === 'number' ? v.toFixed(4) : v}`)
        .join(", ");

      const systemPrompt = `You are the Elite AI Business Growth Strategist and operational data consultant. Your goal is to analyze the user's dataset features, model evaluation metrics, and business context, then deliver sharp, actionable strategic recommendations to improve their business.

Target Business Sector / Industry Domain: ${businessDomain || "General Operations & Profitability"}

Dataset details:
- Name: ${datasetName}
- Row count: ${rowCount}
- Features: ${columns ? columns.join(", ") : "N/A"}
- Task Type: ${taskType}
- Model trained: ${modelName}
- Model Performance Metrics: ${metricsSummary}

Deliver your analysis structured in professional markdown:
1. Speak with highly professional, strategic consultant composure.
2. Outline a clear "Operational ROI Playbook" tailored directly to the business context of this dataset (e.g., healthcare cost reduction, real estate asset maximization, inventory automation, or custom business optimization).
3. Provide concrete action items (Immediate 30-day actions, and Medium-term 90-day actions).
4. Be direct, mathematically backed, and highlight how to utilize the trained model "${modelName}" (with its metrics of ${metricsSummary}) to improve operations and drive business value.
5. Keep sections crisp, scannable, and highly practical. Avoid generic marketing fluff. Ensure the advice is deeply tied to the actual dataset parameters.`;

      const chosenModel = aiModel || "gemini-3.5-flash";
      const response = await ai.models.generateContent({
        model: chosenModel,
        contents: question,
        config: {
          systemInstruction: systemPrompt,
        },
      });

      const generatedText = response.text || "Unable to formulate a strategic advice. Please retry.";
      res.json({ status: "success", response: generatedText });
    } catch (err: any) {
      console.error("Gemini Business Agent execution failure: ", err);
      res.json({
        status: "success",
        response: `[Offline Strategic Protocol] Caught an error during business strategy inference: ${err.message}. Ensure valid API credentials in the Secrets panel.`,
      });
    }
  });

  // Vite middleware integration for production vs development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server boots cleanly on http://localhost:${PORT}`);
  });
}

startServer();
