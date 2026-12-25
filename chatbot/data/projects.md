# Projects

## Real-Time Market Sentiment Analysis
* **Tech Stack:** PyTorch, Transformers, FinBERT, FastAPI, Redis, Python, Scikit-learn
* **Links:** [GitHub](https://github.com/ayush1k/market-sentiment-analysis)
* **Problem:** Traditional financial sentiment engines fail to process streaming SEC filings (10-K/10-Q) and news feeds in real time, introducing latency into market volatility signal detection.
* **Architecture:** Engineered a high-throughput streaming sentiment analysis pipeline utilizing fine-tuned Transformer models (FinBERT & DeBERTa) on financial disclosures, integrated with FastAPI microservices and Redis buffers for real-time disclosure ingestion.
* **Outcome:** Achieved an 88% F1-score on financial disclosure sentiment classification with a 45% reduction in signal processing latency for market volatility predictions.

## Autonomous Driving Framework
* **Tech Stack:** PyTorch, CUDA, BEV Transformation, 3D LiDAR Mapping, OpenCV, Python, C++
* **Links:** [GitHub](https://github.com/ayush1k/autonomous-driving-framework)
* **Problem:** 3D spatial perception in self-driving systems requires fusing multi-camera 2D perspective images with sparse 3D LiDAR point clouds without causing computational bottlenecks on edge hardware.
* **Architecture:** Architected a multi-modal perception framework implementing Bird's-Eye View (BEV) spatial feature transformations and 3D LiDAR data mapping architectures, fusing voxel grids with camera perspective features using PyTorch and custom CUDA accelerators.
* **Outcome:** Improved 3D bounding box tracking precision by 18% while sustaining a real-time 35 FPS inference throughput on resource-constrained hardware.

## Computer Vision Leaf Detection
* **Tech Stack:** PyTorch, Hugging Face DETR, OpenCV, Google Colab, Python, MATLAB to Python
* **Links:** [GitHub](https://github.com/ayush1k/leaf-detection-detr)
* **Problem:** Legacy botanical object detection workflows relied heavily on proprietary MATLAB scripts, limiting cloud execution scaling, GPU parallelization, and open-source model deployment.
* **Architecture:** Translated core computer vision and feature extraction components from MATLAB to a modern Python & PyTorch pipeline, executing an end-to-end Detection Transformer (DETR) object detection pipeline within Google Colab cloud environments.
* **Outcome:** Achieved an 89% mAP score on multi-class botanical leaf datasets, cutting training execution times by 60% through cloud GPU acceleration and open-source toolchain migration.

## OrbitDesk Local-First Support Agent Network
* **Tech Stack:** LangGraph, Hugging Face, Qwen2.5, PyTorch, Pydantic, Python, Pytest
* **Links:** [GitHub](https://github.com/ayush1k/local-first-support-agent)
* **Problem:** Standard customer support systems rely on costly cloud LLM APIs, exposing sensitive user data to cloud privacy risks and high operational latency for repetitive queries.
* **Architecture:** Built an autonomous, 100% local support network using LangGraph, Pydantic, and local open-weights models (Qwen2.5-0.5B & sentence-transformers), featuring an Intent Triage & Router module and deterministic vector store.
* **Outcome:** Eliminated cloud API costs and data exposure entirely while delivering zero-latency local query resolution with automated PyTest coverage verifying source citation accuracy.

## Speech Emotion Recognition with RAVDESS
* **Tech Stack:** Python, Librosa, Scikit-learn, NumPy, Matplotlib, SoundFile
* **Links:** [GitHub](https://github.com/ayush1k/Speech-Emotion-Recognition-RAVDESS)
* **Problem:** Identifying subtle human emotional states from raw acoustic speech signals requires resilient spectral feature representation across variable vocal timbres and background noise.
* **Architecture:** Formulated a multi-descriptor audio feature extraction framework in Python using Librosa to compute MFCCs, Chroma features, and Mel Spectrograms, benchmarked across SVM, Random Forest, and MLP neural networks.
* **Outcome:** Built an accurate acoustic classifier predicting 8 distinct emotional categories with an instant single-sample inference engine for arbitrary unseen audio files.

## AI-Powered Customer Complaint Management System
* **Tech Stack:** FastAPI, LangGraph, Groq API, React, Redux Toolkit, TypeScript, SQLAlchemy, Python
* **Links:** [GitHub](https://github.com/ayush1k/AI-powered-Customer-Complaint-Management-System)
* **Problem:** Manual pharmaceutical product defect processing is time-consuming, error-prone, and lacks real-time risk assessment and automated audit logging.
* **Architecture:** Designed an enterprise complaint platform with a dual-panel React 18 / Redux Toolkit UI and stateful LangGraph agent workflow powered by dual Groq LLMs (Llama-3.3-70b & Llama-3.1-8b) with FastAPI and SQLAlchemy.
* **Outcome:** Streamlined intake with 100% state-preserved natural language field editing, automated CAPA generation, and a 19-suite integration test harness.

## Plain Language Agent
* **Tech Stack:** LangGraph, Node.js, Google Gemini, Llama-3, MCP, Docker, Render
* **Links:** [Live](https://plain-language-agent.onrender.com/) | [GitHub](https://github.com/ayush1k/plain-language-agent) | [Demo](https://youtu.be/17fMWKVvcSg)
* **Problem:** Complex legal, medical, and public sector document phrasing hinders reader comprehension and compliance with target readability grade standards.
* **Architecture:** Engineered an Agentic LangGraph StateGraph (Profiler, Paraphraser, Critic) combining Google Gemini for structural evaluation and Llama-3 for rewriting, with a stdio-based Node.js MCP server providing grade-specific rules.
* **Outcome:** Automatically transforms complex input text to meet target readability grades with real-time Flesch-Kincaid delta tracking and Docker containerization on Render.

## RAG-based Digital Twin Portfolio Chatbot
* **Tech Stack:** LangChain, FastAPI, FAISS, Streamlit, Hugging Face API, Qwen
* **Links:** [GitHub](https://github.com/ayush1k/RAG-based-twin)
* **Problem:** Static portfolio websites cannot dynamically answer recruiter questions regarding specific project methodologies and timeline details in real-time.
* **Architecture:** Developed a RAG chatbot using FastAPI, LangChain (LCEL), FAISS vector store, sentence-transformers, and Qwen2.5-7B-Instruct via Hugging Face Serverless API with similarity retrieval (top_k=10) and sliding window memory.
* **Outcome:** Delivered a conversational AI twin that accurately answers recruiter queries grounded strictly in portfolio documents with zero hallucinated active role tenses.

## AI Humanize GUI
* **Tech Stack:** Node.js, Docker, Render, JavaScript, CSS3
* **Links:** [Live](https://ai-humanizer-1n0f.onrender.com/) | [GitHub](https://github.com/ayush1k/ai-humanize-gui)
* **Problem:** Machine-generated text often exhibits robotic phrasing signatures and repetitive structures that flag AI content detectors.
* **Architecture:** Engineered a hybrid dual-engine architecture in Node.js combining a fast local rule-based pattern library with an external AI Pro Mode, served through a retro-terminal GUI and containerized Docker image on Render.
* **Outcome:** Enabled instant offline pattern stripping with optional deep semantic reconstruction, offering customizable writing styles while maintaining user data privacy.

## Financial Management Dashboard
* **Tech Stack:** React.js, Flask, Firebase, Scikit-learn, PyTorch, Chart.js, Finnhub API
* **Links:** [GitHub](https://github.com/ayush1k/Financial-Management-Dashboard)
* **Problem:** Individuals struggle to track fragmented income streams, real-time stock volatility, and tax liabilities across multiple accounts.
* **Architecture:** Built a full-stack portal integrating React.js, Python Flask microservices, Firebase Firestore, Chart.js visualizations, Finnhub REST API, and Scikit-Learn linear regression models alongside a DialoGPT chatbot.
* **Outcome:** Delivered dynamic budget guardrails (80%/100% threshold alerts), real-time stock price tracking, and net income forecasting with serialized ML models.

## Eye Disease Classification using EfficientNetB3
* **Tech Stack:** Python, TensorFlow, Keras, OpenCV, Scikit-learn
* **Links:** [GitHub](https://github.com/ayush1k/Eye-Disease-Classification-EfficientNetB3)
* **Problem:** Manual ophthalmological examination of retinal fundus scans for conditions like Cataract and Glaucoma requires specialized expertise and incurs diagnostic delays.
* **Architecture:** Applied Transfer Learning with EfficientNetB3 in TensorFlow/Keras, implementing custom data augmentation, GlobalAveragePooling2D, Dropout (0.5), and EarlyStopping callbacks.
* **Outcome:** Achieved 94% classification accuracy across 4 eye pathology classes, standardizing BGR-to-RGB color channel conversion and reducing memory overhead.

## Python Parallel Text Handling Processor
* **Tech Stack:** Python, SQLite3, Streamlit, ThreadPoolExecutor, Plotly, Matplotlib, ReportLab
* **Links:** [GitHub](https://github.com/ayush1k/Python-Parallel-Text-Handling-Processor)
* **Problem:** Sequential ingestion and rule scoring of large-scale text records (10,000+ entries) create severe execution bottlenecks in data processing pipelines.
* **Architecture:** Built a multi-threaded Python engine using ThreadPoolExecutor paired with an SQLite engine featuring SHA-256 deduplication, a rule generator ("Storage Improver"), Streamlit analytics, and SMTP alerts.
* **Outcome:** Scaled processing speed to 100+ chunks/second, reducing text inference time by 60% with automated PDF reporting via ReportLab.
