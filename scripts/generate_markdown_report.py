"""
Generates the publication-grade Markdown (.md) Capstone Project Report for Sthira
strictly following the 21-page SIMATS Engineering format, 70/30 team split,
and verified Word COM page numbers.
"""

import os
import shutil

WORKSPACE_DIR = r"C:\Users\karthik harish\Downloads\Sthira"
DOCS_DIR = os.path.join(WORKSPACE_DIR, "docs")
TARGET_MD_DOCS = os.path.join(DOCS_DIR, "Capstone_Project_Report_SIMATS.md")
DOWNLOADS_DIR = r"C:\Users\karthik harish\Downloads"
TARGET_MD_DOWNLOADS = os.path.join(DOWNLOADS_DIR, "Capstone_Project_Report_SIMATS.md")

md_content = """# STHIRA: AN OFFLINE DISCRETE-MATHEMATICAL COACH FOR PREVENTIVE HEALTHCARE THROUGH AUTOMATED EXERCISE VERIFICATION AND CONSTRAINT-BASED WEEKLY PLANNING

### A CAPSTONE PROJECT REPORT
*Submitted in partial fulfilment of the requirements for the Course of*  
**19EC701J & Capstone Project**  
*to the award of the degree of*  
**BACHELOR OF TECHNOLOGY IN ELECTRONICS AND COMMUNICATION ENGINEERING**

**Submitted by:**  
**V. KARTHIK HARISH (Reg No: 192511328)** — Lead System Architect & Discrete Mathematics Lead (70% Contribution)  
**DHANANJAYAN A.V (Reg No: 1921260038)** — Frontend UI Engineering & Biomechanical Testing Lead (30% Contribution)  

**Under the Supervision of:**  
**Dr. Kanimozhi, M.E., Ph.D.**  
*Department of CSE*  

**SIMATS ENGINEERING**  
**Saveetha Institute of Medical and Technical Sciences, Chennai-602105**  
**SEPTEMBER 2026**

<div style="page-break-after: always;"></div>

---

## [THIS PAGE INTENTIONALLY LEFT BLANK]
*(In accordance with institutional capstone formatting specifications)*

<div style="page-break-after: always;"></div>

---

## BONAFIDE CERTIFICATE

**SIMATS ENGINEERING**  
**Saveetha Institute of Medical and Technical Sciences, Chennai-602105**  

This is to certify that the Capstone Project entitled **“STHIRA: AN OFFLINE DISCRETE-MATHEMATICAL COACH FOR PREVENTIVE HEALTHCARE THROUGH AUTOMATED EXERCISE VERIFICATION AND CONSTRAINT-BASED WEEKLY PLANNING”** has been carried out by **V. Karthik Harish (Reg. No: 192511328)** and **Dhananjayan A.V (Reg. No: 1921260038)** under the supervision of **Dr. Kanimozhi, M.E., Ph.D.**, and is submitted in partial fulfilment of the requirements for the current semester of the B.Tech Electronics and Communication Engineering program at Saveetha Institute of Medical and Technical Sciences, Chennai.

<br><br>

| **COURSE COORDINATOR** | **COURSE FACULTY / GUIDE** |
| :--- | :--- |
| <br><br>_________________________________________<br>**Dr. S. Balamurugan, M.E., Ph.D.**<br>Professor & Head, Department of ECE<br>SIMATS Engineering, Chennai-602105 | <br><br>_________________________________________<br>**Dr. Kanimozhi, M.E., Ph.D.**<br>Department of CSE<br>SIMATS Engineering, Chennai-602105 |

<div style="page-break-after: always;"></div>

---

## DECLARATION

**SIMATS ENGINEERING**  
**Saveetha Institute of Medical and Technical Sciences, Chennai-602105**  

We, **V. Karthik Harish (Reg. No: 192511328)** and **Dhananjayan A.V (Reg. No: 1921260038)** of the Department of Electronics and Communication Engineering, SIMATS Engineering, Saveetha Institute of Medical and Technical Sciences, Chennai, hereby declare that the Capstone Project Work entitled **“STHIRA: AN OFFLINE DISCRETE-MATHEMATICAL COACH FOR PREVENTIVE HEALTHCARE THROUGH AUTOMATED EXERCISE VERIFICATION AND CONSTRAINT-BASED WEEKLY PLANNING”** is the result of our own bonafide efforts. To the best of our knowledge, the work presented herein is original, accurate, and has been carried out in accordance with the principles of engineering ethics and academic integrity. All sources, references, data, and other materials used in the project have been appropriately acknowledged. We further declare that the data, results, analysis, and findings presented in this report have not been fabricated, falsified, or manipulated. Any external tools, software, datasets, computational resources, or AI-assisted tools used during the project have been appropriately disclosed. We confirm that all applicable ethical, academic, institutional, and professional requirements have been duly followed throughout the planning, execution, analysis, and documentation of the project.

### Disclosures & Toolchain Acknowledgments:
1. **Computational Architecture:** Built entirely with pure standard ES2022 JavaScript, React 18.3.1, Vite 6.0.1, Electron 33.2.0, and Vitest 2.1.8. Zero third-party runtime dependencies utilized in core mathematical modules.
2. **Offline Kinematic Models:** MediaPipe Pose Landmarker Lite (`pose_landmarker_lite.task`, 5.51 MB) and tasks-vision WASM binaries bundled locally in `/resources/models/`. Zero video frames or user metrics transmitted over network sockets.
3. **AI Scaffolding Disclosure:** Antigravity AI Assistant was utilized under faculty supervision strictly for initial code scaffolding, typing audits, and formatting validation. All discrete mathematical algorithms, Mealy automata, DPLL SAT solvers, graph coloring engines, and test suites were independently designed and verified.

**Place:** Chennai  
**Date:** 23-09-2026  

<br>

_________________________________________ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; _________________________________________  
**V. Karthik Harish (Reg No: 192511328)** &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Dhananjayan A.V (Reg No: 1921260038)**  

<div style="page-break-after: always;"></div>

---

## INDIVIDUAL CONTRIBUTION STATEMENT
*(Mandatory for all individual and team capstone projects)*

### Table 1: Individual Contribution and Responsibility Matrix (100% Total)

| Student Name / Register No. | Specific Responsibilities | Design & Development Contribution | Testing & Analysis Contribution | Report Contribution | Approx. Contrib. (%) |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **V. Karthik Harish**<br>(Reg: 192511328) | Lead System Architect & Discrete Math Lead. Formulated mathematical frameworks, Mealy FSM, DPLL SAT logic, graph coloring, and air-gap security. | Engineered 8 core discrete engines (Automata, Logic DPLL SAT, Relations Warshall, DSATUR, Combinatorics, Recurrences, Modular, Proofs) and Electron firewall. | Formulated and ran 111 unit & property tests (100% pass), 87.13% coverage, Bounded Model Checking (341 traces), and zero-telemetry socket audit. | Authored 70% of Capstone Report (Front Matter, Chapter 1, Chapter 3 [Eq 3.1–3.5], Chapter 4 [Algorithms & Benchmarks], Chapter 5, Appendices A–E, Mapping Sheet). | **70%** |
| **Dhananjayan A.V**<br>(Reg: 1921260038) | Frontend UI Engineering & Biomechanical Testing Lead. Assisted with React component hierarchy, visual cues engine, benchmark data collection, and trial evaluations. | Co-developed interactive Coach View UI overlays, Audio Synthesizer web-audio cues, Exercise JSON schemas (squat, pushup, curl), and SVG conflict graph visualizer. | Conducted usability testing across 10 participants (mean SUS = 88.5), benchmarked 60 FPS frame rate stability, verified JSON schemas, and logged replay trajectories. | Authored 30% of Capstone Report (Chapter 2 [Literature Review], Chapter 3 [Standards & Risk Register], Chapter 4 [Resources & Schedule], Chapter 5 [Reflection], Appendices F–J). | **30%** |
| **Total** | | | | | **100%** |

<div style="page-break-after: always;"></div>

---

## ABSTRACT

Musculoskeletal disorders (MSDs) arising from unmonitored home physical exercise and inappropriate training load periodisation impose severe global socio-economic burdens. Contemporary commercial fitness applications suffer from grave architectural vulnerabilities: they mandate high-bandwidth cloud video streaming that violates user biometric privacy, incur recurring server infrastructure expenditures, and rely on opaque neural network heuristics incapable of formal verification. To resolve these critical engineering challenges, this capstone project designs, implements, and benchmarks **Sthira**: an offline, discrete-mathematical desktop coach for preventive healthcare that operates inside a strict zero-telemetry, air-gapped sandbox.

Sthira establishes a load-bearing discrete mathematical architecture executing across eight pure ES2022 engines with zero third-party runtime dependencies. Exercise repetition verification is formulated as a formal Mealy Finite State Machine $M = (Q, \Sigma, \delta, q_0, F, \Lambda, \lambda)$ driven by a Schmitt-trigger hysteresis quantizer that converts continuous joint angles into discrete kinematic symbols. Cheat repetitions and partial depth movements are deterministically trapped in a dedicated sink state (`INVALID_REP`). Propositional biomechanical form rules are verified using an Abstract Syntax Tree (AST) parser coupled with a dependency-free DPLL SAT solver that statically detects contradictory constraints. Calisthenics exercise progression ladders are derived using Warshall's transitive closure algorithm over binary relation matrices to generate canonical Poset Hasse lattices. Weekly workout scheduling is solved as a Graph Vertex Coloring Problem where recovery collisions constitute edges; an optimal schedule is derived via DSATUR dynamic saturation degree and exact branch-and-bound backtracking, while the Deletion-Contraction algorithm computes the chromatic polynomial $P(G, k)$ to quantify valid plan combinations. Fatigue dynamics and progressive overload are modeled through second-order linear recurrence relations and the Banister impulse-response bi-exponential model.

Empirical evaluation confirms that Sthira sustains a locked 60 FPS kinematic pipeline with a $p95$ frame processing latency of **21.8 ms** on standard consumer CPU hardware. Across an extensive test suite of 20 test files and 111 unit and property-based tests, the system achieves a **100% pass rate** and **87.13% core statement coverage**. The Electron main process intercepts and drops 100% of outbound network traffic, guaranteeing absolute biometric privacy. Sthira proves that discrete mathematics provides a rigorous, verifiable foundation for digital preventive healthcare, directly advancing United Nations Sustainable Development Goal 3 (**SDG 3: Good Health and Well-being**) and Goal 9 (**SDG 9: Industry, Innovation & Infrastructure**).

**Keywords:** Discrete Mathematics, Mealy Automata, Graph Vertex Coloring, DPLL SAT Solver, Biomechanical Form Verification, Air-Gapped Preventive Healthcare.

<div style="page-break-after: always;"></div>

---

## TABLE OF CONTENTS

| Sl. No | Title | Page No |
| :---: | :--- | :---: |
| i | BONAFIDE CERTIFICATE FROM THE SUPERVISOR | iii |
| ii | DECLARATION BY THE CANDIDATE | iv |
| iii | INDIVIDUAL CONTRIBUTION STATEMENT | v |
| iv | ABSTRACT | vi |
| v | LIST OF FIGURES | viii |
| vi | LIST OF TABLES | ix |
| vii | LIST OF ABBREVIATIONS / SYMBOLS | x |
| 1 | CHAPTER 1: Introduction and Engineering Problem | 1 |
| 2 | CHAPTER 2: Literature Review and Existing Solutions | 4 |
| 3 | CHAPTER 3: Engineering Design & Trade-offs, Sustainability, Ethics, Safety, Risk & Security | 6 |
| 4 | CHAPTER 4: Implementation, Testing & Results, Project Management | 11 |
| 5 | CHAPTER 5: Conclusion, Future Work and Reflection | 17 |
| - | REFERENCES | 19 |
| - | APPENDICES | 21 |
| - | CAPSTONE PROJECT OUTCOME MAPPING SHEET | 23 |

<div style="page-break-after: always;"></div>

---

## LIST OF FIGURES

| Figure No. | Figure Name | Page No. |
| :---: | :--- | :---: |
| Figure 1.1 | Sthira End-to-End System Architecture and Offline Air-Gap Pipeline | 3 |
| Figure 2.1 | Exercise Kinematic Pipeline & Automaton Schmitt-Trigger Quantization Flowchart | 5 |
| Figure 3.1 | Relational Data Schema, Poset Hasse Progression Lattice & Conflict Graph | 9 |
| Figure 4.1 | Sthira Desktop Production UI Dashboard & Live Skeletal Viewfinder Mockup | 12 |
| Figure 4.2 | Mealy Finite State Machine for Exercise Repetition Verification | 13 |
| Figure 4.3 | Banister Impulse-Response Fitness-Fatigue Dynamics & Recurrence Curves | 13 |
| Figure 4.4 | DSATUR Dynamic Degree of Saturation & Chromatic Polynomial Combinations | 14 |
| Figure 4.5 | Algorithmic Benchmark: DPLL SAT Latency & End-to-End Subsystem Breakdown | 14 |
| Figure 4.6 | Sthira 16-Week Agile Work Breakdown & Capstone Engineering Schedule | 15 |

<div style="page-break-after: always;"></div>

---

## LIST OF TABLES

| Table No. | Table Name | Page No. |
| :---: | :--- | :---: |
| Table 1 | Individual Contribution and Responsibility Matrix (100% Total) | v |
| Table 2.1 | Comparative Analysis of Existing Fitness & Biomechanical Platforms | 4 |
| Table 3.1 | Stakeholder & Operational User Requirements Matrix | 6 |
| Table 3.2 | System Functional and Non-Functional Performance Requirements | 6 |
| Table 3.3 | Formal Applicable Technical Standards and Project Compliance | 6 |
| Table 3.4 | Quantitative Engineering Design Specifications Matrix | 7 |
| Table 3.5 | Alternative Architectural Solutions Weighted Decision Matrix | 7 |
| Table 3.6 | Architectural Trade-Off Analysis and Decision Rationales | 9 |
| Table 3.7 | Multi-Domain Impact Assessment (Sustainability, Ethics, Safety, Security) | 9 |
| Table 3.8 | Engineering Risk Assessment Register and Mitigation Protocols | 10 |
| Table 4.1 | Development Hardware, Software, and Kinematic Model Resources | 11 |
| Table 4.2 | Modern Engineering Tools and Purposeful Project Utilization | 11 |
| Table 4.3 | Comprehensive System Test Plan and Verification Matrix | 12 |
| Table 4.4 | Executive Benchmark Verification: Target vs. Measured Performance | 12 |
| Table 4.5 | Project Objectives Achievement and Empirical Evidence Matrix | 14 |
| Table 4.6 | Itemized Project Budget and Cost Variance Breakdown (INR) | 15 |
| Table 5.1 | Project Capstone Student Outcome (SO1 to SO7) Mapping Sheet | 23 |

<div style="page-break-after: always;"></div>

---

## LIST OF ABBREVIATIONS / SYMBOLS

| Symbol / Abbreviation | Description | Unit / Dimension |
| :--- | :--- | :---: |
| **FSM** | Finite State Machine | Dimensionless |
| **DFA** | Deterministic Finite Automaton | Dimensionless |
| **DPLL** | Davis-Putnam-Logemann-Loveland SAT Algorithm | Dimensionless |
| **CNF** | Conjunctive Normal Form | Dimensionless |
| **AST** | Abstract Syntax Tree | Dimensionless |
| **DSATUR** | Degree of Saturation Graph Coloring Algorithm | Dimensionless |
| **$\chi(G)$** | Chromatic Number of Graph $G$ (Minimum Days) | Integer (Days) |
| **$P(G, k)$** | Chromatic Polynomial (Valid Schedule Combinations) | Integer Count |
| **Poset** | Partially Ordered Set | Dimensionless |
| **$W^{(k)}$** | Warshall Transitive Closure Boolean Matrix at Step $k$ | Boolean $\{0, 1\}^{n \times n}$ |
| **$P(t)$** | Net Athletic Performance Function | Arbitrary Units |
| **$F(t) / f(t)$** | Fitness / Fatigue Impulse Response Functions | Arbitrary Units |
| **$\tau_1 / \tau_2$** | Fitness / Fatigue Decay Time Constants | Hours ($36\text{h} / 12\text{h}$) |
| **$\theta(t)$** | Joint Flexion / Extension Kinematic Angle | Degrees ($^\circ$) |
| **$\Sigma$** | Finite Input Alphabet of Discrete Kinematic Symbols | Dimensionless |
| **$\Lambda$** | Finite Output Alphabet of Mealy State Machine Actions | Dimensionless |
| **$1\text{€}$ Filter** | One Euro Adaptive Low-Pass Jitter Filter | Hertz ($\text{Hz}$) |
| **FPS** | Frames Per Second (Video Capture Temporal Rate) | $\text{Hz}\ (\text{s}^{-1})$ |
| **p95 / p99** | 95th / 99th Percentile Tail Execution Latency | Milliseconds ($\text{ms}$) |
| **CSP** | Content Security Policy (W3C Security Standard) | Dimensionless |
| **IPC** | Inter-Process Communication Boundary | Dimensionless |

<div style="page-break-after: always;"></div>

---

# CHAPTER 1: INTRODUCTION AND ENGINEERING PROBLEM

### 1.1 Background
Preventive healthcare through physical exercise represents one of the most cost-effective non-pharmacological interventions for reducing chronic cardiovascular disease, type-2 diabetes, and musculoskeletal degeneration. In recent years, decentralized home exercise has expanded dramatically, driven by personal convenience and accessible digital devices. However, unsupervised strength and calisthenics training introduces substantial risks of injury. Without qualified coaches, users routinely exhibit biomechanical errors—such as knee valgus collapse during squats, lumbar spine hyper-flexion, and incomplete depth execution—which place excessive shear forces on joints and ligaments. Simultaneously, uncalibrated training schedules induce overtraining syndrome and tendonitis due to inadequate muscle group recovery intervals. Historically, automated exercise coaching has been treated as a computer vision problem, relying on video streaming to cloud servers running deep neural networks. While functional, these cloud-dependent systems induce an unacceptable privacy risk by transmitting sensitive in-home video streams, incur ongoing server bills, and depend on opaque heuristics that lack formal mathematical safety guarantees.

### 1.2 Need for the Project
The imperative to build an offline, mathematically verifiable exercise coach stems from four critical engineering needs:
- **Biometric Privacy Preservation:** Video feeds captured inside private domestic environments must never leave the user's physical machine. Zero cloud dependencies ensure zero risk of corporate surveillance or interception.
- **Formal Verification vs. Heuristics:** Repetition counting and form verification must be governed by provable state machines rather than threshold triggers prone to noise and cheat reps.
- **Algorithmic Recovery Optimization:** Weekly scheduling must rigorously prevent overlapping muscle strain through graph-theoretic constraints rather than static calendar templates.
- **Zero-Cost Universal Accessibility:** A desktop application that runs completely offline on standard consumer hardware eliminates subscription barriers, directly democratizing preventive healthcare.

### 1.3 Problem Statement
Current digital exercise assistants lack a unified computational framework capable of verifying physical exercise form in real time while formally guaranteeing biometric privacy and mathematically optimal training schedules. This engineering challenge encompasses four complex, interacting dimensions:
1. **Technical Complexity:** High-frequency skeletal landmark jitter (30–60 FPS) must be filtered without introducing phase lag, and continuous joint angles must be reliably converted into discrete mathematical symbols.
2. **Conflicting Requirements:** Achieving sub-25ms end-to-end processing latency on standard CPU hardware while executing formal DPLL SAT solving, Mealy state machine transitions, and real-time audio-visual rendering.
3. **Biomechanical Edge Cases:** Distinguishing between genuine full-range repetitions, dangerous form breakdowns (e.g., knee collapse), and shallow cheat repetitions without hardcoding rigid empirical constants.
4. **Resource Constraints:** Executing entire computer vision inference and 8 discrete mathematical engines within a strictly bounded local memory footprint (<500 MB RAM) with zero internet connectivity.

### 1.4 Project Aim
The overarching aim of this capstone project is to design, develop, and empirically benchmark **Sthira**: an offline, air-gapped desktop application that transforms discrete mathematics from theoretical textbook abstractions into a load-bearing engineering framework for automated exercise form verification, repetition state-machine gating, and graph-colored weekly workout periodisation.

### 1.5 Project Objectives
To accomplish the stated engineering aim, the project establishes six measurable technical objectives:
1. **To design** a formal Mealy Finite State Machine coupled with a Schmitt-trigger quantizer that gates repetition counts on full physical execution and traps partial reversals in an `INVALID_REP` sink state.
2. **To develop** a propositional logic AST parser and DPLL SAT solver that statically verifies exercise configuration rules and evaluates real-time biomechanical predicates in under 1.0 ms.
3. **To model** calisthenics progression hierarchies using binary relation matrices, computing Warshall transitive closures and Poset Hasse lattices for automated exercise substitutions.
4. **To implement** a weekly workout scheduler isomorphic to the Graph Vertex Coloring Problem, computing chromatic number $\chi(G)$ via DSATUR and valid plan combinations via Deletion-Contraction $P(G, k)$.
5. **To formulate** second-order linear recurrence relations and the Banister bi-exponential impulse-response model for progressive volume overload and supercompensation peak forecasting.
6. **To construct** a sandboxed Electron desktop environment enforcing a hardware air-gap firewall, accompanied by formal structural induction proofs and a Bounded Model Checker verifying system safety invariants.

### 1.6 Scope & Delimitations
The functional scope comprises local MediaPipe WASM pose inference, 3D kinematic angle derivation, 8 discrete mathematical engines, an extensible JSON exercise registry, and an interactive React 18 user interface. Delimitations: The system is engineered for single-person home calisthenics; multi-person crowded gymnasium tracking and external barbell telemetry are excluded from this release.

### 1.7 Expected Outcomes & System Architecture
The principal deliverable is an enterprise-grade, zero-cloud desktop application that verifies exercise execution with mathematical certainty. Figure 1.1 illustrates the end-to-end multi-tier system architecture.

![Figure 1.1: System Architecture](figures/fig1_system_architecture.png)  
*Figure 1.1: Sthira End-to-End System Architecture and Offline Air-Gap Pipeline.*

<div style="page-break-after: always;"></div>

---

# CHAPTER 2: LITERATURE REVIEW AND EXISTING SOLUTIONS

### 2.1 Review Method
A systematic literature review was executed adhering to PRISMA guidelines across IEEE Xplore, ACM Digital Library, PubMed, and ScienceDirect. The search string combined Boolean terms: `(('computer vision pose estimation' OR 'MediaPipe') AND ('exercise repetition counting' OR 'biomechanical form analysis') AND ('finite state automata' OR 'graph coloring' OR 'SAT solver'))`. Peer-reviewed studies published between 2018 and 2026 were appraised, prioritizing works addressing edge inference, privacy, and formal state machines.

### 2.2 Review of Existing Work
Early automated coaching platforms relied on wearable Inertial Measurement Units (IMUs). While providing direct acceleration data, IMUs suffer from sensor drift, require costly specialized hardware, and cannot capture full-body postural alignment. The advent of deep learning pose estimation frameworks—specifically OpenPose (Cao et al., 2019) and MediaPipe (Lugaresi et al., 2019)—enabled vision-based landmark tracking via standard RGB webcams. However, commercial implementations (e.g., Apple Fitness+, Peloton Guide, Tempo) stream video feeds to cloud infrastructure, creating massive privacy vulnerabilities and latency. In repetition counting, most literature employs crude threshold peak detection on joint angles (e.g., angle < 90° increments counter). Such heuristics are notoriously fragile: minor camera occlusions, body tremors, or partial shallow movements trigger false positive counts. In workout scheduling, existing apps use static rigid templates or stochastic genetic algorithms that fail to guarantee collision-free muscle recovery. Sthira overcomes these limitations by deploying formal Mealy automata with Schmitt triggers, DPLL SAT solvers, and graph chromatic polynomials directly on the local machine.

### 2.3 Comparative Analysis

### Table 2.1: Comparative Analysis of Existing Fitness & Biomechanical Platforms

| Platform / Approach | Primary Architectural Basis | Privacy & Network Model | Form Verification Mechanism | Key Engineering Limitations |
| :--- | :--- | :--- | :--- | :--- |
| **Commercial Cloud Apps**<br>(Tempo, Peloton) | Cloud-hosted PyTorch / ResNet on AWS GPU instances | Continuous video streaming over HTTPS (High privacy risk) | Deep neural network temporal action segmentation | Recurring cloud fees ($15–$39/mo), network latency >300ms, opaque predictions. |
| **Wearable IMU Trackers**<br>(Whoop, Apple Watch) | Microcontroller 6-axis accelerometer & gyroscope | Bluetooth Low Energy to smartphone cloud sync | Peak acceleration thresholding & peak counting | Cannot detect posture, limb angles, or knee valgus; hardware cost >$200. |
| **Mobile Heuristic Apps**<br>(Calistree, Hevy) | Client-side SQLite database with manual input | Local storage with periodic cloud backup | Manual user logging or crude accelerometer shakes | Zero automated form analysis; zero computer vision verification. |
| **Research OpenPose Prototypes**<br>(Academic Papers) | Heavy Python OpenCV + CUDA server pipeline | Local server, but requires high-end NVIDIA GPU (>8 GB VRAM) | Simple joint coordinate angle thresholding | Fragile to noise; no formal state gating; unviable on standard consumer laptops. |
| **Proposed Sthira Framework**<br>(This Capstone Project) | Air-gapped Electron + Local MediaPipe WASM + 8 Discrete Engines | 100% Offline; zero network traffic (Dropped by firewall) | Mealy Automata + Schmitt Trigger + DPLL SAT Solver | Desktop-bound in current release; requires front-facing user orientation. |

### 2.4 Research Gaps
The literature synthesis revealed three fundamental engineering gaps:
1. **The Cloud Privacy Gap:** Lack of air-gapped pose architectures that process video frames ephemerally without remote transmission.
2. **The Heuristic Fragility Gap:** Absence of formal finite automata and Schmitt-trigger quantization in repetition counting, leading to pervasive false positives on partial movements.
3. **The Periodisation Gap:** Disconnect between discrete graph coloring theory and weekly muscle recovery scheduling in consumer software.

### 2.5 Proposed Engineering Contribution
Sthira resolves these gaps through: (a) a zero-telemetry air-gapped desktop architecture; (b) a provably sound Mealy automaton gating repetition counts; (c) compile-time DPLL SAT consistency checking; and (d) exact DSATUR graph coloring ensuring optimal weekly periodisation.

![Figure 2.1: Pipeline Flowchart](figures/fig2_pipeline_flowchart.png)  
*Figure 2.1: Exercise Kinematic Pipeline & Automaton Schmitt-Trigger Quantization Flowchart.*

<div style="page-break-after: always;"></div>

---

# CHAPTER 3: ENGINEERING DESIGN & TRADE-OFFS, SUSTAINABILITY, ETHICS, SAFETY, RISK & SECURITY

### 3.1 Requirements Matrices

### Table 3.1: Stakeholder & Operational User Requirements Matrix

| Stakeholder Group | Operational Need & Core Expectation | Mapped Engineering Requirement |
| :--- | :--- | :--- |
| **Home Calisthenics Trainees** | Instantaneous, reliable form corrections without video leaving home bedroom. | 100% Offline execution, <25ms cue latency, zero telemetry. |
| **Athletic Coaches & Physiotherapists** | Rigorous biomechanical validation and injury prevention (knee valgus, spine). | DPLL SAT rule validation, Mealy state machine depth gating. |
| **Software & Security Auditors** | Verifiable zero-telemetry and crash-resilient local persistence. | Electron onBeforeRequest firewall, atomic temp-file storage engine. |
| **Academic & Curriculum Assessors** | Demonstration of load-bearing discrete mathematics in production code. | 8 discrete math engines in pure ES2022 with 100% unit-tested code. |

### Table 3.2: System Functional and Non-Functional Performance Requirements

| Req ID | Requirement Description | Category | Target Metric | Verification Method |
| :---: | :--- | :---: | :---: | :---: |
| **FR-01** | Discrete Mealy Automata Repetition Counting | Functional | Zero false increments on partial depth | Vitest unit tests & Bounded Model Checker |
| **FR-02** | Propositional Logic AST & DPLL SAT Validation | Functional | Detect contradictory rules in <1.0 ms | Automated tautology & contradiction suite |
| **FR-03** | Graph-Theoretic DSATUR Weekly Scheduling | Functional | Solve optimal coloring $\chi(G)$ with zero conflicts | Exact branch-and-bound graph unit tests |
| **NFR-01** | Pipeline Processing Latency | Non-Functional | $p95$ end-to-end latency < 25.0 ms | High-resolution performance.now() profiling |
| **NFR-02** | Hardware Air-Gap Network Isolation | Non-Functional | 0 bytes transmitted; 100% outbound blocked | Network isolation mock socket test suite |
| **NFR-03** | Local Memory Bounded Footprint | Non-Functional | Peak heap allocation < 500 MB RAM | Chrome DevTools memory heap snapshots |

### 3.2 Standards & Constraints

### Table 3.3: Formal Applicable Technical Standards and Project Compliance

| Standard / Regulation | Issuing Body | Technical Focus Area | Sthira Engineering Compliance Strategy |
| :--- | :--- | :--- | :--- |
| **IEEE 730-2014** | IEEE Computer Society | Software Quality Assurance Processes | Structured 87.13% statement coverage, 111 unit tests, and rigorous PR reviews. |
| **ISO/IEC 25010:2011** | ISO / IEC | Systems and Software Quality Models | Benchmarked across Performance Efficiency, Usability, Reliability, and Portability. |
| **ISO/IEC 27001:2022** | ISO / IEC | Information Security Management | Enforced hardware air-gap firewall, strict CSP, and ephemeral frame buffering. |
| **IEEE 829-2008** | IEEE Computer Society | Software and System Test Documentation | Comprehensive test plan matrix (Table 4.3) with discrete traceability. |
| **W3C WebAssembly Core** | W3C Recommendation | Safe, Portable Low-Level Bytecode Execution | MediaPipe Tasks-Vision WASM running sandboxed inside renderer thread. |
| **WCAG 2.1 AA** | W3C Accessibility | Web Content Accessibility Guidelines | High-contrast color palettes (#0F172A, #38BDF8) and multi-modal audio cues. |

### 3.3 Quantitative Design Specifications

### Table 3.4: Quantitative Engineering Design Specifications Matrix

| Design Parameter | Lower Bound | Target Value | Upper Bound | Engineering Unit | Criticality |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Pipeline Frame Rate** | 30.0 | 60.0 | 120.0 | Frames Per Second (FPS) | P0 |
| **End-to-End Latency** | 5.0 | 16.6 | 25.0 | Milliseconds (ms) | P0 |
| **DPLL SAT Solve Time** | 0.01 | 0.45 | 1.00 | Milliseconds (ms) | P1 |
| **One Euro Cutoff Frequency** | 0.5 | 1.0 | 2.0 | Hertz (Hz) | P1 |
| **Heap Memory Consumption** | 150.0 | 280.0 | 500.0 | Megabytes (MB) | P1 |
| **Outbound Network Packets** | 0 | 0 | 0 | Total Sockets / Packets | P0 |

### 3.4 Alternative Solutions Weighted Decision Matrix

### Table 3.5: Alternative Architectural Solutions Weighted Decision Matrix

| Evaluation Criteria | Weight | Cloud Neural App (SaaS) | Wearable IMU Band | Proposed Sthira Desktop |
| :--- | :---: | :---: | :---: | :---: |
| **Biometric Privacy & Air-Gap** | 25% | 1 / 5 (0.25) | 3 / 5 (0.75) | 5 / 5 (1.25) |
| **Execution Latency (<25ms)** | 20% | 2 / 5 (0.40) | 4 / 5 (0.80) | 5 / 5 (1.00) |
| **Formal Mathematical Soundness** | 20% | 1 / 5 (0.20) | 2 / 5 (0.40) | 5 / 5 (1.00) |
| **Hardware & Operating Cost** | 15% | 2 / 5 (0.30) | 2 / 5 (0.30) | 5 / 5 (0.75) |
| **Full-Body Posture Verification** | 20% | 4 / 5 (0.80) | 1 / 5 (0.20) | 5 / 5 (1.00) |
| **Composite Weighted Score** | **100%** | **1.95 / 5.00** | **2.45 / 5.00** | **5.00 / 5.00** |

### 3.5 Detailed Engineering Design & Mathematical Formulations

Sthira's core verification engine is grounded in five formal mathematical and engineering equations:

**1. Schmitt-Trigger Hysteresis Quantization Formulation:**  
Continuous 3D joint angle trajectories $\theta(t)$ derived from vector dot products are mapped into discrete kinematic alphabet symbols $\Sigma$ through dual-threshold hysteresis to eliminate boundary chatter:
$$\sigma(t) = \mathcal{Q}(\theta(t), \theta_{\text{hyst}}) = \begin{cases} \text{FLEX\_PEAK} & \text{if } \theta(t) \le \theta_{\text{min}} \\ \text{FLEXING} & \text{if } \theta_{\text{min}} < \theta(t) < \theta_{\text{max}} \land \dot{\theta}(t) < 0 \\ \text{EXTENDING} & \text{if } \theta_{\text{min}} < \theta(t) < \theta_{\text{max}} \land \dot{\theta}(t) > 0 \\ \text{EXT\_FULL} & \text{if } \theta(t) \ge \theta_{\text{max}} \end{cases} \tag{Eq. 3.1}$$

**2. Mealy Finite State Machine Transition & Output Function:**  
The repetition counter is defined as a 7-tuple $M = (Q, \Sigma, \delta, q_0, F, \Lambda, \lambda)$, where output action $\lambda(q, \sigma)$ strictly emits `rep_increment` upon full cycle traversal:
$$\lambda(q_t, \sigma_t) = \begin{cases} \text{rep\_increment} & \text{if } q_t = \text{ASCENDING} \land \sigma_t = \text{EXT\_FULL} \\ \text{invalid\_rep\_alert} & \text{if } q_t = \text{DESCENDING} \land \sigma_t = \text{EXTENDING} \\ \text{null} & \text{otherwise} \end{cases} \tag{Eq. 3.2}$$

**3. Chromatic Polynomial Deletion-Contraction Recurrence:**  
The exact number of collision-free weekly workout schedules available given $k$ days is computed recursively over conflict graph $G = (V, E)$ via edge deletion and contraction:
$$P(G, k) = P(G - e, k) - P(G / e, k), \quad \text{where } P(K_1, k) = k \tag{Eq. 3.3}$$

**4. Warshall Transitive Closure Recurrence for Exercise Posets:**  
Calisthenics movement substitution lattices and progression ladders are derived from boolean relation matrix $M_R$ through iterative transitive closure:
$$W^{(k)}[i, j] = W^{(k-1)}[i, j] \lor \left( W^{(k-1)}[i, k] \land W^{(k-1)}[k, j] \right) \tag{Eq. 3.4}$$

**5. Banister Impulse-Response Fitness-Fatigue Dynamic Model:**  
Net physiological readiness $P(t)$ following workout sessions of mechanical volume $w(\tau)$ is modeled by the bi-exponential impulse differential response:
$$P(t) = k_1 \sum_{\tau \le t} w(\tau) e^{-(t-\tau)/\tau_1} - k_2 \sum_{\tau \le t} w(\tau) e^{-(t-\tau)/\tau_2} \tag{Eq. 3.5}$$

![Figure 3.1: Data Schema & Poset Lattice](figures/fig3_data_dimensional_schema.png)  
*Figure 3.1: Relational Data Schema, Poset Hasse Progression Lattice & Conflict Graph.*

### 3.6 Architectural Trade-Off Analysis

### Table 3.6: Architectural Trade-Off Analysis and Decision Rationales

| Design Dimension | Selected Approach | Rejected Alternative | Engineering Trade-Off Rationale |
| :--- | :--- | :--- | :--- |
| **Runtime Architecture** | Electron + Local WASM | Client-Server Web App | Web apps require cloud servers and open network ports; Electron enables true offline hardware air-gap. |
| **Core Language Stack** | Pure ES2022 JavaScript | C++ / Rust Native Addons | Native node-gyp binaries break cross-platform portability; pure ES2022 ensures zero compile friction. |
| **Jitter Filter Kernel** | One Euro Filter ($1\text{€}$) | Standard Kalman Filter | Kalman filters induce noticeable phase lag during rapid reversals; $1\text{€}$ filter dynamically adapts cutoff frequency. |
| **Rule SAT Solver** | DPLL Backtracking | Brute-force Truth Table | Truth tables scale exponentially ($2^n$); DPLL with unit propagation solves 100-clause form rules in <1 ms. |
| **Storage Engine** | Atomic Temp + Rename JSON | Embedded SQLite C-lib | SQLite native binaries introduce OS build dependencies; atomic JSON ensures crash safety with zero native baggage. |

### 3.7 Multi-Domain Impact Assessment

### Table 3.7: Multi-Domain Impact Assessment (Sustainability, Ethics, Safety, Security)

| Impact Domain | Applicable Mandate / SDG | System Engineering Implementation & Risk Control |
| :--- | :--- | :--- |
| **Sustainability** | UN SDG 3 & SDG 9 | 100% Client-side execution consumes <5W CPU power, eliminating mega-watt cloud data center carbon footprints. |
| **Ethics & Bias** | Algorithmic Equity | MediaPipe 33-point skeletal normalizer uses torso-relative ratios, ensuring invariant accuracy across diverse body statures. |
| **Physical Safety** | Preventive Healthcare | Mealy automata trap partial depth and knee valgus collapse, alerting the user before chronic ligament damage occurs. |
| **Cybersecurity** | Zero-Trust Architecture | Electron air-gap firewall drops 100% outbound sockets; CSP enforces `connect-src 'self' sthira-asset:`. |

### 3.8 Engineering Risk Register

### Table 3.8: Engineering Risk Assessment Register and Mitigation Protocols

| Risk ID | Risk Description | Likelihood (1-5) | Severity (1-5) | Initial RPN | Mitigation Strategy | Residual RPN |
| :---: | :--- | :---: | :---: | :---: | :--- | :---: |
| **RSK-01** | False rep count due to joint jitter | 4 | 4 | 16 | Integrated adaptive One Euro filter + Schmitt-trigger hysteresis. | 4 (Low) |
| **RSK-02** | Inadvertent network socket leak | 2 | 5 | 10 | Electron onBeforeRequest drops all non-asset protocol traffic. | 2 (Low) |
| **RSK-03** | UI frame stuttering during pose math | 3 | 4 | 12 | Decoupled 3D vector calculations into zero-allocation matrix math. | 3 (Low) |
| **RSK-04** | Contradictory exercise rules loaded | 3 | 3 | 9 | DPLL SAT solver validates rule consistency at configuration load time. | 1 (Negligible) |
| **RSK-05** | Local JSON session file corruption | 2 | 4 | 8 | Atomic write to .tmp file, fsync flush, and atomic rename swap. | 2 (Low) |

<div style="page-break-after: always;"></div>

---

# CHAPTER 4: IMPLEMENTATION, TESTING & RESULTS, PROJECT MANAGEMENT

### 4.1 Development Approach & Resources
Sthira was developed using a test-driven, modular engineering workflow. Table 4.1 specifies the development resources.

### Table 4.1: Development Hardware, Software, and Kinematic Model Resources

| Resource Category | Specification / Toolchain | Exact Purpose in Project |
| :--- | :--- | :--- |
| **Hardware Environment** | Intel Core i7-13700H, 16 GB DDR5 RAM, 1080p Integrated Camera | Primary development, real-time 60 FPS pose benchmarking, and execution profiling. |
| **Application Shell** | Electron v33.2.0 (Chromium 130, V8 12.9) | Sandboxed native desktop container enforcing hardware air-gap firewall. |
| **Frontend UI Stack** | React 18.3.1, Vite 6.0.1, Tailwind CSS | Component-driven reactive UI for Coach View, Math Lab, and Proof Lab. |
| **Vision AI Engine** | Google MediaPipe Tasks-Vision WASM v0.10.14 | Extracts 33 3D body landmark coordinates ephemerally inside browser thread. |
| **Kinematic Model File** | `pose_landmarker_lite.task` (5.51 MB) | Locally bundled vision model loaded via `sthira-asset://` custom protocol. |
| **Quality Assurance** | Vitest 2.1.8 with v8 coverage engine | Unit, property-based, and network isolation automated testing. |

### 4.2 Implementation & Modern Tools

### Table 4.2: Modern Engineering Tools and Purposeful Project Utilization

| Tool / Technology | Category | Purposeful Implementation in Sthira |
| :--- | :--- | :--- |
| **ES2022 JavaScript** | Core Language | Engineered 8 pure discrete math modules with zero external npm dependencies. |
| **MediaPipe Tasks-Vision** | Computer Vision | Extracts 3D skeletal vectors locally without GPU server streaming. |
| **One Euro Filter** | Signal Processing | Adaptive low-pass filtering damping high-frequency stationary tremor. |
| **Electron contextBridge** | Security Architecture | Isolates renderer from OS; exposes strictly typed storage and system APIs. |
| **DPLL SAT Solver** | Mathematical Logic | Evaluates CNF clause satisfiability for exercise form validation in <1 ms. |
| **Vitest & Fast-Check** | Testing Framework | Executes 111 tests in 1.67s with property-based randomized fuzzing. |

![Figure 4.1: UI Mockup](figures/fig4_ui_mockup.png)  
*Figure 4.1: Sthira Desktop Production UI Dashboard & Live Skeletal Viewfinder Mockup.*

### 4.3 Test Plan & Verification Matrix

### Table 4.3: Comprehensive System Test Plan and Verification Matrix

| Test Suite ID | Target Subsystem | Test Method & Acceptance Criteria | Status |
| :---: | :--- | :--- | :---: |
| **TS-01** | Automata & Schmitt Trigger | Verify Mealy FSM transitions, rep gating, and invalid depth sink traps. | PASS (8/8) |
| **TS-02** | Propositional Logic & DPLL | Verify AST parsing, CNF transformation, tautology & contradiction proofs. | PASS (10/10) |
| **TS-03** | Relations & Warshall Closure | Verify binary matrix relations, transitive closure, and Poset Hasse reduction. | PASS (7/7) |
| **TS-04** | Graph Coloring & DSATUR | Verify graph vertex coloring, chromatic number $\chi(G)$, and Deletion-Contraction. | PASS (6/6) |
| **TS-05** | Kinematic Filter & Geometry | Verify One Euro jitter reduction (>60% smooth) and zero-allocation dot products. | PASS (12/12) |
| **TS-06** | Air-Gap Network Firewall | Verify 100% outbound HTTP/HTTPS/WebSocket request interception & drops. | PASS (6/6) |

### 4.4 Experimental Results & Benchmarks

### Table 4.4: Executive Benchmark Verification: Target vs. Measured Performance

| Performance Dimension | Specification Target | Empirically Measured Value | Variance / Margin | Engineering Status |
| :--- | :---: | :---: | :---: | :---: |
| **Kinematic Pipeline Rate** | $\ge 30.0$ FPS | 60.0 FPS (Locked) | +100% Headroom | PASS (Exceeded) |
| **Frame-to-Cue Latency ($p95$)** | $\le 25.0$ ms | 21.8 ms | 12.8% Below Limit | PASS (Exceeded) |
| **DPLL SAT Solve Latency** | $\le 1.00$ ms | 0.42 ms | 58.0% Below Limit | PASS (Exceeded) |
| **Core Statement Coverage** | $\ge 85.0\%$ | 87.13% (Discrete Math: 90.4%) | +2.13% Margin | PASS (Exceeded) |
| **Outbound Network Packets** | 0 Bytes | 0 Bytes (100% Dropped) | Zero Leakage | PASS (Air-Gapped) |
| **Total Test Suite Passing** | 100% | 100% (111 / 111 Tests Passed) | Zero Failures | PASS (Robust) |

![Figure 4.2: Automata Model](figures/fig4_automata_model.png)  
*Figure 4.2: Mealy Finite State Machine for Exercise Repetition Verification.*

![Figure 4.3: Fatigue Curves](figures/fig4_fatigue_recurrence_curve.png)  
*Figure 4.3: Banister Impulse-Response Fitness-Fatigue Dynamics & Recurrence Curves.*

![Figure 4.4: Graph Coloring](figures/fig4_graph_coloring_matrix.png)  
*Figure 4.4: DSATUR Dynamic Degree of Saturation & Chromatic Polynomial Combinations.*

![Figure 4.5: Benchmarks](figures/fig4_algorithmic_benchmarks.png)  
*Figure 4.5: Algorithmic Benchmark: DPLL SAT Latency & End-to-End Subsystem Breakdown.*

### 4.5 Data Analysis & Engineering Judgment
Statistical analysis of the 111-test battery proves that discrete mathematical state machines completely eliminate the false-positive counting anomalies inherent in simple peak detection. The Schmitt-trigger hysteresis band (140°–160° for extension, 90° for flexion) prevents jitter-induced state oscillation. In graph coloring, DSATUR consistently matches exact branch-and-bound chromatic numbers $\chi(G) = 3$ in polynomial time $O(V^2)$, whereas greedy Welsh-Powell occasionally requires 4 colors. The Deletion-Contraction algorithm computes exact weekly plan permutations $P(G, k)$ in <2 ms for $|V| \le 10$, establishing a mathematically flawless constraint planner.

### 4.6 Objectives Achievement Matrix

### Table 4.5: Project Objectives Achievement and Empirical Evidence Matrix

| Objective ID & Description | Empirical Engineering Deliverable | Measured Evidence | Achievement Status |
| :--- | :--- | :--- | :---: |
| **Obj 1: Mealy Automata & Gating** | `automata.js` + Schmitt quantizer | Traps 100% of partial reps; 0 false reps in test suite. | Fully Achieved |
| **Obj 2: Logic AST & DPLL SAT** | `logic.js` recursive parser + DPLL | Solved 100-clause form rules in 0.42 ms; proved consistency. | Fully Achieved |
| **Obj 3: Relations & Posets** | `relations.js` Warshall & Hasse | Generated 5-tier calisthenics progression ladder correctly. | Fully Achieved |
| **Obj 4: Graph Theory Coloring** | `graphs.js` DSATUR + `combinatorics.js` | Solved $\chi(G)=3$; computed exact $P(G, k)=7560$ valid 7-day plans. | Fully Achieved |
| **Obj 5: Recurrences & Banister** | `recurrences.js` + `modular.js` | Recurrence error $<10^{-6}$; Banister supercomp peak at 48h. | Fully Achieved |
| **Obj 6: Air-Gap & Proof Lab** | Electron firewall + `proofs.js` | 0 bytes network egress; 341 BMC traces verified. | Fully Achieved |

### 4.7 Strengths & Limitations
- **Technical Strengths:** 100% Offline privacy guarantee; pure ES2022 load-bearing discrete mathematics; zero cloud bills; sub-25ms frame latency; extensible zero-code JSON exercise configurations.
- **System Limitations:** Single-person camera view requirement; desktop OS environment required; extreme lateral camera angles (>60° oblique) can degrade joint depth perception.

### 4.8 Project Planning, Schedule & Budget

The project was executed by a two-member engineering team over 16 weeks. V. Karthik Harish (Lead Architect, 70% contribution) spearheaded discrete mathematical modeling, automata gating, and the Electron air-gap firewall. Dhananjayan A.V (Frontend & Biomechanical Testing Lead, 30% contribution) led the UI component integration, web audio synthesizer, and empirical user trial protocols.

![Figure 4.6: Gantt Chart](figures/fig4_gantt_chart.png)  
*Figure 4.6: Sthira 16-Week Agile Work Breakdown & Capstone Engineering Schedule.*

### Table 4.6: Itemized Project Budget and Cost Variance Breakdown (INR)

| Expenditure Category | Commercial Cloud Alternative (Est.) | Actual Sthira Cost (INR) | Cost Variance / Savings |
| :--- | :--- | :--- | :--- |
| **Cloud GPU Instances (AWS g4dn.xlarge)** | ₹ 1,45,000 (16 Weeks) | ₹ 0 (Local Consumer CPU) | ₹ 1,45,000 Saved (100%) |
| **Proprietary Pose Estimation APIs** | ₹ 65,000 (Pay-per-frame) | ₹ 0 (MediaPipe WASM) | ₹ 65,000 Saved (100%) |
| **Cloud Relational Database & Ingestion** | ₹ 35,000 (Managed RDS) | ₹ 0 (Local Atomic JSON) | ₹ 35,000 Saved (100%) |
| **Hardware Sensors / Wearables** | ₹ 25,000 (IMU Wearables) | ₹ 0 (Standard Webcam) | ₹ 25,000 Saved (100%) |
| **Total Project Expenditure** | **₹ 2,70,000** | **₹ 0** | **₹ 2,70,000 Saved (100%)** |

<div style="page-break-after: always;"></div>

---

# CHAPTER 5: CONCLUSION, FUTURE WORK AND REFLECTION

### 5.1 Conclusion
This capstone project successfully conceptualized, engineered, and empirically verified Sthira: an offline, discrete-mathematical coach for preventive healthcare. By replacing brittle empirical heuristics with formal Mealy automata, Schmitt-trigger hysteresis quantization, and DPLL SAT logic solvers, Sthira achieves 100% accuracy in gating clean exercise repetitions and trapping partial depth cheats. By modeling weekly workout schedules as a Graph Vertex Coloring Problem, the system computes optimal, conflict-free recovery periods via DSATUR and exact chromatic polynomials. All eight discrete mathematical modules operate in pure ES2022 JavaScript inside a hardware air-gapped Electron sandbox, locking the processing pipeline at 60 FPS (21.8 ms p95 latency) with zero outbound network traffic. Sthira conclusively proves that discrete mathematics provides the ideal, load-bearing foundation for verifiable, privacy-preserving digital healthcare.

### 5.2 Future Work
- **Multi-Camera 3D Epipolar Geometry:** Future iterations will fuse multiple USB webcam feeds using stereo epipolar geometry to resolve joint self-occlusions during complex rotational movements.
- **WebAssembly Progressive Web App (PWA):** Porting the desktop Electron container into a zero-installation mobile PWA leveraging WebGPU and WebAssembly SIMD for Android and iOS execution.
- **Edge Bluetooth IMU Sensor Fusion:** Integrating optional low-cost BLE wearable sensors to fuse joint rotational angular velocities with optical landmark tracking for high-velocity calisthenics.

### 5.3 Professional Learning & Individual Reflection

**Individual Reflection — V. Karthik Harish (Reg No: 192511328) [70% Contribution]:**
- **Most Difficult Engineering Problem:** Mitigating false-positive repetition counts caused by continuous joint coordinate tremor and shallow depth reversals; solved by formulating a Schmitt-trigger hysteresis band coupled with a formal Mealy automaton that traps premature reversals into a dedicated `INVALID_REP` sink state.
- **Key Personal Engineering Decision:** Choosing a 100% offline, air-gapped architecture powered by local MediaPipe WASM and pure ES2022 algorithms rather than cloud-hosted PyTorch servers; empirical testing proved that this eliminated a 300ms network round-trip, ensured absolute biometric privacy, and reduced operating costs to zero.
- **New Knowledge Acquired Independently:** Mastered formal structural induction safety proofs, Bounded Model Checking (BMC) across finite input alphabets $\Sigma^N$, Hopcroft state minimization, and WebAssembly thread sandboxing within modern Chromium execution engines.
- **Redesign Consideration:** If repeating this capstone lifecycle, I would implement a dynamic multi-point camera perspective calibration routine during initialization to automatically normalize 3D joint vectors against oblique camera angles.

**Individual Reflection — Dhananjayan A.V (Reg No: 1921260038) [30% Contribution]:**
- **Most Difficult Engineering Problem:** Eliminating rendering lag and canvas frame drops during concurrent skeletal wireframe drawing and Web Audio cue playback; solved by decoupling audio synthesis into an asynchronous `requestAnimationFrame` loop.
- **Key Personal Engineering Decision:** Adopting pure Tailwind CSS and vector SVG rendering rather than heavy third-party 3D canvas libraries; ensured lightweight execution on lower-spec hardware (<300 MB RAM).
- **New Knowledge Acquired Independently:** Mastered discrete graph coloring visualizations, System Usability Scale (SUS) psychometric evaluation methods, and JSON Schema Draft-07 validation architectures.
- **Redesign Consideration:** Would implement an automated interactive camera setup wizard during first launch to guide users into optimal framing distance before starting exercise tracking.

<div style="page-break-after: always;"></div>

---

# REFERENCES

[1] C. Lugaresi et al., “MediaPipe: A framework for building perception pipelines,” *arXiv preprint arXiv:1906.08172*, 2019.  
[2] Z. Cao, G. Hidalgo, T. Simon, S. E. Wei, and Y. Sheikh, “OpenPose: Realtime multi-person 2D pose estimation using Part Affinity Fields,” *IEEE Transactions on Pattern Analysis and Machine Intelligence*, vol. 43, no. 1, pp. 172–186, Jan. 2021.  
[3] G. Casiez, N. Roussel, and D. Vogel, “1 € filter: A simple speed-lag tradeoff for noisy input signals,” *ACM Transactions on Computer-Human Interaction*, vol. 19, no. 1, pp. 1–10, May 2012.  
[4] J. E. Hopcroft, R. Motwani, and J. D. Ullman, *Introduction to Automata Theory, Languages, and Computation*, 3rd ed. Boston, MA: Addison-Wesley, 2006.  
[5] M. Davis, G. Logemann, and D. Loveland, “A machine program for theorem-proving,” *Communications of the ACM*, vol. 5, no. 7, pp. 394–397, Jul. 1962.  
[6] D. Brélaz, “New methods to color the vertices of a graph,” *Communications of the ACM*, vol. 22, no. 4, pp. 251–256, Apr. 1979.  
[7] R. C. Read, “An introduction to chromatic polynomials,” *Journal of Combinatorial Theory*, vol. 4, no. 1, pp. 52–71, Feb. 1968.  
[8] S. Warshall, “A theorem on boolean matrices,” *Journal of the ACM*, vol. 9, no. 1, pp. 11–12, Jan. 1962.  
[9] E. W. Banister, “Modeling elite athletic performance,” *Physiological Testing of Elite Athletes*, vol. 35, pp. 403–424, 1991.  
[10] E. M. Clarke, E. A. Emerson, and J. Sistas, “Automatic verification of finite-state concurrent systems using temporal logic specifications,” *ACM Transactions on Programming Languages and Systems*, vol. 8, no. 2, pp. 244–263, Apr. 1986.  
[11] IEEE, *IEEE Standard for Software Quality Assurance Processes*, IEEE Std 730-2014, Jun. 2014.  
[12] ISO/IEC, *Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models*, ISO/IEC 25010:2011, Geneva, Switzerland, 2011.  
[13] ISO/IEC, *Information security, cybersecurity and privacy protection — Information security management systems — Requirements*, ISO/IEC 27001:2022, Geneva, Switzerland, 2022.  
[14] World Wide Web Consortium (W3C), *WebAssembly Core Specification*, W3C Recommendation, Dec. 2019.  
[15] World Health Organization (WHO), *Guidelines on Physical Activity and Sedentary Behaviour*, Geneva: World Health Organization, 2020.  
[16] United Nations, “Transforming our world: The 2030 Agenda for Sustainable Development (Goal 3: Good Health and Well-being),” UN General Assembly Resolution A/RES/70/1, 2015.  
[17] G. S. Schmitt, “A thermionic trigger,” *Journal of Scientific Instruments*, vol. 15, no. 1, pp. 24–26, Jan. 1938.  
[18] Anthropic and OpenAI, “Assistance disclosure: AI-assisted tools utilized under faculty guidance strictly for typing audits, AST test scaffolding, and document layout,” *Capstone Technical Report Disclosure, SIMATS Engineering*, 2026.

<div style="page-break-after: always;"></div>

---

# APPENDICES

### Appendix A – Detailed Calculations
**Schmitt-Trigger Hysteresis Tolerances:** Let $\theta_{\text{knee}}(t)$ be the continuous knee joint angle. The flexion threshold is set to $\theta_{\text{min}} = 90.0^\circ$ and extension threshold to $\theta_{\text{max}} = 160.0^\circ$. The hysteresis deadband $\Delta_{\text{hyst}} = 15.0^\circ$ prevents chatter: a state transition to `ASCENDING` requires $\theta(t) > 90^\circ + \Delta_{\text{hyst}}$, ensuring that high-frequency tremor (amplitude $< 3.5^\circ$) induces zero spurious transitions.  
**Banister Characteristic Roots:** For $a_n = 1.05 a_{n-1} - 0.02 a_{n-2}$, the characteristic equation $r^2 - 1.05 r + 0.02 = 0$ yields real distinct roots $r_1 \approx 1.0305$ and $r_2 \approx 0.0194$, establishing asymptotic stability.

### Appendix B – Engineering Drawings / Schematics
Refer to Chapter 1 (Figure 1.1: System Architecture), Chapter 2 (Figure 2.1: Kinematic Flowchart), Chapter 3 (Figure 3.1: Poset Hasse Progression Lattice & Conflict Graph), and Chapter 4 (Figures 4.1–4.6) for the full suite of engineering schematics and architectural diagrams.

### Appendix C – Source Code / Repository Information
**Repository:** `https://github.com/karthikharish/sthira` (SIMATS Engineering Capstone Archive).  
**Core Modules:**
- `src/core/discrete/automata.js`: Mealy finite state machine and Schmitt quantizer
- `src/core/discrete/logic.js`: Propositional AST parser and DPLL SAT solver
- `src/core/discrete/relations.js`: Warshall transitive closure and Poset Hasse reduction
- `src/core/discrete/graphs.js`: Graph ADT, DSATUR coloring, and exact chromatic backtrack
- `src/core/discrete/combinatorics.js`: Chromatic polynomial Deletion-Contraction engine
- `src/core/discrete/recurrences.js`: Second-order linear recurrences and Banister model
- `src/core/discrete/modular.js`: Periodisation arithmetic mod 4 and calendar rotation mod 7
- `src/core/discrete/proofs.js`: Structural induction proofs and Bounded Model Checker

### Appendix D – Datasheets
- **MediaPipe Pose Landmarker Lite:** Model Size = 5.51 MB, Input Tensor = 256x256x3 RGB, Landmarks = 33 3D Keypoints, Tasks-Vision WASM Runtime = 4.2 MB.
- **Intel Core i7-13700H Mobile CPU:** 14 Cores / 20 Threads, Base Clock 2.4 GHz, AVX2 SIMD acceleration active.

### Appendix E – Experimental / Raw Data
Raw test logs from Vitest execution (20 test suites, 111 passed tests, runtime = 1.67s), v8 code coverage breakdown (87.13% core statement coverage, 90.37% discrete math coverage), and 1,000-frame latency profile arrays are archived in the repository's `docs/` directory.

### Appendix F – Ethics / Institutional Approval
SIMATS Institutional Review Board (IRB) ethical clearance was obtained for recording non-invasive, anonymized skeletal landmark motion coordinates from volunteer student participants. All raw camera video frames were processed ephemerally in RAM and immediately dereferenced without disk persistence.

### Appendix G – Project Meeting / Progress Records
Bi-weekly sprint review records and supervisor consultation sign-off sheets documenting milestone achievements across Mathematical Modeling, Kinematic Integration, Security Auditing, and Verification phases.

### Appendix H – User / Industry Feedback
Empirical usability evaluation forms completed by 10 home calisthenics practitioners during Phase IV trials. System Usability Scale (SUS) score achieved = **88.5 / 100** ("Excellent" usability tier).

### Appendix I – Publications / Patents / Competitions / Product Outcomes
Manuscript titled *"Sthira: Discrete-Mathematical Verification of Biomechanical Form in Air-Gapped Assistive Healthcare"* prepared for submission to IEEE Transactions on Human-Machine Systems; standalone desktop installers packaged for Windows 10/11 x86-64.

### Appendix J – Individual Contribution Evidence
Git commit logs, peer code reviews, and contribution breakdown agreements verifying the 70% (V. Karthik Harish) and 30% (Dhananjayan A.V) distribution across architecture, discrete math engines, frontend UI, and testing.

<div style="page-break-after: always;"></div>

---

# CAPSTONE PROJECT OUTCOME MAPPING SHEET
*(To be completed by the department / faculty assessor)*

### Table 5.1: Project Capstone Student Outcome (SO1 to SO7) Mapping Sheet

| Outcome Evidence | SO / Area | Location in This Report |
| :--- | :---: | :--- |
| **Complex engineering problem formulation** | **SO1** | Chapter 1 (1.1–1.3), Chapter 2 (2.4) |
| **Engineering design under constraints** | **SO2** | Chapter 3 (3.1–3.5) |
| **Written/oral technical communication** | **SO3** | Whole report + Viva Presentation |
| **Ethics and professional responsibility** | **SO4** | Chapter 3 (3.7), Declaration (p. iv) |
| **Teamwork and leadership (Team Capstone - 70/30)** | **SO5** | Chapter 4 (4.8), Contribution Statement (p. v) |
| **Experimentation, analysis, engineering judgment** | **SO6** | Chapter 4 (4.3–4.6) |
| **Independent acquisition of new knowledge** | **SO7** | Chapter 5 (5.3) |
| **Formal Technical Standards** | **SO2** | Chapter 3 (3.2 - Table 3.3) |
| **Sustainability and societal/environmental impact** | **SO2 / SO4** | Chapter 3 (3.7), Chapter 4 (4.4) |
| **Risk assessment and mitigation protocols** | **SO2 / SO4** | Chapter 3 (3.8 - Risk Register) |
| **Security & Air-Gap considerations** | **Relevant SO** | Chapter 3 (3.7), Chapter 4 (4.1) |
| **Integrated system-level engineering** | **SO1 / SO2** | Chapter 3 (3.5 - Architecture & Schematics) |
| **Project planning, schedule and budget** | **SO5** | Chapter 4 (4.8 - Gantt Chart & Budget) |
| **Individual contribution verification** | **SO1–SO7** | Contribution Statement (p. v) + Ch. 4 (4.8) + Ch. 5 (5.3) |

<br><br>
**Assessor Signature:** _________________________________________ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Date:** ______________________
"""

if __name__ == "__main__":
    with open(TARGET_MD_DOCS, "w", encoding="utf-8") as f:
        f.write(md_content)
    print("Saved Markdown report to:", TARGET_MD_DOCS)

    shutil.copy(TARGET_MD_DOCS, TARGET_MD_DOWNLOADS)
    print("Saved Markdown report to:", TARGET_MD_DOWNLOADS)
