# Sthira (स्थिर)

> **"Sthira: An Offline Discrete-Mathematical Coach for Preventive Healthcare through Automated Exercise Verification and Constraint-Based Weekly Planning"**  
> *University Capstone Project: UBA0416 &bull; Aligned with United Nations Sustainable Development Goal 3 (SDG 3: Good Health and Well-being).*

- **Live Web App (GitHub Pages):** https://karthikharish170260.github.io/Sthira/
- **Windows Desktop Downloads (NSIS Installer & Portable `.exe`):** https://github.com/KarthikHarish170260/Sthira/releases

---

## 1. Executive Summary

**Sthira** is a production-grade, 100% offline desktop application built with pure ES2022 JavaScript, React 18, Vite, and Electron. It transforms **Discrete Mathematics** from theoretical blackboard abstractions into a real, load-bearing engineering foundation for preventive healthcare.

Unlike commercial fitness apps that rely on cloud servers, video streaming, or crude repetition heuristics, Sthira operates inside a strict **zero-telemetry air-gapped sandbox**:
- **Zero Cloud Dependencies**: The MediaPipe Pose Landmarker model (`pose_landmarker_lite.task`, 5.51 MB) and WASM binaries are bundled locally in `/resources/models/`.
- **Absolute Privacy**: Camera video frames are processed ephemerally in volatile GPU/CPU memory and immediately dereferenced. No raw frames are ever written to disk or transmitted over any network socket.
- **Hardware Air-Gap Firewall**: The Electron main process intercepts 100% of outbound network requests (`onBeforeRequest`), strictly blocking remote URLs, CDNs, and telemetry, reinforced by a strict Content Security Policy (`connect-src 'self' sthira-asset:`).
- **Load-Bearing Discrete Math**: Form verification, repetition counting, exercise substitutions, progression ladders, weekly scheduling, periodisation, and overload tracking are powered by pure, dependency-free mathematical algorithms.

---

## 2. System Architecture

```
+---------------------------------------------------------------------------------------+
|                                    STHIRA DESKTOP                                     |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   +-------------------------------------------------------------------------------+   |
|   |                          ELECTRON MAIN PROCESS                                |   |
|   |  - Sandboxing (contextIsolation: true, nodeIntegration: false)                |   |
|   |  - Air-Gap Firewall (Intercepts & Drops 100% Outbound Network Traffic)        |   |
|   |  - Custom Protocol: sthira-asset:// (Streams Local Models from /resources)    |   |
|   |  - Atomic JSON Storage Engine (Atomic Temp File + Flush + Rename)             |   |
|   +---------------------------------------+---------------------------------------+   |
|                                           | contextBridge (Typed API)                 |
|   +---------------------------------------v---------------------------------------+   |
|   |                       ELECTRON PRELOAD BRIDGE                                 |   |
|   |  - window.sthiraApi.storage (get, set, delete)                                |   |
|   |  - window.sthiraApi.system (platform, versions)                               |   |
|   +---------------------------------------+---------------------------------------+   |
|                                           | Typed IPC Boundary                        |
|   +---------------------------------------v---------------------------------------+   |
|   |                       REACT 18 RENDERER APPLICATION                           |   |
|   |                                                                               |   |
|   |   [Coach View]       [Weekly Planner]      [Math Lab]       [Proof Lab]       |   |
|   |   - Live Overlay     - Conflict Graph      - 6 Explorers    - Formal Proofs   |   |
|   |   - DFA Visualizer   - DSATUR Coloring     - Minimization   - Model Checker   |   |
|   |   - Cues Engine      - Combinatorics       - DPLL SAT       - Invariants      |   |
|   |                                                                               |   |
|   |   [Exercise Editor]                 [History & Analytics]    [Settings]       |   |
|   |   - Schema / DFA / SAT Checks       - Banister Fatigue       - Calibration    |   |
|   |   - Live Simulator Runner           - Overload Curves        - Hardware       |   |
|   +---------------------------------------+---------------------------------------+   |
|                                           |                                           |
|   +---------------------------------------v---------------------------------------+   |
|   |                     CORE DISCRETE MATHEMATICAL ENGINES                        |   |
|   |  1. automata.js      (DFA, Mealy Machine, Schmitt Trigger, Hopcroft/Moore)    |   |
|   |  2. logic.js         (AST Parser, Truth Table, NNF/CNF, DPLL SAT Solver)      |   |
|   |  3. relations.js     (Boolean Matrix, Warshall Closure, Poset Hasse Ladders)  |   |
|   |  4. graphs.js        (Graph ADT, DSATUR, Welsh-Powell, Exact Chi Backtracking)|   |
|   |  5. combinatorics.js (Chromatic Polynomial Deletion-Contraction, Pigeonhole)  |   |
|   |  6. recurrences.js   (Characteristic Roots, Affine Models, Banister Fatigue)  |   |
|   |  7. modular.js       (Mesocycle Periodisation mod 4, Schedule mod 7, Zn)      |   |
|   |  8. proofs.js        (Structural Induction Invariants, Bounded Model Checker) |   |
|   +---------------------------------------+---------------------------------------+   |
|                                           |                                           |
|   +---------------------------------------v---------------------------------------+   |
|   |                    POSE ESTIMATION & SIMULATION PIPELINE                      |   |
|   |  - MediaPipe Pose Landmarker Lite (tasks-vision WASM, GPU/CPU auto-fallback)   |   |
|   |  - 3D Vector Geometry (Zero-allocation dot product & arccos joint angles)    |   |
|   |  - One Euro Filter (Adaptive low-pass jitter filter, >60% stationary smooth)  |   |
|   |  - Synthetic Kinematic Simulator (Parametric 3D 33-landmark generator)        |   |
|   +-------------------------------------------------------------------------------+   |
+---------------------------------------------------------------------------------------+
```

---

## 3. Discrete Mathematics to Code Traceability Matrix

Every theoretical concept is implemented in pure ES2022 JavaScript in `/src/core/discrete/` with zero third-party dependencies, strictly unit-tested, and actively driving product features:

| Discrete Math Concept | Formal Mathematical Definition | Source File | Real Product Application | Viva Showpiece Visualizer |
| :--- | :--- | :--- | :--- | :--- |
| **1. Finite Automata & Mealy Machines** | $M = (Q, \Sigma, \delta, q_0, F, \Lambda, \lambda)$ with Schmitt-trigger quantizer | `/src/core/discrete/automata.js` | **Repetition Counting Engine**: Gating reps on full physical cycle; traps partial depth in sink state `INVALID_REP`. | **Automata Explorer**: Live transition visualizer, reachability/determinism audit, and Hopcroft/Moore table-filling minimization. |
| **2. Propositional Logic & DPLL SAT** | Recursive descent AST, CNF conversion, DPLL backtrack solver | `/src/core/discrete/logic.js` | **Exercise Form Rule Validator**: Evaluates biomechanical predicates (e.g. `knee_valgus`, `depth_reached`); detects contradictory rules at config load. | **Logic & SAT Explorer**: Interactive $2^n$ truth table, CNF clause display, and step-by-step DPLL decision trace. |
| **3. Sets, Binary Relations & Posets** | $M_R \in \{0, 1\}^{n \times m}$, Warshall transitive closure $W^{(k)}$, Hasse reduction $Cover(R)$ | `/src/core/discrete/relations.js` | **Movement Substitution & Ladders**: Maps exercises to engaged muscle groups; computes calisthenics progression ladders (Wall $\to$ Push-up $\to$ Diamond). | **Relations Explorer**: Interactive 2D boolean relation matrix, Warshall $W^{(0)} \to W^{(n)}$ step runner, and Hasse diagram ladders. |
| **4. Graph Theory & Coloring** | $G = (V, E)$, DSATUR dynamic saturation degree, exact branch-and-bound $\chi(G)$ | `/src/core/discrete/graphs.js` | **Weekly Workout Planner**: Sessions are vertices $V$, 48h muscle recovery collisions are edges $E$, days are colors $C$. Solves optimal schedule. | **Graph Explorer**: SVG force-directed conflict graph, DSATUR vs Welsh-Powell comparison, and minimal conflict cycle extractor. |
| **5. Counting & Combinatorics** | $P(G, k) = P(G - e, k) - P(G / e, k)$, Pigeonhole Principle $|V| \le k \cdot C$ | `/src/core/discrete/combinatorics.js` | **Combinatorial Plan Counter**: Calculates the exact number of conflict-free weekly schedules available given $k$ days; flags capacity bottlenecks. | **Combinatorics Panel**: Exact $P(G, k)$ valid plan combinations count table, binomial coefficients, and Pigeonhole capacity alert. |
| **6. Recurrence Relations** | Second-order linear recurrence $a_n = c_1 a_{n-1} + c_2 a_{n-2}$, characteristic roots | `/src/core/discrete/recurrences.js` | **Progressive Overload & Fatigue Dynamics**: Closed-form overload curves; Banister bi-exponential recovery $P(t) = F(t) - f(t)$. | **Recurrence Explorer**: Closed-form vs iterative simulation table verified within $\epsilon < 10^{-6}$; Banister supercompensation peak chart. |
| **7. Modular Arithmetic** | Periodisation $w \equiv 0 \pmod 4$, calendar rotation $d \pmod 7$, $(\mathbb{Z}_n, +_n)$ | `/src/core/discrete/modular.js` | **Mesocycle Periodisation**: Automatically schedules a 40% volume deload on week 4 to prevent overtraining and systemic joint fatigue. | **Modular Explorer**: 12-week macrocycle blocks, Extended Euclidean algorithm ($\gcd(a, b)$, Bézout coefficients), and $\mathbb{Z}_n$ Cayley table. |
| **8. Mathematical Induction & Model Checking** | Formal structural induction proofs; exhaustive bounded search $\Sigma^{\le N}$ | `/src/core/discrete/proofs.js` | **Safety Invariant Verification**: Formally proves rep monotonicity requires visiting `BOTTOM`; traps counterexamples on flawed automata. | **Proof Lab**: Structured mathematical induction proofs (Basis, Hypothesis, Step); interactive Bounded Model Checker with trace playback. |

---

## 4. The Push-Up Extensibility Proof (Zero-Code Proof)

Sthira's core design requirement stipulates that adding an entirely new exercise to the system must require **ONLY a JSON configuration file**—zero modifications to JavaScript, React components, or core algorithms.

We prove this in Phase 8 via [`/exercises/pushup.json`](file:///exercises/pushup.json):
1. **The JSON Configuration**: Defines elbow angle quantisation $[90^\circ, 160^\circ]$, the 5-state Mealy automaton, propositional form rules (`NOT hip_sag`, `depth_reached OR NOT at_bottom`), and target muscles.
2. **Zero Code Changes**: No modifications were made to the exercise registry, coach loop, or validator.
3. **Automated Verification**: Run `npm test tests/exercises/pushup_proof.test.js` to observe that `pushup.json` is validated by `ExerciseConfigValidator`, successfully executes in `RepetitionAutomaton`, counts clean push-up reps, and correctly traps sagging hips in the form rule evaluator.

---

## 5. Five-Minute Viva Presentation Script

Use this script during capstone examination or viva presentation:

### Minute 0:00 – 1:00: Problem Statement, SDG 3 & Air-Gap Security
- *"Good morning, respected examiners. Today I present **Sthira**, an offline discrete-mathematical desktop coach for preventive healthcare, addressing UN Sustainable Development Goal 3."*
- *"Musculoskeletal injuries from improper home exercise and overtraining cost millions annually. Existing apps stream user video to cloud servers—a major privacy violation—and rely on opaque neural network heuristics."*
- *"Sthira is fundamentally different: it operates 100% offline with zero network connectivity. Video frames are processed strictly in GPU memory and immediately dereferenced. As seen in our architecture, our Electron main process enforces an air-gap firewall that drops 100% of outbound connections."*

### Minute 1:00 – 2:00: Coach View & Automaton State Machine Verification
- *"Let us navigate to the **Coach View**. Sthira features a built-in synthetic 3D kinematic simulator, allowing full demonstration without relying on camera hardware."*
- *"Observe the repetition counter: it is not a threshold trigger; it is a formal **Mealy Finite State Machine**. As the simulator descends, the Schmitt-trigger quantizer shifts continuous angles into discrete symbols: `STANDING` $\to$ `DESCENDING` $\to$ `BOTTOM` $\to$ `ASCENDING` $\to$ `STANDING`."*
- *"The Mealy output `rep_increment` is strictly emitted upon full cycle completion. If the user performs a shallow repetition that reverses before hitting `BOTTOM`, the automaton redirects to `INVALID_REP`—preventing false rep counts."*

### Minute 2:00 – 3:00: Weekly Planner & Graph Theory Coloring
- *"Next, we open the **Weekly Planner**. Scheduling workouts while respecting recovery constraints is mathematically isomorphic to the **Graph Vertex Coloring Problem**."*
- *"Workouts are modeled as vertices $V$. If two sessions share muscle groups that require 48 hours of recovery, an edge $E$ connects them. Calendar days are colors $C$."*
- *"Sthira implements **DSATUR** dynamic saturation degree coloring and exact branch-and-bound backtracking to compute the chromatic number $\chi(G)$. Additionally, using the recursive **Deletion-Contraction algorithm**, it calculates the chromatic polynomial $P(G, k)$, informing the user exactly how many valid weekly combinations exist."*

### Minute 3:00 – 4:00: Math Lab (Minimization, DPLL SAT & Posets)
- *"Let us inspect the **Math Lab**—the academic core of our capstone."*
- *"In **Automata**, we can feed custom symbol strings and run the **Hopcroft/Moore table-filling state minimization algorithm**, proving that redundant states are merged into canonical equivalence classes."*
- *"In **Logic & SAT**, we convert exercise form rules into Conjunctive Normal Form (CNF) and execute our dependency-free **DPLL SAT solver**, detecting whether exercise rules contain contradictory requirements at compile time."*
- *"In **Relations**, we view exercise-to-muscle mappings as boolean matrices, compute **Warshall's reachability closure**, and construct **Hasse diagram transitive reductions** to generate calisthenics progression ladders."*

### Minute 4:00 – 5:00: Proof Lab & Automated Bounded Model Checking
- *"Finally, in the **Proof Lab**, we demonstrate that mathematical rigor is verifiable. We provide formal structural induction proofs for system safety invariants."*
- *"More importantly, Sthira features an automated **Bounded Model Checker ($\Sigma^{\le N}$)**. Let us select our 'Flawed Squat Automaton' that skips the bottom position and run the model checker at depth $N=4$ across 341 input words."*
- *"In under 20 milliseconds, the checker halts, flags **COUNTEREXAMPLE DETECTED**, and extracts the exact minimal sequence proving the invariant violation."*
- *"In conclusion, Sthira demonstrates that Discrete Mathematics is not merely theoretical—it is the ideal foundation for verifiable, privacy-preserving, preventive digital healthcare. Thank you, and I welcome your questions."*

---

## 6. Getting Started & Running Offline

### Prerequisites
- Node.js (v18.0.0 or higher)
- Windows 10/11 (or macOS / Linux)

### Installation
```powershell
# 1. Install dependencies
npm install

# 2. Download MediaPipe Pose Landmarker model and local WASM binaries
npm run setup:models

# 3. Verify complete test suite (101 unit and property tests)
npm run test:coverage

# 4. Launch the application in offline development mode
npm run dev:electron
```

### Building Distributable Packages
```powershell
# Build production bundle and Windows NSIS installer + portable executable
npm run dist
```

---

## 7. Verification & Quality Assurance

- **Total Test Suites**: 18 test files
- **Total Unit & Property Tests**: 101 tests passed (100% pass rate)
- **Core Statement Coverage**: **87.29%** (exceeds capstone requirement of 85%)
- **Zero-Telemetry Audit**: Tested via `/tests/network-isolation.test.js`
- **Zero TypeScript / Zero Native Binaries**: Pure standard ES2022 JavaScript
