"use client";

import React, { useState } from "react";
// Link is not used but kept in imports list for completeness if future navigation is added
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import Link from "next/link"; 

const MAX_TIME_UNIT = 500;

// --- THEME CONFIGURATION (Dark Mode with Orange Accent) ---
const BACKGROUND_COLOR = "bg-[#1A1A1A]"; // Deep Dark Gray / Black
const CARD_BG_COLOR = "bg-[#2A2A2A]";   // Slightly lighter card background
const ACCENT_ORANGE_CLASS = "text-[#FF9900]"; // Vibrant Orange (Primary Accent)
const ACCENT_RED_CLASS = "text-[#FF4500]"; // Slightly reddish orange for high visibility (Waiting Time)
const HOVER_ORANGE_BG = "hover:bg-[#CC7A00]";
const BORDER_ORANGE_COLOR = "border-[#FF9900]/40";

// Interfaces remain the same for type safety
interface Process {
  pid: string;
  arrival: number | "";
  burst: number | "";
}

interface ProcessResult extends Omit<Process, "arrival" | "burst"> {
  arrival: number;
  burst: number;
  completion: number;
  waiting: number;
  turnaround: number;
  remaining?: number;
}

const DEFAULT_PROCESS_DATA: Omit<Process, "pid"> = { arrival: "", burst: "" };

const getInitialProcesses = () => [
  { pid: "P1", ...DEFAULT_PROCESS_DATA },
  { pid: "P2", ...DEFAULT_PROCESS_DATA },
  { pid: "P3", ...DEFAULT_PROCESS_DATA },
  { pid: "P4", ...DEFAULT_PROCESS_DATA },
  { pid: "P5", ...DEFAULT_PROCESS_DATA },
];

// --- FCFS Logic (remains unchanged) ---
function fcfs(processes: { pid: string; arrival: number; burst: number }[]) {
  // Sort by arrival time, then by PID for deterministic tie-breaking
  const procs = processes
    .map((p) => ({ ...p }))
    .sort((a, b) => a.arrival - b.arrival || a.pid.localeCompare(b.pid));

  const done: ProcessResult[] = [];
  let time = 0;
  const timeline: (string | "IDLE")[] = [];

  for (const current of procs) {
    let startTime = time;

    // 1. Check for IDLE time (CPU waits for the process to arrive)
    if (current.arrival > time) {
      const idleDuration = current.arrival - time;
      for (let i = 0; i < idleDuration; i++) {
        timeline.push("IDLE");
      }
      startTime = current.arrival;
    }

    // 2. Process Execution (Non-preemptive: runs until completion)
    const completionTime = startTime + current.burst;
    for (let i = 0; i < current.burst; i++) {
      timeline.push(current.pid);
    }

    // 3. Update time and record results
    time = completionTime;

    done.push({
      ...current,
      completion: completionTime,
      turnaround: completionTime - current.arrival,
      waiting: completionTime - current.arrival - current.burst,
    });
  }

  // Compress the timeline: remove consecutive duplicates to simplify Gantt chart display
  const compressedTimeline = timeline.reduce(
    (acc: (string | "IDLE")[], current) => {
      // Check if the current element is different from the last element added
      const lastElement = acc.length > 0 ? acc[acc.length - 1] : undefined;
      if (lastElement !== current) {
        acc.push(current);
      }
      return acc;
    },
    []
  );

  return { timeline: compressedTimeline, results: done };
}

export default function FCFSSimulator() {
  const [processes, setProcesses] = useState<Process[]>(getInitialProcesses());
  const [results, setResults] = useState<ProcessResult[] | null>(null);
  const [timeline, setTimeline] = useState<(string | "IDLE")[] | null>(null);
  const [error, setError] = useState("");

  const updateField = (i: number, field: keyof Process, value: string) => {
    const updated = [...processes];
    setError("");

    if (field === "pid") {
      updated[i].pid = value;
    } else {
      // Ensure only non-negative integers are entered
      if (!/^\d*$/.test(value)) return;
      updated[i][field] = value === "" ? "" : parseInt(value);
    }

    setProcesses(updated);
  };

  const addProcess = () => {
    setProcesses([
      ...processes,
      { pid: `P${processes.length + 1}`, arrival: "", burst: "" },
    ]);
    setResults(null);
    setTimeline(null);
  };

  const removeProcess = (i: number) => {
    const copy = [...processes];
    copy.splice(i, 1);

    // Renumber PIDs after removal
    const renumbered = copy.map((p, index) => ({ ...p, pid: `P${index + 1}` }));
    setProcesses(renumbered);
    setResults(null);
    setTimeline(null);
    setError("");
  };

  const resetProcesses = () => {
    setProcesses(getInitialProcesses());
    setResults(null);
    setTimeline(null);
    setError("");
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    i: number,
    field: "arrival" | "burst"
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();

      // Try to focus on the next field or next process
      const nextField = field === "arrival" ? "burst" : "arrival";
      const nextId = `${nextField}-${i + 1}`; // e.g., burst-0, arrival-1
      
      let nextElement = document.getElementById(nextId);

      // If current field is burst, try to move to the next process's arrival time
      if (field === "burst") {
        nextElement = document.getElementById(`arrival-${i + 2}`); // PIDs are 1-indexed for display
      }

      if (nextElement) {
        nextElement.focus();
      } else if (i === processes.length - 1 && field === "burst") {
        // If it's the last process's burst time, focus on the simulate button
        document.getElementById("simulate-button")?.focus();
      }
    }
  };

  const simulate = () => {
    setError("");
    setResults(null);
    setTimeline(null);

    const validProcesses: { pid: string; arrival: number; burst: number }[] =
      [];

    for (const p of processes) {
      if (!p.pid.trim()) {
        return setError("PID cannot be empty for any process.");
      }

      // Allow empty lines to be ignored if both fields are empty
      if (p.arrival === "" && p.burst === "") {
        continue;
      }

      // Validation checks
      if (p.arrival === "" || p.burst === "") {
        return setError(
          `Process ${p.pid}: Arrival Time and Burst Time must both be filled.`
        );
      }

      const arrival = Number(p.arrival);
      const burst = Number(p.burst);

      if (isNaN(arrival) || isNaN(burst)) {
        return setError(
          `Process ${p.pid}: Arrival Time and Burst Time must be valid numbers.`
        );
      }

      if (arrival < 0 || burst <= 0) {
        return setError(
          `Process ${p.pid}: Arrival Time must be ≥ 0 and Burst Time must be ≥ 1.`
        );
      }
      if (arrival > MAX_TIME_UNIT || burst > MAX_TIME_UNIT) {
        return setError(
          `Process ${p.pid}: Value too large. Times must be ≤ ${MAX_TIME_UNIT}.`
        );
      }

      validProcesses.push({ pid: p.pid, arrival, burst });
    }

    if (validProcesses.length === 0) {
      return setError("Please define at least one process.");
    }

    const out = fcfs(validProcesses);

    // Sort results back by PID for consistent display
    setResults(out.results.sort((a, b) => a.pid.localeCompare(b.pid)));
    setTimeline(out.timeline);
  };

  let avgW = 0,
    avgT = 0;

  if (results && results.length > 0) {
    avgW = results.reduce((a, b) => a + b.waiting, 0) / results.length;
    avgT = results.reduce((a, b) => a + b.turnaround, 0) / results.length;
  }

  return (
    // Use theme BACKGROUND_COLOR
    <main className={`min-h-screen text-white font-sans p-4 md:p-8 ${BACKGROUND_COLOR}`}>
      
      {/* Header/Title Section */}
      <div className="flex items-center border-b border-gray-700 pb-3 mb-8">
        {/* Use theme ACCENT_ORANGE_CLASS for title */}
        <h1 className={`text-3xl font-extrabold text-center md:text-left ${ACCENT_ORANGE_CLASS}`}>
          FCFS Scheduling Simulator
        </h1>
      </div>
      <hr className="border-gray-700 my-4 opacity-30" />

      <section className="max-w-4xl mx-auto">
        
        {/* Input Parameters Section */}
        {/* Use theme CARD_BG_COLOR and BORDER_ORANGE_COLOR */}
        <div className={`mb-8 p-6 ${BORDER_ORANGE_COLOR} ${CARD_BG_COLOR} shadow-2xl rounded-xl`}>
          <h2 className="text-2xl font-bold mb-4">⚙️ Input Parameters</h2>

          <div className="mb-4 pb-4 border-b border-gray-600">
            {/* Use theme ACCENT_ORANGE_CLASS */}
            <p className={`text-sm font-semibold ${ACCENT_ORANGE_CLASS}`}>
              Algorithm: First Come, First Served (FCFS)
            </p>
            <p className="text-xs text-gray-400">
              Max Time Unit: {MAX_TIME_UNIT}. FCFS is inherently non-preemptive.
            </p>
          </div>

          {error && (
            <div className="border border-red-500 bg-red-900/50 p-3 mb-4 rounded-lg">
              <p className="text-red-400 font-bold">🚨 {error}</p>
            </div>
          )}

          {/* Process Input Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-700/50">
                  <th className="p-3 border border-gray-600 w-[25%] min-w-[70px]">
                    P
                  </th>
                  <th className="p-3 border border-gray-600 w-[25%]">
                    Arrival Time (ms)
                  </th>
                  <th className="p-3 border border-gray-600 w-[25%]">
                    Burst Time (ms)
                  </th>
                  <th className="p-3 border border-gray-600 w-[25%]">Action</th>
                </tr>
              </thead>

              <tbody>
                {processes.map((p, i) => (
                  <tr key={i} className={`bg-transparent hover:${CARD_BG_COLOR}/70 transition-colors`}>
                    {/* PID */}
                    <td className="p-2 border border-gray-700 text-center min-w-[70px]">
                      <input
                        value={p.pid}
                        readOnly
                        // Use theme colors
                        className={`w-full text-center border border-gray-600 p-2 font-mono 
                           focus:border-[#FF9900] ${CARD_BG_COLOR} text-white cursor-not-allowed rounded-md outline-none`}
                        placeholder={`P${i + 1}`}
                      />
                    </td>

                    {/* Arrival Time */}
                    <td className="p-2 border border-gray-700 text-center">
                      <input
                        type="text"
                        id={`arrival-${i + 1}`}
                        value={p.arrival}
                        onChange={(e) =>
                          updateField(i, "arrival", e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(e, i, "arrival")}
                        // Use theme colors
                        className={`w-full text-center border border-gray-600 p-2 font-mono focus:${BORDER_ORANGE_COLOR} ${BACKGROUND_COLOR} text-white rounded-md outline-none transition-colors`}
                        placeholder="e.g., 0"
                        maxLength={MAX_TIME_UNIT.toString().length}
                      />
                    </td>

                    {/* Burst Time */}
                    <td className="p-2 border border-gray-700 text-center">
                      <input
                        type="text"
                        id={`burst-${i + 1}`}
                        value={p.burst}
                        onChange={(e) => updateField(i, "burst", e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, i, "burst")}
                        // Use theme colors
                        className={`w-full text-center border border-gray-600 p-2 font-mono focus:${BORDER_ORANGE_COLOR} ${BACKGROUND_COLOR} text-white rounded-md outline-none transition-colors`}
                        placeholder="e.g., 5"
                        maxLength={MAX_TIME_UNIT.toString().length}
                      />
                    </td>

                    {/* Action */}
                    <td className="p-2 border border-gray-700 text-center">
                      <button
                        onClick={() => removeProcess(i)}
                        className="bg-red-700 hover:bg-red-800 text-white text-xs py-2 px-3 rounded-full transition duration-150 shadow-md"
                      >
                        Remove X
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <button
              id="simulate-button"
              onClick={simulate}
              // Use theme ACCENT_ORANGE_CLASS for primary action button
              className={`bg-[#FF9900] ${HOVER_ORANGE_BG} text-gray-900 font-bold w-full sm:w-auto py-3 px-8 rounded-full shadow-2xl transition duration-150 transform hover:scale-[1.02]`}
            >
              🚀 SIMULATE FCFS
            </button>

            <div className="flex space-x-4 w-full sm:w-auto justify-end">
              <button
                id="add-process-button"
                onClick={addProcess}
                // Use CARD_BG_COLOR with an orange border for secondary action
                className={`${CARD_BG_COLOR} border border-[#FF9900]/50 hover:bg-gray-700 text-white py-2 px-4 rounded-full shadow-md transition duration-150`}
              >
                + Add Process
              </button>
              <button
                onClick={resetProcesses}
                // Use gray scale that fits better
                className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-full shadow-md transition duration-150"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {results && (
          <div className="mt-8">
            <SimulationOutput
              results={results}
              timeline={timeline}
              avgW={avgW}
              avgT={avgT}
            />
          </div>
        )}
      </section>
      
      {/* Footer */}
      <footer className="border-t border-gray-700 pt-4 mt-12 text-center text-sm text-gray-500">
        <p>
          &copy; {new Date().getFullYear()} CPU Scheduling Simulator.
        </p>
        <p>First-Come, First-Served (FCFS) Algorithm.</p>
      </footer>
    </main>
  );
}

// Separate component for Simulation Output to keep the main component cleaner
interface OutputProps {
  results: ProcessResult[];
  timeline: (string | "IDLE")[] | null;
  avgW: number;
  avgT: number;
}

function SimulationOutput({ results, timeline, avgW, avgT }: OutputProps) {
    // A function to deterministically assign colors to PIDs for the Gantt chart
    const getProcessColor = (pid: string | "IDLE") => {
        if (pid === "IDLE") {
            return "bg-gray-600/50 text-gray-400 border border-gray-500";
        }
        // Simple hash function for consistent color assignment
        const hash = pid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const colors = [
            "bg-blue-600",
            "bg-green-600",
            "bg-purple-600",
            "bg-teal-600",
            "bg-yellow-600",
            "bg-red-600",
        ];
        const colorClass = colors[hash % colors.length];
        return `${colorClass} text-white font-bold`;
    };


  return (
    // Use theme CARD_BG_COLOR and BORDER_ORANGE_COLOR
    <section className={`p-6 ${BORDER_ORANGE_COLOR} ${CARD_BG_COLOR} shadow-2xl rounded-xl`}>
      <div className="flex items-center border-b border-gray-700 pb-3 mb-6">
        {/* Use theme ACCENT_ORANGE_CLASS */}
        <h2 className={`text-2xl font-bold ${ACCENT_ORANGE_CLASS}`}>📊 Simulation Output</h2>
      </div>

      {/* Gantt Chart/Timeline */}
      {timeline && (
        <>
          <h3 className="text-lg font-semibold mb-2 text-white">
            Gantt Chart (Execution Timeline)
          </h3>
          {/* Use theme BACKGROUND_COLOR and border-gray-600 */}
          <div className={`p-3 mb-6 ${BACKGROUND_COLOR} rounded-lg font-mono overflow-x-auto text-sm whitespace-nowrap border border-gray-600`}>
            
            <div className="mt-2 flex flex-row border border-gray-700 rounded-md">
                {timeline.map((item, index) => {
                    const colorClasses = getProcessColor(item);
                    
                    // Simple visual block representation:
                    return (
                        <div key={index} 
                            // Calculate width based on average number of segments for visual spacing
                            style={{ flexBasis: `${100 / timeline.length}%`, minWidth: '40px' }}
                            className={`inline-block ${colorClasses} text-center py-2 text-xs transition-all duration-300 first:rounded-l-md last:rounded-r-md`}
                        >
                            {item}
                        </div>
                    );
                })}
            </div>
            <p className="mt-4 text-gray-400 italic">Order of Execution: {timeline.join(" → ")}</p>
          </div>
        </>
      )}
      <hr className="border-gray-700 my-6 opacity-30" />

      {/* Process Metrics Table */}
      <h3 className="text-lg font-semibold mb-2 text-white">
        Process Metrics
      </h3>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-700 rounded-md overflow-hidden">
          <thead>
            <tr className="bg-gray-700/50">
              <th className="p-3 border border-gray-600">P</th>
              <th className="p-3 border border-gray-600">Arrival</th>
              <th className="p-3 border border-gray-600">Burst</th>
              <th className="p-3 border border-gray-600">Completion</th>
              {/* Use theme ACCENT_ORANGE_CLASS for Turnaround column header */}
              <th className="p-3 border border-gray-600 bg-[#FF9900] text-gray-900">
                Turnaround (TAT)
              </th>
              {/* Use ACCENT_RED_CLASS for Waiting column header */}
              <th className="p-3 border border-gray-600 bg-[#FF4500] text-gray-900">
                Waiting (WT)
              </th>
            </tr>
          </thead>

          <tbody>
            {results.map((p) => (
              <tr key={p.pid} className={`${CARD_BG_COLOR} hover:bg-gray-700/70 transition-colors`}>
                <td className="p-2 border border-gray-700 text-center font-bold">
                  {p.pid}
                </td>
                <td className="p-2 border border-gray-700 text-center text-gray-300">
                  {p.arrival}
                </td>
                <td className="p-2 border border-gray-700 text-center text-gray-300">
                  {p.burst}
                </td>
                <td className="p-2 border border-gray-700 text-center text-gray-300">
                  {p.completion}
                </td>
                {/* Use theme ACCENT_ORANGE_CLASS for Turnaround data */}
                <td className="p-2 border border-gray-700 text-center bg-[#FF9900]/30 text-[#FF9900] font-semibold">
                  {Math.round(p.turnaround)}
                </td>
                {/* Use ACCENT_RED_CLASS for Waiting data */}
                <td className="p-2 border border-gray-700 text-center bg-[#FF4500]/30 text-[#FF4500] font-semibold">
                  {Math.round(p.waiting)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 border border-gray-600 bg-gray-700/50 rounded-lg flex flex-col sm:flex-row justify-around text-lg font-bold space-y-2 sm:space-y-0">
        <p className="text-gray-300">
          Avg Waiting Time (WT):{" "}
          {/* Use ACCENT_RED_CLASS for Avg Waiting */}
          <span className={ACCENT_RED_CLASS}>{avgW.toFixed(2)} ms</span>
        </p>
        <p className="text-gray-300">
          Avg Turnaround Time (TAT):{" "}
          {/* Use theme ACCENT_ORANGE_CLASS for Avg Turnaround */}
          <span className={ACCENT_ORANGE_CLASS}>{avgT.toFixed(2)} ms</span>
        </p>
      </div>
    </section>
  );
}