// src/App.jsx
// Root application component.
// Owns all top-level state and routes between screens.
//
// KEY CHANGE from v1:
//   - Eligibility is now determined by the RAG backend (server/),
//     not the hardcoded rule engine (utils/eligibility.js)
//   - Schemes are fetched from MongoDB via the API, not from data/schemes.js
//   - AI explanations come from the RAG chain, not a separate API call

import React, { useState, useEffect } from "react";
import "./styles/global.css";

import { parseVoice }          from "./utils/parseVoice";
import { checkEligibilityRAG, fetchSchemes, checkServerHealth } from "./utils/ragApi";

import { HomeScreen }         from "./components/screens/HomeScreen";
import { VoiceScreen }        from "./components/screens/VoiceScreen";
import { FormScreen }         from "./components/screens/FormScreen";
import { ResultsScreen }      from "./components/screens/ResultsScreen";
import { SchemeDetailScreen } from "./components/screens/SchemeDetailScreen";

const SCREENS = {
  HOME:    "home",
  VOICE:   "voice",
  FORM:    "form",
  RESULTS: "results",
  DETAIL:  "detail",
};

export default function App() {
  // ── Navigation ──────────────────────────────────────────────────────
  const [screen, setScreen] = useState(SCREENS.HOME);
  const go = (s) => setScreen(s);

  // ── Server / scheme state ───────────────────────────────────────────
  const [serverOnline, setServerOnline] = useState(null); // null = checking
  const [schemes, setSchemes]           = useState([]);

  // ── Farmer profile ──────────────────────────────────────────────────
  const [profile,    setProfile]    = useState({});
  const [transcript, setTranscript] = useState("");
  const [formData,   setFormData]   = useState({});
  const [formStep,   setFormStep]   = useState(0);

  // ── Results ─────────────────────────────────────────────────────────
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ragError, setRagError] = useState("");

  // ── Selected scheme detail ───────────────────────────────────────────
  const [selectedItem, setSelectedItem] = useState(null);

  // ── On mount: check server + load schemes ───────────────────────────
  useEffect(() => {
    (async () => {
      const online = await checkServerHealth();
      setServerOnline(online);
      if (online) {
        try {
          const s = await fetchSchemes();
          setSchemes(s);
        } catch (err) {
          console.error("Failed to fetch schemes:", err);
        }
      }
    })();
  }, []);

  // ── Reset everything ────────────────────────────────────────────────
  const resetAll = () => {
    setProfile({});
    setTranscript("");
    setFormData({});
    setFormStep(0);
    setResults([]);
    setSelectedItem(null);
    setRagError("");
    go(SCREENS.HOME);
  };

  // ── Submit handler (shared by voice + form) ──────────────────────────
  const runEligibility = async (farmerProfile) => {
    setLoading(true);
    setRagError("");
    setProfile(farmerProfile);

    try {
      // Call RAG backend — does vector search + LLM reasoning
      const ragResults = await checkEligibilityRAG(farmerProfile);
      setResults(ragResults);
      go(SCREENS.RESULTS);
    } catch (err) {
      console.error("RAG error:", err);
      setRagError(err.message || "Failed to check eligibility. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceSubmit = () => {
    const p = parseVoice(transcript);
    runEligibility(p);
  };

  const handleFormSubmit = () => {
    runEligibility(formData);
  };

  // ── Select a scheme for detail view ─────────────────────────────────
  // No separate AI call needed — aiExplanation already comes from RAG chain
  const handleSelectScheme = (item) => {
    setSelectedItem(item);
    go(SCREENS.DETAIL);
  };

  // ── Render ──────────────────────────────────────────────────────────
  switch (screen) {
    case SCREENS.HOME:
      return (
        <HomeScreen
          onNavigate={go}
          serverOnline={serverOnline}
          schemes={schemes}
        />
      );

    case SCREENS.VOICE:
      return (
        <VoiceScreen
          transcript={transcript}
          setTranscript={setTranscript}
          onSubmit={handleVoiceSubmit}
          onBack={resetAll}
          onGoForm={() => go(SCREENS.FORM)}
          loading={loading}
          error={ragError}
        />
      );

    case SCREENS.FORM:
      return (
        <FormScreen
          formData={formData}
          setFormData={setFormData}
          formStep={formStep}
          setFormStep={setFormStep}
          onSubmit={handleFormSubmit}
          onBack={resetAll}
          loading={loading}
          error={ragError}
        />
      );

    case SCREENS.RESULTS:
      return (
        <ResultsScreen
          results={results}
          profile={profile}
          onSelectScheme={handleSelectScheme}
          onBack={resetAll}
          onReset={resetAll}
          onEditForm={() => go(SCREENS.FORM)}
        />
      );

    case SCREENS.DETAIL:
      return (
        <SchemeDetailScreen
          item={selectedItem}
          onBack={() => go(SCREENS.RESULTS)}
        />
      );

    default:
      return null;
  }
}
