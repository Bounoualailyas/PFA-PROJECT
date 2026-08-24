import React, { useEffect, useState } from "react";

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

import {
  RefreshCw,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import superviseurService from "../services/superviseurService";

import "./SuperviseurDashboard.css";

const SuperviseurStats = () => {
  const [statsData, setStatsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // CHARGEMENT
  // =========================================================

  useEffect(() => {
    const token =
      sessionStorage.getItem("accessToken") ||
      sessionStorage.getItem("token");

    if (!token) {
      window.location.replace(
        "/login-superviseur"
      );
      return;
    }

    chargerStatistiques();
  }, []);

  // =========================================================
  // STATISTIQUES
  // =========================================================

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      setError("");

      /*
       * IMPORTANT :
       *
       * Le backend actuel retourne les statistiques
       * globales avec getStats().
       *
       * Exemple :
       * {
       *   total: 20,
       *   enAttente: 5,
       *   affectees: 7,
       *   validees: 6,
       *   refusees: 2
       * }
       */

      const data =
        await superviseurService.getStats();

      /*
       * Transformation des statistiques globales
       * en données utilisables par Recharts.
       *
       * Comme le backend ne retourne pas encore
       * une statistique mensuelle, on affiche
       * les catégories disponibles.
       */

      const chartData = [
        {
          mois: "Total",
          total: Number(data?.total ?? 0),
          validees: Number(
            data?.validees ?? 0
          ),
          refusees: Number(
            data?.refusees ?? 0
          ),
        },
        {
          mois: "En attente",
          total: Number(
            data?.enAttente ?? 0
          ),
          validees: 0,
          refusees: 0,
        },
        {
          mois: "Affectées",
          total: Number(
            data?.affectees ?? 0
          ),
          validees: 0,
          refusees: 0,
        },
      ];

      setStatsData(chartData);
    } catch (err) {
      console.error(
        "Erreur statistiques :",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de charger les statistiques."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="loading-state">

        <RefreshCw
          className="spin"
          size={32}
        />

        <p>
          Chargement des graphiques...
        </p>

      </div>
    );
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="error-state">
        {error}
      </div>
    );
  }

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="stats-container">

      <div
        className="toolbar-card"
        style={{
          marginBottom: "20px",
        }}
      >

        <div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >

            <TrendingUp
              size={22}
              color="#2563eb"
            />

            <h3
              style={{
                margin: 0,
              }}
            >
              Statistiques des demandes
            </h3>

          </div>

          <p
            style={{
              color: "#64748b",
              fontSize: "14px",
              margin: "8px 0 0",
            }}
          >
            Vue globale des dossiers
            de franchise.
          </p>

        </div>

        <button
          className="btn-refresh"
          onClick={chargerStatistiques}
        >
          <RefreshCw size={17} />
          Actualiser
        </button>

      </div>

      {/* =====================================================
          COURBE
      ===================================================== */}

      <div
        style={{
          background: "#ffffff",
          padding: "20px",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          marginBottom: "24px",
        }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "16px",
          }}
        >

          <TrendingUp
            size={20}
            color="#2563eb"
          />

          <h4
            style={{
              margin: 0,
              color: "#1e293b",
            }}
          >
            Évolution des dossiers
          </h4>

        </div>

        <div
          style={{
            width: "100%",
            height: 350,
          }}
        >

          <ResponsiveContainer>
            <LineChart
              data={statsData}
              margin={{
                top: 10,
                right: 30,
                left: 0,
                bottom: 0,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="mois"
              />

              <YAxis />

              <Tooltip />

              <Legend />

              <Line
                type="monotone"
                dataKey="total"
                name="Total"
                stroke="#2563eb"
                strokeWidth={3}
              />

              <Line
                type="monotone"
                dataKey="validees"
                name="Validées"
                stroke="#059669"
                strokeWidth={3}
              />

              <Line
                type="monotone"
                dataKey="refusees"
                name="Refusées"
                stroke="#dc2626"
                strokeWidth={3}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>

      </div>

      {/* =====================================================
          BAR CHART
      ===================================================== */}

      <div
        style={{
          background: "#ffffff",
          padding: "20px",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
        }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "16px",
          }}
        >

          <BarChart3
            size={20}
            color="#2563eb"
          />

          <h4
            style={{
              margin: 0,
              color: "#1e293b",
            }}
          >
            Répartition des dossiers
          </h4>

        </div>

        <div
          style={{
            width: "100%",
            height: 350,
          }}
        >

          <ResponsiveContainer>
            <BarChart
              data={statsData}
            >

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="mois"
              />

              <YAxis />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="total"
                name="Total"
                fill="#2563eb"
              />

              <Bar
                dataKey="validees"
                name="Validées"
                fill="#059669"
              />

              <Bar
                dataKey="refusees"
                name="Refusées"
                fill="#dc2626"
              />

            </BarChart>
          </ResponsiveContainer>

        </div>

      </div>

    </div>
  );
};

export default SuperviseurStats;