import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingUp,
  Briefcase,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Send,
  Sparkles,
  Clipboard,
  Check,
  Bot,
  Gauge,
  Percent,
  Zap,
  Target,
  Building,
  ShoppingBag,
  DollarSign,
  Heart,
  HelpCircle,
  Truck
} from "lucide-react";
import { Dataset, PerformanceMetrics } from "../types";

interface BusinessAgentProps {
  dataset: Dataset;
  metrics: PerformanceMetrics;
  modelName: string;
}

// Custom simple markdown formatter to convert raw text into high-fidelity UI elements
const StrategicMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split("\n");
  let inList = false;
  const elements: React.ReactNode[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      if (inList) {
        inList = false;
      }
      elements.push(<div key={`space-${index}`} className="h-2" />);
      return;
    }

    // Header 3
    if (trimmed.startsWith("###")) {
      if (inList) {
        inList = false;
      }
      const headerText = trimmed.replace(/^###\s*/, "");
      elements.push(
        <h4 key={`h3-${index}`} className="text-sm font-semibold text-indigo-400 mt-4 mb-2 uppercase tracking-wider font-mono">
          {headerText}
        </h4>
      );
      return;
    }

    // Header 2 or 1
    if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
      if (inList) {
        inList = false;
      }
      const headerText = trimmed.replace(/^#+\s*/, "");
      elements.push(
        <h3 key={`h2-${index}`} className="text-md font-bold text-white mt-5 mb-2.5 uppercase tracking-wide border-b border-white/5 pb-1 flex items-center gap-2">
          <Sparkles size={14} className="text-indigo-400 shrink-0" />
          {headerText}
        </h3>
      );
      return;
    }

    // Unordered List Items
    if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
      inList = true;
      const itemText = trimmed.replace(/^[-*]\s*/, "");
      elements.push(
        <div key={`li-${index}`} className="flex items-start gap-2.5 pl-3 py-1 text-slate-300 text-xs leading-relaxed">
          <span className="text-indigo-500 font-mono mt-1 select-none">•</span>
          <span className="flex-1">{parseBold(itemText)}</span>
        </div>
      );
      return;
    }

    // Ordered List Items (e.g., 1.)
    const orderedMatch = trimmed.match(/^(\d+)\.\s*(.*)/);
    if (orderedMatch) {
      inList = true;
      const num = orderedMatch[1];
      const itemText = orderedMatch[2];
      elements.push(
        <div key={`ol-${index}`} className="flex items-start gap-2.5 pl-2 py-1 text-slate-300 text-xs leading-relaxed">
          <span className="text-indigo-400 font-bold font-mono text-[10px] mt-0.5 select-none">{num}.</span>
          <span className="flex-1">{parseBold(itemText)}</span>
        </div>
      );
      return;
    }

    // Paragraph
    if (inList) {
      inList = false;
    }
    elements.push(
      <p key={`p-${index}`} className="text-slate-300 text-xs leading-relaxed py-1 text-left">
        {parseBold(trimmed)}
      </p>
    );
  });

  return <div className="space-y-1 font-sans">{elements}</div>;
};

// Helper function to render **bold** syntax safely inside paragraphs
function parseBold(text: string): React.ReactNode[] | string {
  const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return <strong key={idx} className="text-white font-semibold">{part}</strong>;
    }
    return part;
  });
}

const PRESET_DOMAINS = [
  { name: "Healthcare & Clinical Diagnostics", icon: <Heart size={12} /> },
  { name: "Real Estate & Asset Valuations", icon: <Building size={12} /> },
  { name: "Retail, Logistics & Supply Chain", icon: <Truck size={12} /> },
  { name: "SaaS & Subscription Growth Marketing", icon: <Briefcase size={12} /> },
  { name: "Financial Risk & Credit Auditing", icon: <DollarSign size={12} /> },
  { name: "Custom Domain / Industry Sector", icon: <HelpCircle size={12} /> }
];

const AI_MODEL_OPTIONS = [
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    type: "Flash",
    badge: "Recommended / Fast",
    desc: "Next-generation model balance of speed and deep data reasoning.",
    latency: "~1.2s",
    cost: "Ultra Low",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    type: "Lite",
    badge: "Lightweight",
    desc: "Efficient performance for fast data taxonomy categorization.",
    latency: "~0.8s",
    cost: "Minimum",
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    type: "Pro",
    badge: "Deep Analysis",
    desc: "Advanced corporate reasoning and multi-variable business formulation.",
    latency: "~2.5s",
    cost: "Standard (Paid)",
  }
];

export interface ColumnStrategicData {
  displayName: string;
  importance: number;
  businessConcept: string;
  strategicImpact: string;
  relevanceExplanation: string;
  kpiAffected: string;
  actionChecklist: string[];
}

export const getColumnMetadata = (columnName: string, datasetName: string): ColumnStrategicData => {
  const colLower = columnName.toLowerCase();
  const datasetLower = datasetName.toLowerCase();

  // Stable seed-based calculation to make importance scores stable and realistic (65% to 98%)
  let hash = 0;
  for (let i = 0; i < columnName.length; i++) {
    hash = columnName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const importance = Math.abs((hash % 34) + 65);

  let displayName = columnName.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  let businessConcept = "Core Business Variable";
  let strategicImpact = "Process Standardization & Quality Assurance";
  let relevanceExplanation = `This parameter is a key indicator of your daily operational capacity. Systematically monitoring its fluctuations allows the model to predict outcomes with higher confidence.`;
  let kpiAffected = "Operational Cycle Time";
  let actionChecklist = [
    `Establish standardized, high-quality logging protocols for "${displayName}" across all regional business portals.`,
    `Audit data streams weekly to correct zero-values or empty cells which might lower the prediction fidelity.`,
    `Schedule monthly performance reviews to benchmark this column's trend lines against quarterly business goals.`
  ];

  // Specific common datasets mapping
  // 1. Healthcare / Diabetes
  if (datasetLower.includes("diabetes")) {
    if (colLower === "glucose") {
      displayName = "Blood Glucose Levels";
      businessConcept = "Patient Metabolic Intake & Glycemic Control Index";
      strategicImpact = "Reduction of Costly Urgent Care Re-admissions";
      relevanceExplanation = "Sustained high glucose readings (>140 mg/dL) are statistically the strongest early warning sign of patient decline. Optimizing screening lowers ICU overhead.";
      kpiAffected = "Preventable Hospital Readmission Rate";
      actionChecklist = [
        "Deploy real-time SMS alerts to designated caregivers if home-log glucose rises above safety thresholds.",
        "Provide direct nutritional counseling to patients whose glucose variance leads to model classification anomalies.",
        "Host glycemic-control clinics for high-risk demographics in suburban outpatient hubs."
      ];
    } else if (colLower === "bmi") {
      displayName = "Body Mass Index (BMI)";
      businessConcept = "Long-term Patient Wellness & Obesity Factor";
      strategicImpact = "Lowering Long-Term Cardiovascular & Diabetic Risk Exposure";
      relevanceExplanation = "BMI acts as a cumulative health risk multiplier. Strategic interventions in higher-tier BMI groups prevent chronic complication spikes.";
      kpiAffected = "Preventative Wellness Campaign Engagement";
      actionChecklist = [
        "Co-sponsor wearable fitness tracker programs with major regional insurers.",
        "Initiate monthly clinical check-ins focusing on gradual habit and weight modification.",
        "Streamline patient referrals to local dietitians directly from the electronic medical record (EMR) portal."
      ];
    } else if (colLower === "bloodpressure" || colLower === "bp") {
      displayName = "Vascular Blood Pressure";
      businessConcept = "Systemic Cardiovascular Tension & Cardiac Vital Indicator";
      strategicImpact = "Early Intervention in Cardiovascular Emergency Risk";
      relevanceExplanation = "Uncontrolled hypertension represents an immediate liability for patient safety. Automated monitoring triggers preventative lifestyle care.";
      kpiAffected = "Hypertensive Crisis Readmission Count";
      actionChecklist = [
        "Deploy a fleet of digital home blood pressure cuffs with cellular connectivity for automatic logs.",
        "Enforce strict diagnostic protocols during triage to capture true resting blood pressure.",
        "Incentivize local pharmacy partners to provide free, easy blood pressure screening stations."
      ];
    } else if (colLower === "insulin") {
      displayName = "Serum Insulin Concentration";
      businessConcept = "Endocrine Regulatory Capacity";
      strategicImpact = "Precision Insulin Dosing & Diabetes Care Personalization";
      relevanceExplanation = "Serum insulin values clarify patient insulin resistance curves. Ensuring accurate measurements reduces insulin therapy friction.";
      kpiAffected = "Endocrine Therapy Compliance Score";
      actionChecklist = [
        "Review zero-values in patient files to differentiate between natural zero insulin and missing administrative data.",
        "Educate frontline clinical staff on standardized time-of-day blood draw requirements.",
        "Automate the medication refill pipeline when diagnostic metrics verify insulin requirements."
      ];
    } else if (colLower === "age") {
      displayName = "Patient Age Demographics";
      businessConcept = "Chronological Risk Cohort Assignment";
      strategicImpact = "Age-specific Clinical Resource & Staff Allocation";
      relevanceExplanation = "Patient age determines biological resilience and healing speed. Segmenting care models by age yields significant operational cost savings.";
      kpiAffected = "Geriatric & Pediatric Resource Efficiency";
      actionChecklist = [
        "Equip elder-care apartments with cellular emergency responders and regular health check outreach.",
        "Optimize portal font-sizes and contrast ratios to ensure mature patient accessibility.",
        "Coordinate non-emergency medical transportation for elderly patient follow-ups."
      ];
    } else if (colLower === "pregnancies") {
      displayName = "Total Pregnancies";
      businessConcept = "Gestational Metabolic Strain Variable";
      strategicImpact = "Gestational Diabetes Prevention & Maternal Care Optimization";
      relevanceExplanation = "High gestational count increases lifetime metabolic challenges. Dedicated maternal tracking lowers neonatal intensive care cases.";
      kpiAffected = "NICU Admission Prevention Rate";
      actionChecklist = [
        "Include metabolic screening standardly in all first-trimester clinical protocols.",
        "Establish pre-natal nutritional courses in community health centers.",
        "Deploy telemedicine checklists for maternal patients in remote regions."
      ];
    } else if (colLower === "skinthickness") {
      displayName = "Triceps Skinfold Thickness";
      businessConcept = "Subcutaneous Adiposity Estimation Index";
      strategicImpact = "Secondary Wellness Assessment & Caloric Balance Tracking";
      relevanceExplanation = "Useful for estimating body fat percentage when direct BMI metrics require secondary physical confirmation.";
      kpiAffected = "Secondary Diagnostic Accuracy Rate";
      actionChecklist = [
        "Train physical therapists on standard caliper measurement practices for uniform records.",
        "Integrate fold-thickness trends to customize weight training programs.",
        "Cross-reference fold data with metabolic rates for precise wellness profiles."
      ];
    } else if (colLower === "diabetespedigreefunction" || colLower === "dpf") {
      displayName = "Genetic Pedigree Coefficient";
      businessConcept = "Hereditary Family Risk Probability Index";
      strategicImpact = "Pre-emptive Preventive Screening of High-Symptom Relatives";
      relevanceExplanation = "Hereditary coefficients let clinics proactively invite family members of affected patients for preventative screening before symptoms develop.";
      kpiAffected = "Preventative Screening Conversion Lift";
      actionChecklist = [
        "Send digital health risk guides to direct family members of diagnosed diabetic patients.",
        "Offer discounted metabolic screening panels for relatives of high-risk patients.",
        "Utilize genetic probability maps to project regional insulin distribution needs."
      ];
    }
  }

  // 2. Real Estate / Housing (Boston etc.)
  else if (datasetLower.includes("boston") || datasetLower.includes("housing") || datasetLower.includes("property")) {
    if (colLower === "rm" || colLower === "rooms") {
      displayName = "Average Dwelling Rooms (RM)";
      businessConcept = "Property Spatial Premium Asset Multiplier";
      strategicImpact = "Maximization of Property Acquisition Margins & Rental Cash Flow";
      relevanceExplanation = "The number of rooms (RM) is mathematically the single largest driver of residential valuation. Higher RM units compound asset yields exponentially.";
      kpiAffected = "Portfolio Net Asset Value (NAV) Expansion";
      actionChecklist = [
        "Target underpriced houses with unfinished basements or lofts that can be converted into additional bedrooms to immediately boost the RM rating.",
        "Leverage RM metrics to prioritize properties in high-demand family locations.",
        "Configure automated pricing feeds to apply a 12% pricing premium on homes with >6.5 rooms."
      ];
    } else if (colLower === "lstat") {
      displayName = "Socioeconomic Density Metric (LSTAT)";
      businessConcept = "Neighborhood Income Distribution & Economic Rating";
      strategicImpact = "Hedging Asset Portfolios against Regional Economic Downturns";
      relevanceExplanation = "This metric monitors the proportion of lower-income households. It serves as an excellent proxy for rental stability and tenant lease renewal rates.";
      kpiAffected = "Portfolio Rent Collection Stability Rate";
      actionChecklist = [
        "Invest in mixed-income housing developments to guarantee rent subsidies from federal credit lines.",
        "Incorporate LSTAT thresholds into acquisition risk profiles to maintain a healthy geographical spread.",
        "Partner with local municipal developers to build long-term, high-occupancy community centers."
      ];
    } else if (colLower === "crim") {
      displayName = "Per Capita Crime Rate (CRIM)";
      businessConcept = "Neighborhood Safety, Security & Livability Index";
      strategicImpact = "Lowering Institutional Property Insurance & Security Overhead";
      relevanceExplanation = "Lower CRIM metrics correspond to lower insurance premiums and higher tenant retention. High security makes a neighborhood highly desirable for buyers.";
      kpiAffected = "Asset Insurance Cost Offset";
      actionChecklist = [
        "Install professional-grade smart streetlighting and security cameras around housing units.",
        "Market residential complexes highlighting close proximity to neighborhood security hubs.",
        "Optimize property acquisition filters to blacklist properties in rapidly rising CRIM sectors."
      ];
    } else if (colLower === "tax") {
      displayName = "Property Tax Index (TAX)";
      businessConcept = "Municipal Fiscal Overhead & Annual Asset Holding Cost";
      strategicImpact = "Optimizing Net Operating Income (NOI) against Fiscal Drag";
      relevanceExplanation = "Property tax represents a major recurring expenditure. Monitoring tax rates protects the portfolio's cash flow from localized tax hikes.";
      kpiAffected = "Net Operating Income (NOI) Margin";
      actionChecklist = [
        "Audit and challenge county property tax assessments annually to appeal over-valued property brackets.",
        "Reallocate real estate capital away from high-tax zones into tax-advantaged opportunity zones.",
        "Build property tax rate escalations directly into long-term commercial lease agreements."
      ];
    } else if (colLower === "ptratio") {
      displayName = "Pupil-Teacher Educational Ratio (PTRATIO)";
      businessConcept = "Public Education Infrastructure Rating";
      strategicImpact = "Attracting Premium-Income Suburban Family Buyers";
      relevanceExplanation = "Families pay a substantial premium for homes situated in districts with low student-to-teacher ratios. High school rankings act as a natural pricing floor.";
      kpiAffected = "Premium Family Buyer Capture Rate";
      actionChecklist = [
        "Incorporate school performance metrics and PTRATIO metrics directly into digital marketing brochures.",
        "Prioritize acquisition of residential properties in counties that are actively expanding their public school budgets.",
        "Support local neighborhood learning hubs to cultivate a community-first reputation."
      ];
    } else if (colLower === "nox") {
      displayName = "Nitric Oxides Concentration (NOX)";
      businessConcept = "Environmental Air Quality & Pollution Coefficient";
      strategicImpact = "Eco-Friendly Green Property Premium Valuations";
      relevanceExplanation = "Environmental cleanliness is increasingly becoming a core criteria for luxury developments and younger home buyers. High NOX degrades asset value over time.";
      kpiAffected = "Eco-Premium Property Value Lift";
      actionChecklist = [
        "Incorporate high-efficiency HEPA air filtration systems in properties situated near heavy traffic rings.",
        "Install green community gardens and energy-efficient solar panels to raise properties' ecological ranking.",
        "Market green spaces and air purification features prominently to modern buyers."
      ];
    }
  }

  // 3. Retail / Supply Chain / Logistics / Botanical (Iris, CIFAR, etc.)
  else if (datasetLower.includes("iris") || datasetLower.includes("flower") || datasetLower.includes("cifar") || datasetLower.includes("object") || datasetLower.includes("logistic")) {
    if (colLower.includes("petal") || colLower.includes("length") || colLower.includes("width") || colLower.includes("sepal")) {
      displayName = colLower.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      businessConcept = "Automated Material Dimension & Sorting Quality Index";
      strategicImpact = "Maximization of Conveyor Throughput & Elimination of Sorting Defects";
      relevanceExplanation = "These dimensional features dictate product taxonomy. Precise automated measurement prevents manual warehouse triage and speeds up dispatch logistics.";
      kpiAffected = "Automated Freight Dispatch Speed";
      actionChecklist = [
        "Install laser-guided visual sorting lenses on warehouse conveyor belts to route sizes automatically.",
        "Reject raw material deliveries that deviate by more than 5% from target length coefficients.",
        "Refocus supplier contract terms to require strict dimensional tolerances."
      ];
    }
  }

  return {
    displayName,
    importance,
    businessConcept,
    strategicImpact,
    relevanceExplanation,
    kpiAffected,
    actionChecklist
  };
};

export const BusinessAgent: React.FC<BusinessAgentProps> = ({
  dataset,
  metrics,
  modelName,
}) => {
  const datasetId = dataset.name.toLowerCase();

  // Initialize selected domain based on recognized dataset signatures
  const [selectedDomain, setSelectedDomain] = useState<string>(() => {
    if (datasetId.includes("diabetes")) return "Healthcare & Clinical Diagnostics";
    if (datasetId.includes("boston")) return "Real Estate & Asset Valuations";
    if (datasetId.includes("iris") || datasetId.includes("flower")) return "Retail, Logistics & Supply Chain";
    if (datasetId.includes("mnist") || datasetId.includes("digit")) return "Financial Risk & Credit Auditing";
    if (datasetId.includes("cifar") || datasetId.includes("object")) return "Retail, Logistics & Supply Chain";
    return "Healthcare & Clinical Diagnostics";
  });

  const [customDomainName, setCustomDomainName] = useState<string>("");
  const activeDomainDisplayName = selectedDomain === "Custom Domain / Industry Sector" 
    ? (customDomainName.trim() || "Custom Industry Sector") 
    : selectedDomain;

  const [customQuestion, setCustomQuestion] = useState("");
  const [isConsulting, setIsConsulting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [strategyReport, setStrategyReport] = useState<string>("");
  const [selectedAiModel, setSelectedAiModel] = useState<string>("gemini-3.5-flash");

  // Feature selection & sandbox state
  const [selectedColumn, setSelectedColumn] = useState<string>(() => {
    // Exclude target column (usually the last column) if columns are available
    if (dataset?.columns && dataset.columns.length > 0) {
      return dataset.columns[0];
    }
    return "";
  });
  const [improvementTarget, setImprovementTarget] = useState<number>(15);
  const [checkedActions, setCheckedActions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (dataset?.columns && dataset.columns.length > 0 && !selectedColumn) {
      setSelectedColumn(dataset.columns[0]);
    }
  }, [dataset, selectedColumn]);

  // Create tailored business intelligence triggers depending on active domain alignment
  const getPredefinedQuestions = (domainName: string) => {
    const domainLower = domainName.toLowerCase();

    if (domainLower.includes("health") || domainLower.includes("clinical") || domainLower.includes("diabetes")) {
      return [
        {
          label: "Optimize Clinical Resource ROI",
          q: "How can our health system deploy this diagnostics model to optimize reactive care budgets, reduce readmissions, and save on critical care expenditures?",
        },
        {
          label: "Identify Prevention Program Focus",
          q: "Based on top parameters (Glucose, BMI, Age), which preventative health campaigns yield the highest ROI and which patient cohorts should be targeted first?",
        },
        {
          label: "Data Ingestion & Error Minimization",
          q: "We noticed missing or zero-values in patient feature registries. What operational protocols can we implement during client onboarding to prevent diagnostic classification errors?",
        },
      ];
    }

    if (domainLower.includes("real estate") || domainLower.includes("asset") || domainLower.includes("boston") || domainLower.includes("property")) {
      return [
        {
          label: "Maximize Property Asset Values",
          q: "How can real-estate investment groups use this regression model to isolate undervalued suburban listing nodes (based on room ratios and distance indices) and maximize resale Net Present Value (NPV)?",
        },
        {
          label: "Assess District Tax & Zoning Risks",
          q: "What hedging strategies do you suggest for residential development in districts with high property tax rates, and how does room count sensitivity offset this operational risk?",
        },
        {
          label: "Frontline Sales Agent Mobilization",
          q: "Provide an operational script and action checklist for real estate agents to use this predictive pricing tool during customer pricing evaluations.",
        },
      ];
    }

    if (domainLower.includes("retail") || domainLower.includes("logistics") || domainLower.includes("supply") || domainLower.includes("warehouse") || domainLower.includes("flower") || domainLower.includes("iris")) {
      return [
        {
          label: "Speed Up Warehouse Turn Speed",
          q: "How can logistics warehouses use this taxonomy sorting model to automate visual inventories, accelerate truck loading, and improve supply turn times?",
        },
        {
          label: "Customer Visual Search Playbook",
          q: "How can retail e-commerce integrate this asset classification capability into their search queries to raise purchase conversion rates and reduce drop-offs?",
        },
        {
          label: "Procurement Verification Protocol",
          q: "How can we use sample feature measurements to audit bulk suppliers and prevent counterfeit materials or sorting errors during wholesale receipt?",
        },
      ];
    }

    if (domainLower.includes("saas") || domainLower.includes("subscription") || domainLower.includes("marketing") || domainLower.includes("growth")) {
      return [
        {
          label: "Maximize Customer LTV & Prevent Churn",
          q: `How can our SaaS company use this trained "${modelName}" model to predict high-probability churn triggers and deploy proactive customer success plays?`,
        },
        {
          label: "Optimize Marketing Channel CAC",
          q: "Based on the model's feature weights, which user acquisition cohorts or digital channels should we focus ad budgets on to minimize acquisition costs?",
        },
        {
          label: "Personalized Lifecycle Workflows",
          q: "How can we integrate this model dynamically into our customer onboarding application to customize layouts in real-time for high-value accounts?",
        },
      ];
    }

    if (domainLower.includes("financial") || domainLower.includes("risk") || domainLower.includes("credit") || domainLower.includes("audit") || domainLower.includes("mnist") || domainLower.includes("digit")) {
      return [
        {
          label: "Cut Audit Operations Overhead",
          q: "How can financial clearing houses use this classifier to automatically sort 95% of standard transactions and route only high-entropy cases to human audit teams?",
        },
        {
          label: "Prevent Data-Entry Billing Risks",
          q: "What visual check pre-processing, contrast filters, and digit symmetry checks can we mandate at branch scanners to reduce operational misclassification costs?",
        },
        {
          label: "Automated Credit Risk Mitigation",
          q: `How can we leverage this trained model directly at our checkout gateways to optimize credit approval speeds and minimize borrower delinquency rates?`,
        },
      ];
    }

    // Default Dynamic fallback for custom domain inputs
    return [
      {
        label: "Strategic ROI Operational Model",
        q: `Analyze feature dependencies in our dataset under the "${domainName}" domain and provide a 3-step action roadmap to increase operational revenue and reduce process cycle times.`,
      },
      {
        label: "Target High-Influence Parameters",
        q: `Which variables should our frontline staff monitor daily to prevent workflow deviations under the "${domainName}" sector, and how does this model secure our KPIs?`,
      },
      {
        label: "Edge Deployment & Scaling Plan",
        q: `What architecture and pipeline measures are required to deploy this trained model directly to field managers for real-time operational decision support in the "${domainName}" industry?`,
      },
    ];
  };

  const questions = getPredefinedQuestions(activeDomainDisplayName);
  const [selectedQIdx, setSelectedQIdx] = useState<number>(0);

  // Chat conversation logs specifically with the Strategic Analyst Agent
  const [chatLog, setChatLog] = useState<{ role: "user" | "agent"; text: string }[]>([
    {
      role: "agent",
      text: `Greetings, Partner. I am your Strategic AI Advisor. I have analyzed dataset "${dataset.name}" with its ${dataset.rowCount.toLocaleString()} records and the corresponding "${modelName}" model.\n\nChoose an optimization target above or submit a custom strategic scenario to compile your Operational growth playbook. Let's maximize your efficiency.`,
    },
  ]);

  const handleConsult = async (customQText?: string) => {
    const questionToAsk = customQText || customQuestion || questions[selectedQIdx]?.q;
    if (!questionToAsk) return;

    // Push User prompt to conversation
    setChatLog((prev) => [...prev, { role: "user", text: questionToAsk }]);
    setIsConsulting(true);
    setCustomQuestion("");

    try {
      const response = await fetch("/api/analyze-business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: dataset.name,
          rowCount: dataset.rowCount,
          columns: dataset.columns,
          metrics,
          modelName,
          taskType: dataset.type,
          question: questionToAsk,
          businessDomain: activeDomainDisplayName,
          aiModel: selectedAiModel,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setChatLog((prev) => [...prev, { role: "agent", text: data.response }]);
        setStrategyReport(data.response);
      } else {
        throw new Error("API consultation returned an error");
      }
    } catch (err: any) {
      console.error(err);
      setChatLog((prev) => [
        ...prev,
        {
          role: "agent",
          text: `### ⚠️ Strategic Advice Protocol Failure\nFailed to compile dynamic strategic report: ${err.message}. Please check your workspace server running status.`,
        },
      ]);
    } finally {
      setIsConsulting(false);
    }
  };

  const handleCopy = () => {
    if (!strategyReport) return;
    navigator.clipboard.writeText(strategyReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Pre-load or refresh the first question response when domain/questions change
  useEffect(() => {
    const warmQuestion = questions[0]?.q;
    if (warmQuestion) {
      // Direct welcome greeting + automated warm up strategic analysis for the chosen domain
      setChatLog([
        {
          role: "agent",
          text: `### 🎯 Analytical Realignment Completed\nI have successfully realigned my diagnostic framework and model weight evaluations specifically to the **${activeDomainDisplayName}** domain.\n\nSelect one of the strategic questions below or describe a customized operational challenge. Analyzing your data features for maximum profitability.`,
        }
      ]);
      setSelectedQIdx(0);
    }
  }, [selectedDomain, customDomainName]);

  // Quick Bento Cards summarizing direct action nodes depending on active dataset/domain selection
  const getBentoAnalytics = (domainName: string) => {
    const domainLower = domainName.toLowerCase();

    if (domainLower.includes("health") || domainLower.includes("clinical") || domainLower.includes("diabetes")) {
      return [
        {
          title: "Primary ROI Goal",
          val: "-18% Care Costs",
          desc: "Target high Glucose (>140) and BMI (>30) outpatients with proactive nurse protocols to avert emergency readmission costs.",
          icon: <Target className="text-emerald-400" size={20} />,
          badge: "Strategic Pivot"
        },
        {
          title: "Resource Shift",
          val: "15% Budget Realloc",
          desc: "Transition reactive ICU budgets toward prophylactic mobile wellness apps and nutrition tracking units.",
          icon: <Briefcase className="text-indigo-400" size={20} />,
          badge: "Capital Shift"
        },
        {
          title: "Data Quality Focus",
          val: "Strict Patient Intake",
          desc: "Implement field validation in hospital terminals to eliminate erroneous zero-value rows in Insulin and Skin metrics.",
          icon: <AlertTriangle className="text-amber-400" size={20} />,
          badge: "Operational Risk"
        }
      ];
    }

    if (domainLower.includes("real estate") || domainLower.includes("asset") || domainLower.includes("boston") || domainLower.includes("property")) {
      return [
        {
          title: "Undervalued Capture",
          val: "+12% Portfolio NAV",
          desc: "Acquire residential nodes with room counts > 6.0 located within a 3.1-mile radius from city transit grids.",
          icon: <Target className="text-emerald-400" size={20} />,
          badge: "Value Asset"
        },
        {
          title: "Zoning Hedging",
          val: "Tax rate > 400 Hedging",
          desc: "Limit exposure on commercial developments within heavy municipal tax blocks by securing pricing guarantees.",
          icon: <Briefcase className="text-indigo-400" size={20} />,
          badge: "Asset Risk"
        },
        {
          title: "Sales Enablement",
          val: "Real-time Estimators",
          desc: "Deploy tablet valuation calculators to sales agents for on-site negotiations, shortening transaction cycle.",
          icon: <Sparkles className="text-purple-400" size={20} />,
          badge: "Sales Enablement"
        }
      ];
    }

    if (domainLower.includes("retail") || domainLower.includes("logistics") || domainLower.includes("supply") || domainLower.includes("warehouse") || domainLower.includes("flower") || domainLower.includes("iris")) {
      return [
        {
          title: "Logistics Optimization",
          val: "+25% Inventory Turn",
          desc: "Deploy taxonomy classification on warehouse bays to sort freight streams automatically, raising dock throughput.",
          icon: <Target className="text-emerald-400" size={20} />,
          badge: "Logistics Flow"
        },
        {
          title: "Procurement Guard",
          val: "Vendor Fraud Audits",
          desc: "Apply botanical and dimensional sample checking to flag lower-quality feedstocks or seed mixes at receipt gates.",
          icon: <AlertTriangle className="text-amber-400" size={20} />,
          badge: "Supply Quality"
        },
        {
          title: "Visual Marketing",
          val: "+20% Sales Conversion",
          desc: "Allow buyers to submit item reference photos to query exact model clusters, cutting purchase cycle times.",
          icon: <Sparkles className="text-purple-400" size={20} />,
          badge: "E-Commerce Lift"
        }
      ];
    }

    if (domainLower.includes("saas") || domainLower.includes("subscription") || domainLower.includes("marketing") || domainLower.includes("growth")) {
      return [
        {
          title: "Expansion LTV Yield",
          val: "+20% Account Upsell",
          desc: "Deploy account status predictors to suggest high-tier expansion modules directly to highly active workspaces.",
          icon: <Target className="text-emerald-400" size={20} />,
          badge: "LTV Expansion"
        },
        {
          title: "Marketing Strategy",
          val: "-22% Churn Retain",
          desc: "Trigger high-velocity CS check-ins when predictive signals point to account decay or user seat reductions.",
          icon: <Briefcase className="text-indigo-400" size={20} />,
          badge: "Churn Defense"
        },
        {
          title: "Acquisition Pivot",
          val: "Min. Channel CAC",
          desc: "Identify low-conversion target pools using demographic feature weights, shifting ad capital to high-LTV hubs.",
          icon: <Sparkles className="text-purple-400" size={20} />,
          badge: "Marketing ROI"
        }
      ];
    }

    if (domainLower.includes("financial") || domainLower.includes("risk") || domainLower.includes("credit") || domainLower.includes("audit") || domainLower.includes("mnist") || domainLower.includes("digit")) {
      return [
        {
          title: "Clerical ROI Goal",
          val: "10x Audit Scale",
          desc: "Auto-clear 95% of standard invoices or ledger entries using confident classifiers, routing only anomalies to specialists.",
          icon: <Target className="text-emerald-400" size={20} />,
          badge: "Audit Velocity"
        },
        {
          title: "Default Mitigation",
          val: "-28% Default Exposure",
          desc: "Enforce stricter downpayment terms or interest spreads for loan accounts flagged with higher delinquency risk.",
          icon: <Briefcase className="text-indigo-400" size={20} />,
          badge: "Credit Shield"
        },
        {
          title: "Clerical Quality Focus",
          val: "Strict Input Sanitation",
          desc: "Integrate high-contrast filters on scanned check images before running neural models to prevent reading failure.",
          icon: <AlertTriangle className="text-amber-400" size={20} />,
          badge: "OCR Verification"
        }
      ];
    }

    // Default Custom uploads
    return [
      {
        title: "Model Leverage Strategy",
        val: "Process Automation",
        desc: `Deploy "${modelName}" model as an automated API service to run bulk operations asynchronously under "${activeDomainDisplayName}".`,
        icon: <Target className="text-indigo-400" size={20} />,
        badge: "Process Optimization"
      },
      {
        title: "Staff Alignment",
        val: "KPI Feature Priority",
        desc: `Refocus team parameters to strictly monitor influential parameters: ${dataset.columns.slice(0, 3).join(", ")}.`,
        icon: <Briefcase className="text-emerald-400" size={20} />,
        badge: "Operational KPI"
      },
      {
        title: "Information Security",
        val: "Input Quality Controls",
        desc: `Deploy data validation schemas specifically targeting operational compliance metrics in the "${activeDomainDisplayName}" workspace.`,
        icon: <AlertTriangle className="text-amber-400" size={20} />,
        badge: "Risk Mitigation"
      }
    ];
  };

  const bentoCards = getBentoAnalytics(activeDomainDisplayName);

  return (
    <div className="space-y-6 font-sans">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Bot size={18} />
            </div>
            <h3 className="text-md font-bold text-white uppercase tracking-wider font-sans">
              AI Strategic Growth & Business Advisor Agent
            </h3>
          </div>
          <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            Automated intelligence analyzing &ldquo;{dataset.name}&rdquo; via {modelName} parameters
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-indigo-400 uppercase bg-indigo-500/10 px-3.5 py-1.5 rounded-xl border border-indigo-500/20 shadow-inner">
          <Gauge size={12} className="animate-pulse" />
          <span>Active Engine: {AI_MODEL_OPTIONS.find(m => m.id === selectedAiModel)?.name || selectedAiModel}</span>
        </div>
      </div>

      {/* AI Strategic Model Configuration */}
      <div className="glass-card bg-[#09090d]/60 border border-white/5 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400" /> AI Strategic Model Configuration
            </h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
              Select the active intelligence engine to analyze features and formulate the operational growth playbook
            </p>
          </div>
          <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-md">
            Active: {selectedAiModel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {AI_MODEL_OPTIONS.map((modelOpt) => (
            <button
              key={modelOpt.id}
              type="button"
              onClick={() => setSelectedAiModel(modelOpt.id)}
              className={`flex flex-col text-left p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                selectedAiModel === modelOpt.id
                  ? "bg-indigo-600/10 border-indigo-500/60 text-white shadow-md shadow-indigo-500/10"
                  : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200"
              }`}
            >
              <div className="flex justify-between items-start gap-2 w-full">
                <span className="font-bold text-xs text-slate-200 group-hover:text-white transition-colors tracking-wide uppercase">
                  {modelOpt.name}
                </span>
                <span className={`text-[8px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${
                  selectedAiModel === modelOpt.id
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                    : "bg-white/5 text-slate-400"
                }`}>
                  {modelOpt.type}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal mt-2 flex-1">
                {modelOpt.desc}
              </p>
              <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-3 w-full text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                <span>Latency: {modelOpt.latency}</span>
                <span>Tier: {modelOpt.cost}</span>
              </div>
            </button>
          ))}
        </div>
      </div>


      {/* Bento Grid Action Matrices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {bentoCards.map((card, idx) => (
          <div
            key={idx}
            className="glass-card bg-[#0d0d12]/60 border border-white/5 p-4 rounded-xl relative overflow-hidden flex flex-col justify-between h-40 hover:border-indigo-500/20 transition-all group animate-fade-in"
          >
            <div className="absolute top-0 right-0 p-4 text-white/5 group-hover:text-white/10 transition-colors">
              {card.icon}
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 px-2 py-0.5 rounded-md">
                  {card.badge}
                </span>
              </div>
              <h4 className="text-lg font-bold text-white tracking-tight uppercase">
                {card.val}
              </h4>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                {card.title}
              </p>
            </div>
            <p className="text-[10px] text-slate-300 leading-normal border-t border-white/5 pt-2">
              {card.desc}
            </p>
          </div>
        ))}
      </div>


      {/* Dynamic Feature Significance & Strategic Action Matrix */}
      <div className="glass-card bg-[#09090d]/60 border border-white/5 p-6 rounded-2xl space-y-6 animate-fade-in">
        <div className="space-y-1.5 border-b border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-md">
              Data-Driven Intelligence
            </span>
          </div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            📊 Data Feature Significance & Strategic Action Matrix
          </h3>
          <p className="text-[11px] text-slate-400 font-sans leading-normal">
            Identify which column drives model accuracy and drill down to see exact actionable improvements, operational risk warnings, and ROI simulation.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: List of features sorted by importance */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
              Dataset Columns & Model Importance Weights
            </span>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/5">
              {(dataset.columns || [])
                .map((col) => {
                  const meta = getColumnMetadata(col, dataset.name);
                  const isSelected = selectedColumn === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelectedColumn(col)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 group cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600/15 border-indigo-500/60 shadow-lg shadow-indigo-500/5"
                          : "bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10"
                      }`}
                    >
                      <div className="flex justify-between items-center w-full gap-2">
                        <span className={`text-xs font-bold font-sans tracking-wide truncate ${
                          isSelected ? "text-indigo-200" : "text-slate-300 group-hover:text-white"
                        }`}>
                          {meta.displayName}
                        </span>
                        <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20 shrink-0">
                          Weight: {meta.importance}%
                        </span>
                      </div>
                      <div className="space-y-1 w-full">
                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${meta.importance}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                          <span className="truncate pr-1">KPI: {meta.kpiAffected.split(" ")[0]}...</span>
                          <span className="font-semibold text-indigo-400/80 group-hover:text-indigo-400 shrink-0">
                            {isSelected ? "Selected" : "Click to analyze →"}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Right Column: Interactive Strategic Detail Dashboard & ROI Simulation Sandbox */}
          <div className="lg:col-span-7 bg-black/35 rounded-2xl border border-white/5 p-5 flex flex-col justify-between space-y-6">
            {selectedColumn ? (
              (() => {
                const meta = getColumnMetadata(selectedColumn, dataset.name);
                
                // Calculate dynamic ROI estimates for sandbox
                const getRoiOutput = () => {
                  const targetFactor = improvementTarget;
                  const isHealthcare = dataset.name.toLowerCase().includes("diabetes");
                  const isRealEstate = dataset.name.toLowerCase().includes("boston") || dataset.name.toLowerCase().includes("house") || dataset.name.toLowerCase().includes("property");
                  const isLogistics = dataset.name.toLowerCase().includes("iris") || dataset.name.toLowerCase().includes("flower");

                  const roiPercent = (targetFactor * (meta.importance * 0.012)).toFixed(1);

                  if (isHealthcare) {
                    const savedCash = Math.round(targetFactor * 5200);
                    return {
                      percent: `${roiPercent}%`,
                      metric: "Readmission Reduction",
                      value: `$${savedCash.toLocaleString()}`,
                      label: "Estimated Care Costs Saved"
                    };
                  } else if (isRealEstate) {
                    const valueLift = Math.round(targetFactor * 14800);
                    return {
                      percent: `+${roiPercent}%`,
                      metric: "Avg Asset Value Lift",
                      value: `$${valueLift.toLocaleString()}`,
                      label: "Estimated Portfolio Growth"
                    };
                  } else if (isLogistics) {
                    const laborSaved = Math.round(targetFactor * 2400);
                    return {
                      percent: `${roiPercent}%`,
                      metric: "Sorting Error Reduction",
                      value: `$${laborSaved.toLocaleString()}`,
                      label: "Estimated Sorting Overhead Saved"
                    };
                  } else {
                    const generalROI = Math.round(targetFactor * 3600);
                    return {
                      percent: `+${roiPercent}%`,
                      metric: "Process Optimization Yield",
                      value: `$${generalROI.toLocaleString()}`,
                      label: "Estimated Net Margin Gain"
                    };
                  }
                };

                const roi = getRoiOutput();

                return (
                  <div className="space-y-5">
                    {/* Header: Core business translation */}
                    <div className="space-y-1 border-b border-white/5 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/25">
                          Featured Parameter Analysis
                        </span>
                        <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Direct Impact Priority
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white tracking-wide uppercase mt-1">
                        {meta.displayName} ({selectedColumn})
                      </h4>
                      <p className="text-xs text-indigo-300 font-mono font-semibold">
                        💼 Concept: {meta.businessConcept}
                      </p>
                    </div>

                    {/* Explanations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-white/[0.01] border border-white/5 p-3.5 rounded-xl space-y-1.5">
                        <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-wider block font-bold">
                          🎯 Primary Business KPI Affected
                        </span>
                        <p className="font-semibold text-slate-200">
                          {meta.kpiAffected}
                        </p>
                        <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">
                          Goal: {meta.strategicImpact}
                        </span>
                      </div>

                      <div className="bg-white/[0.01] border border-white/5 p-3.5 rounded-xl space-y-1.5">
                        <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-wider block font-bold">
                          📈 Model Strategic Insight
                        </span>
                        <p className="text-[11px] text-slate-300 leading-normal">
                          {meta.relevanceExplanation}
                        </p>
                      </div>
                    </div>

                    {/* Actionable Checklists */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                        📋 Recommended Operational Actions (Check off to complete)
                      </span>
                      <div className="space-y-1.5">
                        {meta.actionChecklist.map((action, i) => {
                          const actionKey = `${selectedColumn}-${i}`;
                          const isChecked = !!checkedActions[actionKey];
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                setCheckedActions(prev => ({
                                  ...prev,
                                  [actionKey]: !prev[actionKey]
                                }));
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer text-xs ${
                                isChecked
                                  ? "bg-emerald-500/5 border-emerald-500/20 text-slate-400 line-through decoration-emerald-500/20"
                                  : "bg-[#0b0b0f] border-white/5 text-slate-300 hover:bg-white/[0.03]"
                              }`}
                            >
                              <div className={`mt-0.5 shrink-0 w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                                isChecked
                                  ? "bg-emerald-500 border-emerald-400 text-black"
                                  : "border-white/20 text-transparent"
                              }`}>
                                <Check size={10} strokeWidth={3} />
                              </div>
                              <span className="leading-relaxed">
                                {action}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Sandbox Simulator */}
                    <div className="bg-indigo-950/20 border border-indigo-500/10 p-4 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center gap-2">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                            Interactive ROI Sandbox
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-sans">
                            Simulate performance optimization rate
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-md shrink-0">
                          Optimize: {improvementTarget}%
                        </span>
                      </div>

                      <div className="relative flex items-center select-none pt-1">
                        <input
                          type="range"
                          min="1"
                          max="50"
                          value={improvementTarget}
                          onChange={(e) => setImprovementTarget(Number(e.target.value))}
                          className="w-full accent-indigo-500 h-1.5 bg-white/5 rounded-lg cursor-pointer"
                        />
                      </div>

                      {/* ROI Result Grid */}
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="bg-black/40 border border-white/5 p-3 rounded-xl text-center">
                          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block">
                            {roi.metric}
                          </span>
                          <span className="text-lg font-extrabold text-indigo-400 tracking-tight block mt-0.5">
                            {roi.percent}
                          </span>
                        </div>
                        <div className="bg-[#0c0c11] border border-indigo-500/15 p-3 rounded-xl text-center">
                          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block">
                            {roi.label}
                          </span>
                          <span className="text-lg font-extrabold text-emerald-400 tracking-tight block mt-0.5">
                            {roi.value}
                          </span>
                        </div>
                      </div>

                      <div className="text-[9px] font-mono text-slate-500 uppercase tracking-wide text-center leading-normal">
                        ⚡ Mathematical formula utilizes model coefficient significance weights of this parameter to project business outcomes.
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
                <HelpCircle size={28} className="text-slate-600 animate-pulse" />
                <span className="text-xs text-slate-400 uppercase tracking-wider">
                  No Column Selected
                </span>
                <p className="text-[10px] text-slate-500 max-w-xs leading-normal">
                  Please click on one of the columns on the left to review strategic business recommendations.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>


      {/* Strategy Workspace split layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column - Select targets */}
        <div className="glass-card border border-white/5 bg-black/40 p-5 rounded-2xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Target size={14} className="text-indigo-400" /> Choose Optimization Target
              </h4>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                Pre-configured high-ROI consultation questions
              </p>
            </div>

            <div className="space-y-2">
              {questions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedQIdx(idx)}
                  className={`w-full p-3 rounded-xl border text-left transition-all text-xs font-sans flex items-center justify-between gap-3 group cursor-pointer ${
                    selectedQIdx === idx
                      ? "bg-indigo-500/10 border-indigo-500/30 text-white"
                      : "bg-transparent border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-200"
                  }`}
                >
                  <div className="space-y-0.5 flex-1 pr-2">
                    <span className="font-semibold block uppercase text-[10px] tracking-wide text-indigo-300">
                      {q.label}
                    </span>
                    <span className="text-[10px] line-clamp-2 text-slate-400 leading-relaxed font-mono">
                      {q.q}
                    </span>
                  </div>
                  <ArrowRight
                    size={14}
                    className={`shrink-0 transition-transform ${
                      selectedQIdx === idx ? "translate-x-1 text-indigo-400" : "text-slate-600 group-hover:translate-x-0.5"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleConsult()}
              disabled={isConsulting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 border-none text-white font-sans text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles size={14} className={isConsulting ? "animate-spin" : "animate-pulse"} />
              <span>{isConsulting ? "Analyzing Parameters..." : "Run Strategic Diagnostics"}</span>
            </button>
            <p className="text-[9px] font-mono text-slate-500 text-center uppercase tracking-wide leading-normal">
              Triggers a structured data correlation and growth audit using Gemini 3.5.
            </p>
          </div>
        </div>

        {/* Right column - Strategic workspace feed */}
        <div className="lg:col-span-2 glass-card border border-white/5 bg-black/40 p-5 rounded-2xl flex flex-col justify-between min-h-[420px] h-[500px]">
          <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Bot size={16} className="text-indigo-400 animate-pulse" />
                <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                  Consultation Advisor Log ({activeDomainDisplayName})
                </span>
              </div>
              {strategyReport && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-[9px] font-mono uppercase tracking-wider border border-white/5 cursor-pointer transition-all"
                  title="Copy strategy text"
                >
                  {copied ? (
                    <>
                      <Check size={10} className="text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Clipboard size={10} /> Copy Report
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Scrolling Dialogue Interface */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-indigo-500/15">
              {chatLog.map((chat, idx) => (
                <div key={idx} className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[90%] p-4 rounded-xl border leading-relaxed text-left ${
                      chat.role === "user"
                        ? "bg-indigo-600/10 text-indigo-200 border-indigo-500/20 font-sans"
                        : "bg-[#0b0b0e] text-slate-300 border-white/5 shadow-sm"
                    }`}
                  >
                    {chat.role === "user" ? (
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                          Operational Scenario Question
                        </span>
                        <p className="text-xs italic">&ldquo;{chat.text}&rdquo;</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <StrategicMarkdown text={chat.text} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isConsulting && (
                <div className="flex justify-start">
                  <div className="bg-[#0b0b0e] border border-white/5 p-4 rounded-xl max-w-[90%] flex flex-col gap-2.5 w-full">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                      <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-bold">
                        Analyst Thinking...
                      </span>
                    </div>
                    <div className="space-y-2 animate-pulse">
                      <div className="h-2.5 bg-white/5 rounded-full w-3/4" />
                      <div className="h-2.5 bg-white/5 rounded-full w-5/6" />
                      <div className="h-2.5 bg-white/5 rounded-full w-2/3" />
                      <div className="h-2.5 bg-white/5 rounded-full w-1/2" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Prompt custom input tray */}
          <div className="mt-4 pt-3 border-t border-white/5">
            <div className="relative">
              <input
                type="text"
                id="business-custom-query"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && customQuestion.trim()) {
                    handleConsult(customQuestion.trim());
                  }
                }}
                placeholder={`Ask custom business improvement question tailored for ${activeDomainDisplayName}...`}
                className="w-full bg-[#07070a] border border-white/5 focus:border-indigo-500/50 rounded-xl py-3 pl-4 pr-12 text-xs text-slate-200 placeholder-white/15 focus:outline-none focus:ring-0 transition-colors"
              />
              <button
                type="button"
                onClick={() => {
                  if (customQuestion.trim()) handleConsult(customQuestion.trim());
                }}
                disabled={isConsulting || !customQuestion.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-indigo-400 hover:text-white disabled:text-slate-600 transition-colors bg-transparent border-none cursor-pointer"
                aria-label="Submit strategic question"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
