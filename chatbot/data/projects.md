# Projects

## Featured AI, Deep Learning & Generative AI Projects

### Plain Language Agent (Featured GenAI & Agentic AI Project)
* **Tech Stack:** LangGraph, Gemini, Llama-3, Node.js, Model Context Protocol (MCP), Docker, Render, REST APIs
* **Links:** [GitHub](https://github.com/ayush1k/plain-language-agent) | [Live App](https://plain-language-agent.onrender.com/) | [YouTube Demo](https://youtu.be/17fMWKVvcSg)
* **Overview:** A full-stack, stateful Agentic AI application that iteratively simplifies complex text to meet target readability standards.
* **Key Implementations & Verification:**
  - Orchestrated a multi-agent **LangGraph** workflow integrating **Gemini** and **Llama-3** models.
  - Built a custom **Node.js MCP (Model Context Protocol)** server to standardize tool execution and state synchronization over JSON-RPC.
  - Embedded a deterministic **Flesch-Kincaid readability score** verification loop directly inside the graph so outputs are mathematically checked and routed back for targeted revision until the target grade level is met, avoiding reliance on non-deterministic LLM self-evaluation.
  - Containerized the full-stack retro-terminal GUI and REST APIs with **Docker** and deployed on **Render**.

### Synthetic Malignant Breast Ultrasound Dataset (Featured Diffusion & PEFT/LoRA Project)
* **Tech Stack:** PyTorch, Hugging Face Diffusers, PEFT/LoRA, Accelerate, Stable Diffusion v1.5
* **Links:** [Kaggle Dataset](https://www.kaggle.com/datasets/ayush1k/synthetic-malignant-dataset)
* **Overview:** A parameter-efficient latent diffusion pipeline built to synthesize malignant breast ultrasound scans for mitigating class imbalance in medical imaging datasets.
* **Key Implementations & Configuration:**
  - Fine-tuned **Stable Diffusion v1.5** U-Net cross-attention layers (`to_q`, `to_k`, `to_v`, `to_out.0`) on malignant scans from the **BUSI** dataset using **PEFT/LoRA** (`r=8`, `lora_alpha=16`, dropout `0.05`), training **1.59M parameters (0.19%)** out of 861M base parameters.
  - Configured memory-efficient training with **FP16** mixed precision, gradient clipping, and gradient accumulation (effective batch size 8) using Hugging Face **Accelerate** on Kaggle GPUs.
  - Built a reproducible **512x512** latent diffusion inference pipeline (30 denoising steps, CFG scale `7.5`) and published **500 synthetic malignant ultrasound images** on **Kaggle**.

### M.Tech Thesis: Multi-Label Plant Leaf Disease Detection (Ongoing Research)
* **Tech Stack:** PyTorch, Deep Learning, Computer Vision
* **Status:** Ongoing (IET Lucknow, expected completion May 2027)
* **Overview:** Graduate thesis research investigating deep learning frameworks for multi-label plant leaf pathology detection under co-occurring disease conditions.
* **Scope & Confidentiality Note:**
  - Focuses on accurately recognizing co-occurring leaf diseases and performing image-level localization without dense bounding-box annotations.
  - Specific model architectures, dataset splits, and benchmark metrics are intentionally withheld as ongoing, unpublished thesis research.

### Leaf Detection using Transformers (Featured Computer Vision Project)
* **Tech Stack:** PyTorch, Hugging Face Transformers, DETR, ResNet-50
* **Links:** [GitHub](https://github.com/ayush1k/leaf-detection-detr)
* **Overview:** End-to-end Vision Transformer object detection pipeline for identifying botanical leaves.
* **Key Implementations & Metrics:**
  - Fine-tuned Facebook's DEtection Transformer (**DETR**) with a **ResNet-50** backbone using **AdamW** (`lr=1e-5`), achieving **89% mAP** (mean Average Precision).
  - Implemented a custom PyTorch `collate_fn` for variable-sized image batching and target padding within Hugging Face Transformers.

---

## Applied Systems, Vision-Language & Streaming Projects

### Python Parallel Text Handling Processor (Infosys Springboard Internship Project)
* **Tech Stack:** Python, ThreadPoolExecutor, SQLite, Streamlit, Pandas, Plotly, Matplotlib, ReportLab, SMTP
* **Links:** [GitHub](https://github.com/ayush1k/Python-Parallel-Text-Handling-Processor)
* **Overview:** A modular, concurrent Python text-processing and compliance-scoring system with deduplicated storage and interactive analytics.
* **Key Implementations & Performance:**
  - Implemented parallel chunk scoring using `ThreadPoolExecutor` across **10,000+ text chunks** and **100+ configurable compliance rules** (regex, keyword, phrase, length, and casing rules) at ~100 chunks/second.
  - Added **SHA-256 hash-based deduplication** backed by an indexed **SQLite** database and a frequency-based automatic rule suggestion module.
  - Built an interactive **Streamlit** dashboard supporting live batch execution, regex/keyword search, **Plotly/Matplotlib** analytics, CSV export, automated **ReportLab PDF** reporting, and optional SMTP email alerts.

### Multi-Modal Agentic OCR & Document Intelligence Hub
* **Tech Stack:** Hugging Face, Florence-2, Python, Web UI
* **Overview:** A document intelligence dashboard combining a **Florence-2** vision-language inference engine with an interactive bounding-box visualization interface.
* **Key Implementations:**
  - Processes uploaded document images in-memory through the vision-language inference layer.
  - Extracts structured text alongside spatial bounding box coordinates `[x1, y1, x2, y2]` and dynamically renders aspect-ratio-matched overlays on a canvas layer.

### MedGemma-XRay
* **Tech Stack:** Python, Jupyter Notebook, Google MedGemma (Vision-Language Model)
* **Overview:** Automated clinical report-drafting prototype for chest X-ray interpretation.
* **Key Implementations:**
  - Uses Google's **MedGemma** vision-language model to analyze chest X-ray imagery and generate structured clinical findings and impressions.

### Urban Parking Dynamic Pricing System (Summer Analytics 2025)
* **Tech Stack:** Python, Pathway, Bokeh
* **Overview:** A real-time dynamic pricing engine built for IIT Guwahati's Summer Analytics 2025 that adjusts parking rates based on live occupancy streams and external demand signals.
* **Key Implementations:**
  - Modeled baseline occupancy pricing (`Price = Price_prev + alpha * (Occupancy / Capacity)`).
  - Used the **Pathway** streaming framework to ingest live occupancy feeds alongside external event schedules and weather data to compute dynamic rate multipliers, visualized with **Bokeh**.

### Eye Disease Classification
* **Tech Stack:** TensorFlow, EfficientNetB3, Scikit-learn
* **Links:** [GitHub](https://github.com/ayush1k/Eye-Disease-Classification-EfficientNetB3)
* **Overview:** Deep learning classification pipeline for identifying optical pathologies from retinal fundus images.
* **Key Implementations & Metrics:**
  - Fine-tuned **EfficientNetB3** with pre-trained ImageNet weights, achieving **94% accuracy** on a 4-class eye disease dataset.
  - Applied targeted data augmentation that improved minority-class F1-score by **12%**, evaluated via confusion matrices and ROC curves.

---

## Research Publications

### Intelligent Task Allocation in Autonomous Underwater Vehicle Swarms Using Ant Colony Optimization and Contract Net Protocol
* **Overview:** Research paper detailing decentralized task distribution architectures for multi-agent swarms of Autonomous Underwater Vehicles (AUVs).
* **Methodology:**
  - Combined **Ant Colony Optimization (ACO)** for heuristic path optimization with the **Contract Net Protocol (CNP)** for structured multi-agent bidding, task awarding, and execution.
  - Designed the hybrid allocation scheme to operate under underwater communication and resource constraints, minimizing task completion time and swarm energy consumption.
* **Significance:** Demonstrates research grounding in decentralized multi-agent negotiation, swarm coordination, and metaheuristic optimization.

---

## Earlier & Archival Projects

### Comparative Study of ML Algorithms
* **Tech Stack:** Scikit-learn, NumPy, Pandas
* **Overview:** Systematic benchmark comparing **10+ classical supervised and unsupervised algorithms** (Linear/Logistic Regression, Decision Trees, SVM, KNN, K-Means, DBSCAN, PCA) across 5 standard datasets.
* **Key Implementations & Metrics:**
  - Applied Grid Search and K-Fold Cross-Validation to improve baseline model performance by **8% to 15%**.

### Financial Dashboard with AI Chatbot
* **Tech Stack:** Scikit-learn, Hugging Face, Python, Web UI
* **Links:** [GitHub](https://github.com/ayush1k/Finance-App)
* **Overview:** Earlier full-stack machine learning application pairing financial trend predictions with a conversational assistant.
* **Key Implementations & Metrics:**
  - Built a Linear Regression forecasting module achieving an **$R^2$ score of 0.85** and fine-tuned **DialoGPT-medium** for financial Q&A.
  - Served serialized model predictions through a REST API to an interactive web frontend.

### AI Humanize GUI
* **Tech Stack:** Node.js, Docker, REST API, NLP, Render
* **Links:** [Live App](https://ai-humanizer-1n0f.onrender.com/)
* **Overview:** Earlier containerized Node.js web application combining rule-based NLP and semantic rewriting via REST APIs, deployed on Render.
