import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import superviseurService from "../services/superviseurService";
import { RefreshCw } from "lucide-react";

const SuperviseurStats = () => {
  const [statsData, setStatsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      window.location.replace("/login-superviseur");
      return;
    }
    chargerStatistiques();
  }, []);

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      setError("");
      // Remplacez par votre appel API réel de statistiques (ex: superviseurService.getStatistiques())
      const data = (await superviseurService.getStatistiques)
        ? superviseurService.getStatistiques()
        : [
            { mois: "Jan", total: 12, validees: 8, refusees: 2 },
            { mois: "Fév", total: 19, validees: 12, refusees: 4 },
            { mois: "Mar", total: 15, validees: 10, refusees: 3 },
            { mois: "Avr", total: 25, validees: 18, refusees: 5 },
            { mois: "Mai", total: 22, validees: 15, refusees: 4 },
            { mois: "Juin", total: 30, validees: 24, refusees: 3 },
          ];
      setStatsData(data);
    } catch (err) {
      console.error("Erreur stats :", err);
      setError("Impossible de charger les statistiques.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <RefreshCw className="spin" size={32} />
        <p>Chargement des graphiques...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-state">{error}</div>;
  }

  return (
    <div className="stats-container">
      <div className="toolbar-card" style={{ marginBottom: "20px" }}>
        <h3>Évolution des Demandes de Franchise</h3>
        <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
          Suivi mensuel des dossiers validés, refusés et du volume global.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }}>
        {/* Graphique en Courbes */}
        <div
          style={{
            background: "#ffffff",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
          }}
        >
          <h4 style={{ marginBottom: "16px", color: "#1e293b" }}>
            Courbe d'Évolution (Mensuelle)
          </h4>
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer>
              <LineChart
                data={statsData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mois" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Total Demandes"
                  stroke="#2563eb"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="validees"
                  name="Validées / Approuvées"
                  stroke="#059669"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="refusees"
                  name="Refusées / Rejetées"
                  stroke="#dc2626"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperviseurStats;
