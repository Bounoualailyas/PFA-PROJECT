import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  UserCheck,
  CheckCircle2,
  XCircle,
  FileText,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import superviseurService from "../services/superviseurService";
import "./SuperviseurStats.css";

const SuperviseurStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    chargerStatistiques();
  }, []);

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await superviseurService.getStats();
      setStats(data);
    } catch (err) {
      console.error("Erreur lors du chargement des statistiques :", err);
      setError(
        err.response?.data?.message || "Impossible de charger les statistiques."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="stats-loading">
        <RefreshCw className="spin" size={28} />
        <span>Chargement des statistiques...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stats-error">
        <AlertCircle size={20} />
        <span>{error}</span>
        <button onClick={chargerStatistiques} className="btn-retry">
          Réessayer
        </button>
      </div>
    );
  }

  if (!stats) return null;

  // Calcul du pourcentage pour chaque état (pour les barres de progression)
  const total = stats.totalDemandes || 1; // Évite la division par zéro
  const calculatePercent = (count) => Math.round(((count || 0) / total) * 100);

  return (
    <div className="superviseur-stats-container">
      {/* HEADER */}
      <div className="stats-header">
        <div>
          <h2><BarChart3 size={24} /> Statistiques des Demandes</h2>
          <p>Vue d'ensemble sur le traitement et la répartition des dossiers de franchise</p>
        </div>
        <button className="btn-refresh-stats" onClick={chargerStatistiques}>
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      {/* CARTES DE SYNTHÈSE */}
      <div className="stats-cards-grid">
        <div className="stat-box total">
          <div className="box-icon"><FileText size={22} /></div>
          <div className="box-content">
            <span className="box-value">{stats.totalDemandes}</span>
            <span className="box-label">Total Demandes</span>
          </div>
        </div>

        <div className="stat-box orange">
          <div className="box-icon"><Clock size={22} /></div>
          <div className="box-content">
            <span className="box-value">{stats.demandesEnAttente}</span>
            <span className="box-label">En attente d'affectation</span>
          </div>
        </div>

        <div className="stat-box blue">
          <div className="box-icon"><UserCheck size={22} /></div>
          <div className="box-content">
            <span className="box-value">{stats.demandesAffectees}</span>
            <span className="box-label">Affectées aux agents</span>
          </div>
        </div>

        <div className="stat-box green">
          <div className="box-icon"><CheckCircle2 size={22} /></div>
          <div className="box-content">
            <span className="box-value">{stats.demandesValidees}</span>
            <span className="box-label">Validées</span>
          </div>
        </div>

        <div className="stat-box red">
          <div className="box-icon"><XCircle size={22} /></div>
          <div className="box-content">
            <span className="box-value">{stats.demandesRefusees}</span>
            <span className="box-label">Refusées / Rejetées</span>
          </div>
        </div>
      </div>

      {/* RÉPARTITION PAR ÉTAT (MAPPING DYNAMIQUE DE DEMANDESPARETAT) */}
      {stats.demandesParEtat && Object.keys(stats.demandesParEtat).length > 0 && (
        <div className="stats-breakdown-card">
          <h3>Répartition globale par État du dossier</h3>
          <div className="breakdown-list">
            {Object.entries(stats.demandesParEtat).map(([etat, count]) => {
              const percent = calculatePercent(count);
              return (
                <div key={etat} className="breakdown-item">
                  <div className="breakdown-header">
                    <span className="etat-name">{etat}</span>
                    <span className="etat-count">{count} ({percent}%)</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className={`progress-bar-fill fill-${etat.toLowerCase()}`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperviseurStats;