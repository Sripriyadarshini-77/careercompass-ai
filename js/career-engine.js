/* ==========================================================================
   CareerCompass AI — Transparent Rule-Based Career Engine & Role Catalog
   No live AI API or external backend. All scoring rules are explicit.
   ========================================================================== */

(function (global) {
  "use strict";

  const DEGREES = [
    { value: "EEE", label: "EEE (Electrical & Electronics Engineering)" },
    { value: "CSE", label: "CSE (Computer Science Engineering)" },
    { value: "ECE", label: "ECE (Electronics & Communication Engineering)" },
    { value: "IT", label: "IT (Information Technology)" },
    { value: "Mechanical", label: "Mechanical Engineering" },
    { value: "Civil", label: "Civil Engineering" },
    { value: "Other", label: "Other Degree / Branch" }
  ];

  const INTEREST_OPTIONS = [
    "Software Development",
    "Data & Analytics",
    "Cloud & Infrastructure",
    "Artificial Intelligence & ML",
    "Electronics & Hardware",
    "Embedded Systems & IoT",
    "Power & Energy Systems",
    "Automation & Control",
    "System Design",
    "Problem Solving"
  ];

  const SKILL_OPTIONS = [
    "Python",
    "JavaScript",
    "SQL",
    "C / C++",
    "Java",
    "Git",
    "HTML/CSS",
    "Data Structures",
    "Excel",
    "Power BI",
    "Statistics",
    "Linux",
    "Cloud (AWS/Azure/GCP)",
    "Docker",
    "Machine Learning",
    "MATLAB",
    "Simulink",
    "AutoCAD",
    "PCB Design",
    "Microcontrollers",
    "Circuit Analysis",
    "Power Systems",
    "PLC / SCADA",
    "Communication"
  ];

  const JOB_ROLES = [
    {
      id: "data-analyst",
      title: "Data Analyst",
      category: "IT & Software",
      degrees: ["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "Other"],
      strongDegrees: ["CSE", "IT", "ECE"],
      interests: ["Data & Analytics", "Problem Solving"],
      requiredSkills: ["SQL", "Excel", "Python", "Statistics", "Power BI"],
      bonusSkills: ["Communication", "Git", "Data Structures"],
      keywords: ["sql", "excel", "python", "statistics", "power bi", "tableau", "dashboard", "data cleaning", "pandas", "visualization", "analytics", "reporting", "kpi"],
      tools: ["SQL (PostgreSQL / MySQL)", "Microsoft Excel", "Power BI / Tableau", "Python (Pandas, Matplotlib)", "Jupyter Notebook"],
      timeline: "3–6 months for entry-level readiness",
      description: "Transforms raw business and operational datasets into clear dashboards, reports, and actionable insights that support decision-making.",
      responsibilities: [
        "Clean, validate, and query structured data using SQL and Python.",
        "Build interactive KPI dashboards in Power BI or Tableau.",
        "Identify trends, anomalies, and business recommendations for stakeholders."
      ],
      resources: [
        { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com/" },
        { title: "roadmap.sh — Data Analyst", url: "https://roadmap.sh/data-analyst" },
        { title: "freeCodeCamp Data Analysis", url: "https://www.freecodecamp.org/learn/data-analysis-with-python/" }
      ],
      roadmap: {
        Beginner: [
          { id: "da-b1", title: "Master Excel formulas, Pivot Tables, and basic charts", detail: "Practice XLOOKUP, SUMIFS, and cleaning messy CSV files." },
          { id: "da-b2", title: "Learn SQL fundamentals (SELECT, WHERE, JOIN, GROUP BY)", detail: "Solve at least 30 practice query exercises." },
          { id: "da-b3", title: "Review descriptive statistics and probability basics", detail: "Understand mean, median, variance, correlation, and sampling." },
          { id: "da-b4", title: "Learn Python basics with Pandas for tabular data", detail: "Load CSVs, filter rows, handle missing values, and export summaries." }
        ],
        Intermediate: [
          { id: "da-i1", title: "Practice advanced SQL (CTEs, window functions, subqueries)", detail: "Analyze cohort retention, rankings, and rolling averages." },
          { id: "da-i2", title: "Build an interactive Power BI or Tableau dashboard", detail: "Connect a real public dataset and add clean filters and KPI cards." },
          { id: "da-i3", title: "Complete 2 exploratory data analysis (EDA) notebooks", detail: "Document business questions, assumptions, and key findings." },
          { id: "da-i4", title: "Learn data storytelling and concise reporting", detail: "Present insights with clear charts and plain-English takeaways." }
        ],
        Advanced: [
          { id: "da-a1", title: "Run A/B testing and hypothesis testing case studies", detail: "Calculate p-values, confidence intervals, and practical significance." },
          { id: "da-a2", title: "Automate a weekly reporting pipeline using Python + SQL", detail: "Replace manual spreadsheet copy-paste with repeatable scripts." },
          { id: "da-a3", title: "Publish a 3-project GitHub portfolio with live screenshots", detail: "Include README business summaries and reproducible notebooks." },
          { id: "da-a4", title: "Practice SQL, case-study, and dashboard critique interviews", detail: "Rehearse explaining metric choices under time constraints." }
        ]
      }
    },
    {
      id: "data-engineer",
      title: "Data Engineer",
      category: "IT & Software",
      degrees: ["CSE", "IT", "ECE", "EEE", "Other"],
      strongDegrees: ["CSE", "IT"],
      interests: ["Data & Analytics", "Cloud & Infrastructure", "System Design"],
      requiredSkills: ["Python", "SQL", "Linux", "Cloud (AWS/Azure/GCP)", "Git"],
      bonusSkills: ["Docker", "Data Structures", "Statistics"],
      keywords: ["python", "sql", "etl", "elt", "pipeline", "data warehouse", "airflow", "spark", "kafka", "aws", "gcp", "azure", "linux", "docker", "dbt", "postgresql"],
      tools: ["Python", "SQL & PostgreSQL", "Apache Airflow", "dbt", "AWS / GCP / Azure", "Docker"],
      timeline: "6–9 months for entry-level readiness",
      description: "Designs, builds, and maintains reliable data pipelines, warehouses, and storage systems that power analytics and machine learning applications.",
      responsibilities: [
        "Develop automated ETL/ELT pipelines across databases, APIs, and files.",
        "Model clean warehouse schemas optimized for analytical queries.",
        "Monitor data quality, pipeline latency, and cloud compute costs."
      ],
      resources: [
        { title: "roadmap.sh — Data Engineer", url: "https://roadmap.sh/data-engineer" },
        { title: "PostgreSQL Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
        { title: "AWS Skill Builder (Free Tier)", url: "https://skillbuilder.aws/" }
      ],
      roadmap: {
        Beginner: [
          { id: "de-b1", title: "Write clean Python scripts for CSV/JSON/API ingestion", detail: "Use requests, pathlib, logging, and error handling." },
          { id: "de-b2", title: "Learn relational database design & strong SQL", detail: "Practice normalization, indexing, joins, and window functions." },
          { id: "de-b3", title: "Get comfortable with Git and Linux command line", detail: "Use SSH, cron basics, shell scripting, and virtual environments." },
          { id: "de-b4", title: "Understand batch vs. streaming data concepts", detail: "Compare ETL and ELT architectures with simple diagrams." }
        ],
        Intermediate: [
          { id: "de-i1", title: "Learn dimensional modeling (star & snowflake schemas)", detail: "Design fact and dimension tables for an e-commerce dataset." },
          { id: "de-i2", title: "Containerize a Python ETL job with Docker", detail: "Run PostgreSQL and your pipeline together using Docker Compose." },
          { id: "de-i3", title: "Orchestrate scheduled workflows with Airflow or Prefect", detail: "Add retries, alerts, and idempotent task logic." },
          { id: "de-i4", title: "Use cloud object storage and a managed warehouse", detail: "Practice S3/GCS + BigQuery, Snowflake, or Redshift basics." }
        ],
        Advanced: [
          { id: "de-a1", title: "Transform warehouse models with dbt and automated tests", detail: "Add schema tests, documentation, and lineage graphs." },
          { id: "de-a2", title: "Explore distributed processing with PySpark", detail: "Understand partitioning, shuffles, and Parquet file formats." },
          { id: "de-a3", title: "Implement CI/CD checks and data quality monitoring", detail: "Lint SQL/Python and validate row counts and nulls automatically." },
          { id: "de-a4", title: "Build an end-to-end cloud data pipeline portfolio project", detail: "Include architecture diagram, cost notes, and sample dashboards." }
        ]
      }
    },
    {
      id: "cloud-engineer",
      title: "Cloud Engineer",
      category: "IT & Software",
      degrees: ["CSE", "IT", "ECE", "EEE", "Other"],
      strongDegrees: ["CSE", "IT", "ECE"],
      interests: ["Cloud & Infrastructure", "System Design", "Automation & Control"],
      requiredSkills: ["Linux", "Cloud (AWS/Azure/GCP)", "Docker", "Git", "Python"],
      bonusSkills: ["SQL", "Communication", "Data Structures"],
      keywords: ["aws", "azure", "gcp", "cloud", "linux", "docker", "kubernetes", "terraform", "ci/cd", "iam", "vpc", "networking", "devops", "bash", "monitoring"],
      tools: ["AWS / Azure / GCP", "Linux", "Docker & Kubernetes", "Terraform", "GitHub Actions"],
      timeline: "6–9 months for entry-level readiness",
      description: "Deploys, secures, automates, and monitors scalable cloud infrastructure so engineering teams can ship reliable applications efficiently.",
      responsibilities: [
        "Provision virtual networks, compute, storage, and IAM permissions.",
        "Containerize applications and automate deployments with CI/CD pipelines.",
        "Monitor uptime, logs, security alerts, and monthly cloud spend."
      ],
      resources: [
        { title: "roadmap.sh — DevOps / Cloud", url: "https://roadmap.sh/devops" },
        { title: "AWS Cloud Practitioner Essentials", url: "https://skillbuilder.aws/" },
        { title: "Docker Official Get Started Guide", url: "https://docs.docker.com/get-started/" }
      ],
      roadmap: {
        Beginner: [
          { id: "ce-b1", title: "Master Linux administration fundamentals", detail: "Permissions, processes, systemd services, SSH, and shell scripting." },
          { id: "ce-b2", title: "Learn core computer networking", detail: "IP addressing, DNS, HTTP/HTTPS, ports, firewalls, and subnets." },
          { id: "ce-b3", title: "Learn Git workflows and basic Python or Bash automation", detail: "Write small scripts to parse logs and check service health." },
          { id: "ce-b4", title: "Create a free-tier cloud account and explore IAM & billing", detail: "Always configure billing alerts before launching resources." }
        ],
        Intermediate: [
          { id: "ce-i1", title: "Deploy a web app using compute, storage, and managed DB", detail: "Practice VPC security groups, load balancers, and SSL certificates." },
          { id: "ce-i2", title: "Containerize multi-service apps with Docker & Compose", detail: "Optimize image sizes with multi-stage builds." },
          { id: "ce-i3", title: "Build a CI/CD pipeline using GitHub Actions", detail: "Automate linting, testing, image builds, and deployments." },
          { id: "ce-i4", title: "Set up centralized logs, metrics, and uptime alarms", detail: "Use CloudWatch, Prometheus/Grafana, or Azure Monitor." }
        ],
        Advanced: [
          { id: "ce-a1", title: "Learn Infrastructure as Code (Terraform)", detail: "Define repeatable, version-controlled cloud environments." },
          { id: "ce-a2", title: "Practice Kubernetes fundamentals", detail: "Deployments, Services, Ingress, ConfigMaps, and Secrets." },
          { id: "ce-a3", title: "Apply cloud security & least-privilege design", detail: "Rotate secrets, encrypt storage, and audit IAM policies." },
          { id: "ce-a4", title: "Prepare for an associate cloud certification", detail: "Validate practical hands-on architecture knowledge." }
        ]
      }
    },
    {
      id: "software-developer",
      title: "Software Developer",
      category: "IT & Software",
      degrees: ["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "Other"],
      strongDegrees: ["CSE", "IT", "ECE"],
      interests: ["Software Development", "Problem Solving", "System Design"],
      requiredSkills: ["JavaScript", "Data Structures", "Git", "HTML/CSS", "SQL"],
      bonusSkills: ["Python", "Java", "Docker", "Communication"],
      keywords: ["javascript", "typescript", "python", "java", "c++", "html", "css", "react", "node", "api", "rest", "sql", "git", "data structures", "algorithms", "testing", "software"],
      tools: ["VS Code", "Git & GitHub", "Node.js / Python / Java", "PostgreSQL / MongoDB", "Browser DevTools"],
      timeline: "4–8 months for entry-level readiness",
      description: "Designs, writes, tests, and maintains software applications across web, backend APIs, and desktop platforms.",
      responsibilities: [
        "Translate user requirements into clean, maintainable, tested code.",
        "Build responsive interfaces and reliable REST APIs backed by databases.",
        "Debug issues, review pull requests, and collaborate in agile teams."
      ],
      resources: [
        { title: "MDN Web Docs", url: "https://developer.mozilla.org/" },
        { title: "roadmap.sh — Full Stack", url: "https://roadmap.sh/full-stack" },
        { title: "freeCodeCamp Curriculum", url: "https://www.freecodecamp.org/" }
      ],
      roadmap: {
        Beginner: [
          { id: "sd-b1", title: "Build strong foundations in one primary language", detail: "Variables, functions, OOP, error handling, and clean code style." },
          { id: "sd-b2", title: "Learn HTML5, CSS3, and responsive layout fundamentals", detail: "Practice Flexbox, Grid, accessibility, and semantic markup." },
          { id: "sd-b3", title: "Use Git & GitHub daily for version control", detail: "Practice branches, commits, pull requests, and resolving conflicts." },
          { id: "sd-b4", title: "Understand arrays, hash maps, stacks, queues, and sorting", detail: "Solve beginner problem-solving exercises consistently." }
        ],
        Intermediate: [
          { id: "sd-i1", title: "Build interactive apps with JavaScript & REST APIs", detail: "Master async/await, fetch, form validation, and state management." },
          { id: "sd-i2", title: "Create a backend API with SQL database persistence", detail: "Implement CRUD endpoints, validation, and safe error handling." },
          { id: "sd-i3", title: "Write automated unit and integration tests", detail: "Test happy paths, edge cases, and invalid inputs." },
          { id: "sd-i4", title: "Deploy 2 full working projects with clear README docs", detail: "Host frontend on GitHub Pages and document setup steps." }
        ],
        Advanced: [
          { id: "sd-a1", title: "Study core system design (caching, queues, indexing)", detail: "Learn how to scale reads, writes, and background jobs." },
          { id: "sd-a2", title: "Improve web security & performance fundamentals", detail: "Prevent XSS/SQLi, optimize bundle size, and audit accessibility." },
          { id: "sd-a3", title: "Contribute to an open-source project or team codebase", detail: "Practice reading unfamiliar code and responding to code reviews." },
          { id: "sd-a4", title: "Prepare DSA patterns and behavioral interview stories", detail: "Practice walking through trade-offs clearly out loud." }
        ]
      }
    },
    {
      id: "ai-ml-engineer",
      title: "AI/ML Engineer",
      category: "IT & Software",
      degrees: ["CSE", "IT", "ECE", "EEE", "Mechanical", "Other"],
      strongDegrees: ["CSE", "IT", "ECE"],
      interests: ["Artificial Intelligence & ML", "Data & Analytics", "Problem Solving"],
      requiredSkills: ["Python", "Machine Learning", "Statistics", "SQL", "Git"],
      bonusSkills: ["Data Structures", "Cloud (AWS/Azure/GCP)", "Docker", "MATLAB"],
      keywords: ["python", "machine learning", "deep learning", "pytorch", "tensorflow", "scikit-learn", "nlp", "computer vision", "statistics", "linear algebra", "pandas", "numpy", "model", "evaluation"],
      tools: ["Python (NumPy, Pandas, scikit-learn)", "PyTorch / TensorFlow", "Jupyter / Colab", "Git", "FastAPI / Docker"],
      timeline: "8–12 months for entry-level readiness",
      description: "Trains, evaluates, and deploys machine learning models to solve prediction, classification, vision, and language problems in real products.",
      responsibilities: [
        "Prepare clean training datasets and engineer meaningful features.",
        "Train, tune, and evaluate supervised and deep learning models.",
        "Package models into reliable APIs and monitor drift in production."
      ],
      resources: [
        { title: "roadmap.sh — AI and Data Scientist", url: "https://roadmap.sh/ai-data-scientist" },
        { title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course" },
        { title: "scikit-learn Official User Guide", url: "https://scikit-learn.org/stable/user_guide.html" }
      ],
      roadmap: {
        Beginner: [
          { id: "ml-b1", title: "Master Python, NumPy, Pandas, and Matplotlib", detail: "Practice vectorized operations and data visualization." },
          { id: "ml-b2", title: "Review linear algebra, calculus, and probability basics", detail: "Focus on matrices, gradients, distributions, and Bayes rule." },
          { id: "ml-b3", title: "Learn SQL and data cleaning workflows", detail: "Handle missing values, outliers, encoding, and scaling." },
          { id: "ml-b4", title: "Understand train/validation/test splits and overfitting", detail: "Prevent data leakage before training any model." }
        ],
        Intermediate: [
          { id: "ml-i1", title: "Build classical ML models with scikit-learn", detail: "Linear/logistic regression, decision trees, random forests, and XGBoost." },
          { id: "ml-i2", title: "Master evaluation metrics beyond accuracy", detail: "Precision, recall, F1, ROC-AUC, RMSE, and confusion matrices." },
          { id: "ml-i3", title: "Learn neural network fundamentals in PyTorch", detail: "Build a clean training loop, loss function, and optimizer." },
          { id: "ml-i4", title: "Complete 2 end-to-end applied ML projects", detail: "Include error analysis comparing baseline vs. tuned models." }
        ],
        Advanced: [
          { id: "ml-a1", title: "Specialize in NLP, Computer Vision, or Time Series", detail: "Fine-tune a pretrained model on a realistic domain dataset." },
          { id: "ml-a2", title: "Serve a trained model behind a FastAPI + Docker service", detail: "Add input validation, logging, and latency checks." },
          { id: "ml-a3", title: "Learn experiment tracking and model reproducibility", detail: "Track seeds, hyperparameters, and dataset versions." },
          { id: "ml-a4", title: "Study responsible AI, bias checks, and model monitoring", detail: "Explain limitations clearly in model cards and READMEs." }
        ]
      }
    },
    {
      id: "electrical-design-engineer",
      title: "Electrical Design Engineer",
      category: "Core Engineering",
      degrees: ["EEE", "ECE", "Mechanical", "Civil", "Other"],
      strongDegrees: ["EEE"],
      interests: ["Electronics & Hardware", "Power & Energy Systems", "Automation & Control"],
      requiredSkills: ["AutoCAD", "Circuit Analysis", "Power Systems", "MATLAB", "Communication"],
      bonusSkills: ["PCB Design", "PLC / SCADA", "Simulink", "Excel"],
      keywords: ["autocad", "electrical", "sld", "single line diagram", "switchgear", "transformer", "cable sizing", "lighting", "revit", "etap", "circuit", "iec", "ieee", "panel", "earthing"],
      tools: ["AutoCAD Electrical", "ETAP / Dialux", "MATLAB / Simulink", "Revit MEP", "Excel Engineering Sheets"],
      timeline: "4–8 months for entry-level readiness",
      description: "Designs safe, code-compliant electrical distribution systems, control panels, lighting layouts, and equipment schematics for buildings and industrial plants.",
      responsibilities: [
        "Prepare Single Line Diagrams (SLDs), wiring schematics, and panel schedules.",
        "Perform load calculations, cable sizing, and short-circuit/voltage-drop checks.",
        "Coordinate drawings with civil, mechanical, and site engineering teams."
      ],
      resources: [
        { title: "MIT OpenCourseWare — Circuits & Electronics", url: "https://ocw.mit.edu/" },
        { title: "NPTEL Electrical Engineering Courses", url: "https://nptel.ac.in/" },
        { title: "KiCad Free Open-Source EDA Docs", url: "https://docs.kicad.org/" }
      ],
      roadmap: {
        Beginner: [
          { id: "ed-b1", title: "Strengthen AC/DC circuit analysis and 3-phase theory", detail: "Practice power factor, impedance, and balanced/unbalanced loads." },
          { id: "ed-b2", title: "Learn to read and draw Single Line Diagrams (SLDs)", detail: "Recognize standard IEC/ANSI symbols for breakers and transformers." },
          { id: "ed-b3", title: "Build proficiency in AutoCAD Electrical basics", detail: "Practice layers, blocks, title blocks, and clean schematic layouts." },
          { id: "ed-b4", title: "Learn electrical safety, earthing, and protection fundamentals", detail: "Understand MCB, MCCB, RCCB, relays, and grounding principles." }
        ],
        Intermediate: [
          { id: "ed-i1", title: "Perform load estimation and cable sizing calculations", detail: "Build reusable Excel sheets verifying voltage drop and derating." },
          { id: "ed-i2", title: "Design a complete lighting and power layout for a floor plan", detail: "Check lux requirements and distribution board balancing." },
          { id: "ed-i3", title: "Model basic distribution networks in ETAP or MATLAB", detail: "Simulate load flow and fault current scenarios." },
          { id: "ed-i4", title: "Study control panel wiring and BOM (Bill of Materials) prep", detail: "Learn component ratings, busbars, and clear wire ferruling." }
        ],
        Advanced: [
          { id: "ed-a1", title: "Learn relevant national and international standards", detail: "Review IEC / IEEE / NEC guidelines applicable to your target region." },
          { id: "ed-a2", title: "Coordinate protection grading and arc-flash awareness", detail: "Verify breaker trip curves prevent nuisance outages." },
          { id: "ed-a3", title: "Explore BIM/Revit MEP basics for interdisciplinary projects", detail: "Understand cable tray routing and clash detection." },
          { id: "ed-a4", title: "Assemble a CAD & calculation portfolio of 2 sample projects", detail: "Export crisp PDFs with design assumptions and BOQ tables." }
        ]
      }
    },
    {
      id: "embedded-systems-engineer",
      title: "Embedded Systems Engineer",
      category: "Hybrid",
      degrees: ["ECE", "EEE", "CSE", "IT", "Mechanical", "Other"],
      strongDegrees: ["ECE", "EEE"],
      interests: ["Embedded Systems & IoT", "Electronics & Hardware", "Automation & Control"],
      requiredSkills: ["C / C++", "Microcontrollers", "Circuit Analysis", "PCB Design", "Git"],
      bonusSkills: ["Python", "Linux", "MATLAB", "Data Structures"],
      keywords: ["embedded", "c", "c++", "microcontroller", "stm32", "esp32", "arduino", "arm", "rtos", "uart", "spi", "i2c", "can", "pcb", "kicad", "firmware", "iot", "oscilloscope"],
      tools: ["C / C++ & GCC", "STM32 / ESP32 / ARM Cortex", "KiCad", "Git", "Logic Analyzer & Oscilloscope"],
      timeline: "6–10 months for entry-level readiness",
      description: "Develops reliable low-level firmware and hardware interfaces for microcontrollers, IoT devices, automotive controllers, and industrial electronics.",
      responsibilities: [
        "Write deterministic C/C++ firmware for microcontrollers and sensors.",
        "Integrate communication protocols such as UART, SPI, I2C, and CAN.",
        "Bring up custom PCBs and debug timing or signal issues on the bench."
      ],
      resources: [
        { title: "KiCad Official Documentation", url: "https://docs.kicad.org/" },
        { title: "MIT OCW — Computation & Electronics", url: "https://ocw.mit.edu/" },
        { title: "FreeRTOS Official Learning Docs", url: "https://www.freertos.org/Documentation/00-Overview" }
      ],
      roadmap: {
        Beginner: [
          { id: "es-b1", title: "Master C programming pointers, structs, and bit operations", detail: "Understand volatile, memory layout, and integer overflow." },
          { id: "es-b2", title: "Review digital electronics and basic analog interfacing", detail: "Pull-ups, voltage dividers, op-amps, transistors, and ADCs." },
          { id: "es-b3", title: "Program GPIO, timers, PWM, and interrupts on a dev board", detail: "Move beyond delay() loops to interrupt-driven designs." },
          { id: "es-b4", title: "Use a multimeter and read microcontroller datasheets", detail: "Practice verifying pinouts, clock trees, and electrical limits." }
        ],
        Intermediate: [
          { id: "es-i1", title: "Implement UART, SPI, and I2C sensor drivers from scratch", detail: "Write clean, modular hardware abstraction layers in C." },
          { id: "es-i2", title: "Design and lay out a 2-layer PCB in KiCad", detail: "Run ERC/DRC checks, decoupling placement, and ground pours." },
          { id: "es-i3", title: "Learn FreeRTOS tasks, queues, semaphores, and mutexes", detail: "Build a responsive multi-task firmware architecture." },
          { id: "es-i4", title: "Debug firmware using GDB, SWD/JTAG, and logic analyzers", detail: "Inspect live bus waveforms instead of guessing." }
        ],
        Advanced: [
          { id: "es-a1", title: "Optimize power consumption and sleep modes for battery IoT", detail: "Measure active vs. deep-sleep current profiles." },
          { id: "es-a2", title: "Explore Embedded Linux or CAN bus automotive protocols", detail: "Build a bootloader or networked telemetry node." },
          { id: "es-a3", title: "Add unit tests and CI builds for hardware-independent modules", detail: "Mock peripheral registers to run tests on your laptop." },
          { id: "es-a4", title: "Document 2 end-to-end firmware + PCB projects on GitHub", detail: "Include block diagrams, schematics, demo videos, and test notes." }
        ]
      }
    },
    {
      id: "power-systems-engineer",
      title: "Power Systems Engineer",
      category: "Core Engineering",
      degrees: ["EEE", "Mechanical", "ECE", "Other"],
      strongDegrees: ["EEE"],
      interests: ["Power & Energy Systems", "Automation & Control", "Problem Solving"],
      requiredSkills: ["Power Systems", "MATLAB", "Simulink", "Circuit Analysis", "Excel"],
      bonusSkills: ["AutoCAD", "PLC / SCADA", "Python", "Communication"],
      keywords: ["power systems", "load flow", "short circuit", "protection", "relay", "substation", "transmission", "distribution", "renewable", "solar", "grid", "matlab", "simulink", "etap", "scada", "transformer"],
      tools: ["MATLAB / Simulink", "ETAP / PSS/E / PSCAD", "AutoCAD", "Python (pandapower)", "SCADA Overview"],
      timeline: "6–9 months for entry-level readiness",
      description: "Analyzes, models, and protects electrical generation, transmission, substation, and renewable energy grid systems for safe and stable operation.",
      responsibilities: [
        "Run load-flow, short-circuit, harmonic, and transient stability studies.",
        "Configure protective relay coordination for substations and feeders.",
        "Evaluate grid integration of solar, wind, and battery storage assets."
      ],
      resources: [
        { title: "NPTEL Power System Analysis", url: "https://nptel.ac.in/" },
        { title: "MIT OpenCourseWare — Energy & Power", url: "https://ocw.mit.edu/" },
        { title: "pandapower Open-Source Docs", url: "https://www.pandapower.org/" }
      ],
      roadmap: {
        Beginner: [
          { id: "ps-b1", title: "Master per-unit system, transformers, and transmission lines", detail: "Solve admittance matrix (Y-bus) and line parameter examples." },
          { id: "ps-b2", title: "Review power electronics basics (rectifiers, inverters)", detail: "Essential for solar PV, EV chargers, and HVDC links." },
          { id: "ps-b3", title: "Learn MATLAB fundamentals for matrix & circuit solving", detail: "Plot voltage profiles, waveforms, and phasor relationships." },
          { id: "ps-b4", title: "Understand substation equipment and busbar arrangements", detail: "CTs, PTs, circuit breakers, isolators, and lightning arresters." }
        ],
        Intermediate: [
          { id: "ps-i1", title: "Model and solve load-flow studies (Gauss-Seidel / Newton-Raphson)", detail: "Implement a 3–5 bus test network in MATLAB or pandapower." },
          { id: "ps-i2", title: "Perform symmetrical & unsymmetrical fault analysis", detail: "Calculate fault currents using symmetrical components." },
          { id: "ps-i3", title: "Simulate renewable grid-tie systems in Simulink", detail: "Study MPPT control, reactive power, and grid voltage support." },
          { id: "ps-i4", title: "Learn protection relay coordination basics", detail: "Overcurrent, distance, and differential protection principles." }
        ],
        Advanced: [
          { id: "ps-a1", title: "Analyze power quality, harmonics, and transient stability", detail: "Evaluate damping, swing equation, and filter sizing." },
          { id: "ps-a2", title: "Explore SCADA, IEC 61850, and smart grid automation", detail: "Understand how substations exchange telemetry and trip commands." },
          { id: "ps-a3", title: "Automate power network studies using Python", detail: "Run contingency analysis scenarios on IEEE standard test feeders." },
          { id: "ps-a4", title: "Publish 2 technical study reports with plots and diagrams", detail: "Include IEEE 9-bus or 14-bus results and mitigation recommendations." }
        ]
      }
    }
  ];

  function normalizeText(value) {
    return String(value || "").trim().toLowerCase();
  }

  function getRoleById(roleId) {
    return JOB_ROLES.find(function (role) {
      return role.id === roleId;
    }) || null;
  }

  function getTotalMilestones(role) {
    if (!role || !role.roadmap) return 0;
    return Object.keys(role.roadmap).reduce(function (sum, stage) {
      return sum + role.roadmap[stage].length;
    }, 0);
  }

  /**
   * Transparent rule-based recommendation engine.
   * Weights (total = 100):
   * - Degree alignment: up to 25 points
   * - Interest overlap: up to 25 points
   * - Skill overlap (required + bonus): up to 35 points
   * - Career goal alignment: up to 15 points
   */
  function recommendCareers(profile) {
    var degree = profile.degree || "Other";
    var goal = profile.goal || "Both";
    var experience = profile.experience || "Beginner";
    var interests = Array.isArray(profile.interests) ? profile.interests : [];
    var rawSkills = Array.isArray(profile.skills) ? profile.skills : [];
    var userSkillsLower = rawSkills.map(normalizeText);

    return JOB_ROLES.map(function (role) {
      var reasons = [];
      var score = 0;

      // 1. Degree alignment (0 - 25)
      var degreeScore = 8;
      if (role.strongDegrees.indexOf(degree) !== -1) {
        degreeScore = 25;
        reasons.push("Strong academic fit for " + degree + " graduates.");
      } else if (role.degrees.indexOf(degree) !== -1) {
        degreeScore = 16;
        reasons.push("Accessible transition path from " + degree + " with focused skill building.");
      } else {
        reasons.push("Requires bridging core prerequisites outside a typical " + degree + " syllabus.");
      }
      score += degreeScore;

      // 2. Interest overlap (0 - 25)
      var matchedInterests = role.interests.filter(function (item) {
        return interests.indexOf(item) !== -1;
      });
      var interestScore = role.interests.length > 0
        ? Math.round((matchedInterests.length / role.interests.length) * 25)
        : 10;
      score += interestScore;
      if (matchedInterests.length > 0) {
        reasons.push("Matches your stated interest in " + matchedInterests.join(", ") + ".");
      }

      // 3. Skill overlap (0 - 35)
      var matchedSkills = [];
      var missingSkills = [];

      role.requiredSkills.forEach(function (skill) {
        var normSkill = normalizeText(skill);
        var found = userSkillsLower.some(function (u) {
          return u === normSkill || (u.length >= 3 && (normSkill.indexOf(u) !== -1 || u.indexOf(normSkill) !== -1));
        });
        if (found) {
          matchedSkills.push(skill);
        } else {
          missingSkills.push(skill);
        }
      });

      var matchedBonus = role.bonusSkills.filter(function (skill) {
        var normSkill = normalizeText(skill);
        return userSkillsLower.some(function (u) {
          return u === normSkill || (u.length >= 3 && (normSkill.indexOf(u) !== -1 || u.indexOf(normSkill) !== -1));
        });
      });

      var reqPoints = role.requiredSkills.length > 0
        ? (matchedSkills.length / role.requiredSkills.length) * 28
        : 0;
      var bonusPoints = role.bonusSkills.length > 0
        ? Math.min(7, (matchedBonus.length / role.bonusSkills.length) * 7)
        : 0;
      var skillScore = Math.round(reqPoints + bonusPoints);
      score += skillScore;

      if (matchedSkills.length > 0) {
        reasons.push("You already have " + matchedSkills.length + " of " + role.requiredSkills.length + " core skills (" + matchedSkills.join(", ") + ").");
      } else {
        reasons.push("No core role skills listed yet — start with the Beginner roadmap stage.");
      }

      // 4. Career goal alignment (0 - 15)
      var goalScore = 8;
      if (goal === "Both") {
        goalScore = 13;
        reasons.push("Fits your open goal across IT and core engineering tracks.");
      } else if (goal === role.category) {
        goalScore = 15;
        reasons.push("Directly aligned with your " + goal + " career goal.");
      } else if (role.category === "Hybrid") {
        goalScore = 12;
        reasons.push("Hybrid role bridging software and core engineering.");
      } else {
        goalScore = 4;
        reasons.push("Different track from your primary goal (" + goal + "), shown for comparison.");
      }
      score += goalScore;

      // Subtle transparent note for experience
      if (experience === "Beginner" && missingSkills.length >= 3) {
        reasons.push("Suggested focus: begin with Beginner milestones before applying.");
      }

      var finalScore = Math.max(15, Math.min(99, score));

      return {
        role: role,
        score: finalScore,
        breakdown: {
          degree: degreeScore,
          interests: interestScore,
          skills: skillScore,
          goal: goalScore
        },
        matchedSkills: matchedSkills,
        matchedBonus: matchedBonus,
        missingSkills: missingSkills,
        matchedInterests: matchedInterests,
        reasons: reasons
      };
    }).sort(function (a, b) {
      return b.score - a.score;
    });
  }

  global.CareerEngine = {
    DEGREES: DEGREES,
    INTEREST_OPTIONS: INTEREST_OPTIONS,
    SKILL_OPTIONS: SKILL_OPTIONS,
    JOB_ROLES: JOB_ROLES,
    getRoleById: getRoleById,
    getTotalMilestones: getTotalMilestones,
    recommendCareers: recommendCareers
  };
})(window);
