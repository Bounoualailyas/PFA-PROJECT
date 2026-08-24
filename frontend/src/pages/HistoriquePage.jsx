import React, { useState, useEffect } from 'react';

import { demandeService } from '../services/demandeService';

import {
  Clock,
  Search,
  RefreshCw,
  FileText,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  XCircle,
  Eye,
  User
} from 'lucide-react';

const HistoriquePage = ({ onBack }) => {

  // ============================================================
  // STATES
  // ============================================================

  const [demandes, setDemandes] = useState([]);

  const [selectedDemande, setSelectedDemande] =
    useState(null);

  const [historique, setHistorique] =
    useState([]);

  const [search, setSearch] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [loadingHistorique, setLoadingHistorique] =
    useState(false);

  const [error, setError] =
    useState('');


  // ============================================================
  // CHARGEMENT INITIAL
  // ============================================================

  useEffect(() => {

    const token =
      sessionStorage.getItem('accessToken');

    if (!token) {
      window.location.replace('/login');
      return;
    }

    chargerDemandes();

  }, []);


  // ============================================================
  // CHARGER LES DEMANDES
  // ============================================================

  const chargerDemandes = async () => {

    try {

      setLoading(true);
      setError('');

      const response =
        await demandeService.getMesDemandes();

      const data =
        Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.content)
            ? response.data.content
            : [];

      setDemandes(data);

    } catch (err) {

      console.error(
        'Erreur récupération demandes :',
        err
      );

      setError(
        err.response?.data?.message ||
        'Impossible de récupérer les demandes.'
      );

    } finally {

      setLoading(false);

    }

  };


  // ============================================================
  // NORMALISER UNE VALEUR
  // ============================================================

  const normaliser = (value) => {

    if (
      value === null ||
      value === undefined
    ) {
      return '';
    }

    return String(value)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');

  };


  // ============================================================
  // NORMALISER UNE DATE
  // ============================================================

  const normaliserDate = (value) => {

    if (!value) {
      return '';
    }

    try {

      const date =
        new Date(value);

      if (
        Number.isNaN(
          date.getTime()
        )
      ) {
        return normaliser(value);
      }

      /*
       * Exemple :
       *
       * 2026-08-23T18:41:00
       * 2026-08-23T18:41:00.000
       *
       * deviennent la même valeur.
       */

      return date
        .toISOString()
        .substring(0, 19);

    } catch {

      return normaliser(value);

    }

  };


  // ============================================================
  // OBTENIR L'ETAT HISTORIQUE
  // ============================================================

  const getHistoriqueEtat = (item) => {

    return (
      item?.etatAtteint ||
      item?.etat ||
      ''
    );

  };


  // ============================================================
  // OBTENIR L'ACTION AFFICHÉE
  // ============================================================

  const getHistoriqueAction = (item) => {

    const etat =
      normaliser(
        getHistoriqueEtat(item)
      );

    const action =
      normaliser(
        item?.action ||
        item?.libelle ||
        ''
      );


    // ==========================================================
    // SOUMISSION AU MCE
    // ==========================================================

    if (
      etat === 'soumise_mce' ||
      etat === 'soumise'
    ) {

      return 'Soumission de la demande au MCE';

    }


    // ==========================================================
    // REJET
    // ==========================================================

    if (
      etat === 'rejetee' ||
      etat === 'refusee'
    ) {

      return 'Rejet de la demande';

    }


    // ==========================================================
    // NOUVEAU
    // ==========================================================

    if (
      etat === 'nouveau'
    ) {

      return 'Création de la demande';

    }


    // ==========================================================
    // AFFECTATION
    // ==========================================================

    if (
      etat === 'affectee_agent'
    ) {

      return 'Affectation de la demande à un agent';

    }


    // ==========================================================
    // EN COURS
    // ==========================================================

    if (
      etat === 'en_cours'
    ) {

      return 'Traitement de la demande';

    }


    // ==========================================================
    // COMPLEMENT
    // ==========================================================

    if (
      etat === 'complement_demande'
    ) {

      return 'Demande de complément';

    }


    // ==========================================================
    // VALIDATION
    // ==========================================================

    if (
      etat === 'validee' ||
      etat === 'valide'
    ) {

      return 'Validation de la demande';

    }


    // ==========================================================
    // APPROBATION
    // ==========================================================

    if (
      etat === 'approuvee'
    ) {

      return 'Approbation de la demande';

    }


    // ==========================================================
    // ACTION FOURNIE PAR LE BACKEND
    // ==========================================================

    if (
      item?.action ||
      item?.libelle
    ) {

      return (
        item.action ||
        item.libelle
      );

    }


    return 'Observation / Action';

  };


  // ============================================================
  // OBTENIR L'OBSERVATION
  // ============================================================

  const getHistoriqueObservation = (item) => {

    const observation =
      item?.observation ||
      item?.description ||
      '';

    const action =
      getHistoriqueAction(item);


    const observationNormalisee =
      normaliser(observation);

    const actionNormalisee =
      normaliser(action);


    // ==========================================================
    // CORRECTION DU DOUBLE TEXTE
    // ==========================================================
    //
    // Exemple venant du backend :
    //
    // action      = "Soumission de la demande au MCE"
    // observation = "Soumission de la demande au MCE"
    //
    // On n'affiche qu'une seule fois le texte.
    //
    // ==========================================================

    if (
      observationNormalisee &&
      actionNormalisee &&
      observationNormalisee === actionNormalisee
    ) {

      return '';

    }


    // ==========================================================
    // SOUMISSION MCE SANS OBSERVATION
    // ==========================================================

    const etat =
      normaliser(
        getHistoriqueEtat(item)
      );


    if (
      (
        etat === 'soumise_mce' ||
        etat === 'soumise'
      ) &&
      !observationNormalisee
    ) {

      return '';

    }


    // ==========================================================
    // OBSERVATION NORMALE
    // ==========================================================

    if (
      observationNormalisee
    ) {

      return observation;

    }


    return '';

  };


  // ============================================================
  // CREER UNE CLE UNIQUE POUR L'HISTORIQUE
  // ============================================================

  const getHistoriqueKey = (item) => {

    const date =
      normaliserDate(
        item?.dateAction ||
        item?.date ||
        item?.createdAt
      );

    const etat =
      normaliser(
        getHistoriqueEtat(item)
      );

    const action =
      normaliser(
        getHistoriqueAction(item)
      );

    const observation =
      normaliser(
        getHistoriqueObservation(item)
      );

    const utilisateur =
      normaliser(
        item?.utilisateur ||
        item?.auteur ||
        item?.utilisateurEmail ||
        ''
      );


    /*
     * IMPORTANT :
     *
     * L'id de la ligne historique n'est volontairement
     * PAS utilisé.
     *
     * Exemple :
     *
     * id 10 → SOUMISE_MCE
     * id 15 → SOUMISE_MCE
     *
     * Si le reste des informations est identique,
     * une seule ligne sera affichée.
     */

    return [
      date,
      etat,
      action,
      observation,
      utilisateur
    ].join('|');

  };


  // ============================================================
  // SUPPRIMER LES DOUBLONS HISTORIQUE
  // ============================================================

  const supprimerDoublonsHistorique = (
    historiques
  ) => {

    if (!Array.isArray(historiques)) {
      return [];
    }


    const dejaVus =
      new Set();

    const resultat =
      [];


    historiques.forEach((item) => {

      if (!item) {
        return;
      }


      const key =
        getHistoriqueKey(item);


      if (
        dejaVus.has(key)
      ) {

        return;

      }


      dejaVus.add(key);

      resultat.push(item);

    });


    return resultat;

  };


  // ============================================================
  // CHARGER L'HISTORIQUE
  // ============================================================

  const afficherHistorique = async (demande) => {

    try {

      setLoadingHistorique(true);

      setError('');

      /*
       * Sélection immédiate du dossier.
       */
      setSelectedDemande(demande);

      /*
       * On vide l'ancien historique pendant
       * le chargement.
       */
      setHistorique([]);


      // ========================================================
      // RECUPERATION DU DETAIL
      // ========================================================

      const response =
        await demandeService.getDemandeDetail(
          demande.numeroDfd
        );

      const detail =
        response.data;


      console.log(
        'Détail du dossier :',
        detail
      );


      setSelectedDemande(detail);


      // ========================================================
      // RECUPERATION HISTORIQUE
      // ========================================================

      const historiques =
        Array.isArray(detail?.historiques)
          ? detail.historiques
          : Array.isArray(detail?.historique)
            ? detail.historique
            : [];


      console.log(
        'Historique brut récupéré :',
        historiques
      );


      // ========================================================
      // SUPPRESSION DES DOUBLONS
      // ========================================================

      const historiquesUniques =
        supprimerDoublonsHistorique(
          historiques
        );


      console.log(
        'Historique après suppression des doublons :',
        historiquesUniques
      );


      // ========================================================
      // TRI DU PLUS RECENT AU PLUS ANCIEN
      // ========================================================

      const historiquesTries =
        historiquesUniques
          .slice()
          .sort((a, b) => {

            const dateA =
              new Date(
                a?.dateAction ||
                a?.date ||
                a?.createdAt ||
                0
              ).getTime();


            const dateB =
              new Date(
                b?.dateAction ||
                b?.date ||
                b?.createdAt ||
                0
              ).getTime();


            return dateB - dateA;

          });


      setHistorique(
        historiquesTries
      );

    } catch (err) {

      console.error(
        'Erreur récupération historique :',
        err
      );

      setHistorique([]);

      setError(
        err.response?.data?.message ||
        "Impossible de récupérer l'historique du dossier."
      );

    } finally {

      setLoadingHistorique(false);

    }

  };


  // ============================================================
  // RECHERCHE DES DEMANDES
  // ============================================================

  const demandesFiltrees =
    demandes.filter((demande) => {

      const recherche =
        search
          .toLowerCase()
          .trim();


      if (!recherche) {
        return true;
      }


      return (

        demande.numeroDfd
          ?.toLowerCase()
          .includes(recherche)

        ||

        demande.etat
          ?.toString()
          .toLowerCase()
          .includes(recherche)

        ||

        demande.categorie
          ?.toLowerCase()
          .includes(recherche)

        ||

        demande.bureauDouanier
          ?.toLowerCase()
          .includes(recherche)

      );

    });


  // ============================================================
  // FORMAT DATE
  // ============================================================

  const formatDate = (date) => {

    if (!date) {
      return '-';
    }


    try {

      const parsedDate =
        new Date(date);


      if (
        Number.isNaN(
          parsedDate.getTime()
        )
      ) {

        return date;

      }


      return parsedDate.toLocaleString(
        'fr-FR',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }
      );

    } catch {

      return date;

    }

  };


  // ============================================================
  // STYLE ETAT
  // ============================================================

  const getEtatStyle = (etat) => {

    const etatNormalise =
      normaliser(etat)
        .toUpperCase();


    switch (etatNormalise) {

      case 'NOUVEAU':

        return {
          background: '#eff6ff',
          color: '#1d4ed8'
        };


      case 'SOUMISE':

      case 'SOUMISE_MCE':

        return {
          background: '#fff7ed',
          color: '#c2410c'
        };


      case 'AFFECTEE_AGENT':

        return {
          background: '#eef2ff',
          color: '#4338ca'
        };


      case 'EN_COURS':

        return {
          background: '#fffbeb',
          color: '#b45309'
        };


      case 'APPROUVEE':

      case 'VALIDEE':

      case 'VALIDE':

        return {
          background: '#ecfdf5',
          color: '#047857'
        };


      case 'REJETEE':

      case 'REFUSEE':

        return {
          background: '#fef2f2',
          color: '#dc2626'
        };


      case 'COMPLEMENT_DEMANDE':

        return {
          background: '#fff7ed',
          color: '#ea580c'
        };


      default:

        return {
          background: '#f1f5f9',
          color: '#475569'
        };

    }

  };


  // ============================================================
  // ICONE ETAT
  // ============================================================

  const getEtatIcon = (etat) => {

    const etatNormalise =
      normaliser(etat)
        .toUpperCase();


    if (
      etatNormalise === 'VALIDEE' ||
      etatNormalise === 'VALIDE' ||
      etatNormalise === 'APPROUVEE'
    ) {

      return (
        <CheckCircle size={15} />
      );

    }


    if (
      etatNormalise === 'REFUSEE' ||
      etatNormalise === 'REJETEE'
    ) {

      return (
        <XCircle size={15} />
      );

    }


    if (
      etatNormalise === 'SOUMISE' ||
      etatNormalise === 'SOUMISE_MCE'
    ) {

      return (
        <CheckCircle size={15} />
      );

    }


    return (
      <AlertCircle size={15} />
    );

  };


  // ============================================================
  // RENDER
  // ============================================================

  return (

    <div style={styles.container}>


      {/* ======================================================
          HEADER
      ====================================================== */}

      <div style={styles.header}>

        <div style={styles.headerLeft}>

          {onBack && (

            <button
              type="button"
              style={styles.btnBack}
              onClick={onBack}
              title="Retour"
            >

              <ArrowLeft size={17} />

              <span>
                Retour
              </span>

            </button>

          )}


          <div>

            <div style={styles.titleRow}>

              <Clock
                size={28}
                color="#00438b"
              />

              <h1 style={styles.title}>
                Historique des Dossiers
              </h1>

            </div>


            <p style={styles.subtitle}>
              Consultez la traçabilité des opérations
              et l'historique complet de vos dossiers.
            </p>

          </div>

        </div>


        <button
          type="button"
          onClick={chargerDemandes}
          style={styles.refreshButton}
          disabled={loading}
        >

          <RefreshCw
            size={17}
            style={
              loading
                ? styles.spin
                : undefined
            }
          />

          {loading
            ? 'Actualisation...'
            : 'Actualiser'}

        </button>

      </div>


      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (

        <div style={styles.errorAlert}>

          <AlertCircle size={19} />

          <span>
            {error}
          </span>

        </div>

      )}


      {/* ======================================================
          RECHERCHE
      ====================================================== */}

      <div style={styles.searchBox}>

        <Search
          size={20}
          color="#64748b"
        />


        <input
          type="text"
          placeholder="Rechercher par N° DFD, état, catégorie..."
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
          style={styles.searchInput}
        />


        {search && (

          <button
            type="button"
            style={styles.clearSearch}
            onClick={() =>
              setSearch('')
            }
          >
            ×
          </button>

        )}

      </div>


      {/* ======================================================
          CONTENU
      ====================================================== */}

      <div style={styles.content}>


        {/* ====================================================
            LISTE DES DOSSIERS
        ==================================================== */}

        <div style={styles.leftCard}>

          <div style={styles.cardHeader}>

            <div>

              <h2 style={styles.cardTitle}>
                Dossiers
              </h2>

              <p style={styles.cardSubtitle}>
                Sélectionnez un dossier à inspecter
              </p>

            </div>


            <span style={styles.counter}>
              {demandesFiltrees.length}
            </span>

          </div>


          <div style={styles.demandesList}>

            {loading ? (

              <div style={styles.loading}>

                <RefreshCw
                  size={22}
                  style={
                    styles.loadingIcon
                  }
                />

                <span>
                  Chargement des dossiers...
                </span>

              </div>

            ) : demandesFiltrees.length === 0 ? (

              <div style={styles.empty}>

                <FileText
                  size={40}
                  color="#94a3b8"
                />

                <p>
                  Aucun dossier trouvé.
                </p>

              </div>

            ) : (

              demandesFiltrees.map(
                (demande) => {

                  const selected =
                    selectedDemande?.numeroDfd ===
                    demande.numeroDfd;


                  const etatStyle =
                    getEtatStyle(
                      demande.etat
                    );


                  return (

                    <div
                      key={
                        demande.numeroDfd
                      }
                      onClick={() =>
                        afficherHistorique(
                          demande
                        )
                      }
                      style={{
                        ...styles.demandeItem,

                        ...(selected
                          ? styles.demandeItemSelected
                          : {})
                      }}
                    >


                      <div
                        style={
                          styles.demandeIcon
                        }
                      >

                        <FileText
                          size={20}
                          color="#00438b"
                        />

                      </div>


                      <div
                        style={
                          styles.demandeInfoContainer
                        }
                      >

                        <strong
                          style={
                            styles.numeroDfd
                          }
                        >
                          {demande.numeroDfd}
                        </strong>


                        <div
                          style={
                            styles.demandeDate
                          }
                        >

                          Créée le{' '}

                          {formatDate(
                            demande.dateCreation
                          )}

                        </div>


                        <span
                          style={{
                            ...styles.etatBadge,

                            backgroundColor:
                              etatStyle.background,

                            color:
                              etatStyle.color
                          }}
                        >

                          {getEtatIcon(
                            demande.etat
                          )}

                          {demande.etat ||
                            'INCONNU'}

                        </span>

                      </div>


                      <Eye
                        size={18}
                        color={
                          selected
                            ? '#00438b'
                            : '#94a3b8'
                        }
                      />

                    </div>

                  );

                }
              )

            )}

          </div>

        </div>


        {/* ====================================================
            HISTORIQUE
        ==================================================== */}

        <div style={styles.rightCard}>

          <div style={styles.cardHeader}>

            <div>

              <h2 style={styles.cardTitle}>
                Historique du dossier
              </h2>


              {selectedDemande && (

                <p
                  style={
                    styles.cardSubtitle
                  }
                >

                  Dossier :

                  <strong
                    style={{
                      color: '#00438b',
                      marginLeft: '5px'
                    }}
                  >
                    {selectedDemande.numeroDfd}
                  </strong>

                </p>

              )}

            </div>

          </div>


          {/* ==================================================
              AUCUN DOSSIER
          ================================================== */}

          {!selectedDemande ? (

            <div
              style={
                styles.emptyHistorique
              }
            >

              <Clock
                size={55}
                color="#cbd5e1"
              />


              <h3
                style={
                  styles.emptyHistoriqueTitle
                }
              >
                Aucun dossier sélectionné
              </h3>


              <p
                style={
                  styles.emptyHistoriqueText
                }
              >
                Sélectionnez un dossier dans la
                liste de gauche pour consulter son
                historique détaillé.
              </p>

            </div>

          ) : loadingHistorique ? (

            <div
              style={
                styles.emptyHistorique
              }
            >

              <RefreshCw
                size={45}
                color="#00438b"
                style={
                  styles.loadingIcon
                }
              />


              <h3
                style={
                  styles.emptyHistoriqueTitle
                }
              >
                Chargement de l'historique...
              </h3>


              <p
                style={
                  styles.emptyHistoriqueText
                }
              >
                Récupération des opérations
                enregistrées pour ce dossier.
              </p>

            </div>

          ) : historique.length === 0 ? (

            <div
              style={
                styles.emptyHistorique
              }
            >

              <Clock
                size={50}
                color="#cbd5e1"
              />


              <h3
                style={
                  styles.emptyHistoriqueTitle
                }
              >
                Aucun historique
              </h3>


              <p
                style={
                  styles.emptyHistoriqueText
                }
              >
                Aucune action n'a encore été
                enregistrée pour ce dossier.
              </p>

            </div>

          ) : (

            /* ==================================================
               TIMELINE
            ================================================== */

            <div style={styles.timeline}>

              {historique.map(
                (item, index) => {

                  const etat =
                    getHistoriqueEtat(
                      item
                    );


                  const etatStyle =
                    getEtatStyle(
                      etat
                    );


                  const action =
                    getHistoriqueAction(
                      item
                    );


                  const observation =
                    getHistoriqueObservation(
                      item
                    );


                  return (

                    <div
                      key={
                        getHistoriqueKey(
                          item
                        )
                      }
                      style={
                        styles.timelineItem
                      }
                    >


                      {/* =================================================
                          LIGNE TIMELINE
                      ================================================= */}

                      {index <
                        historique.length - 1 && (

                        <div
                          style={
                            styles.timelineLine
                          }
                        />

                      )}


                      {/* =================================================
                          POINT
                      ================================================= */}

                      <div
                        style={{
                          ...styles.timelineDot,

                          backgroundColor:
                            etatStyle.color
                        }}
                      />


                      {/* =================================================
                          CONTENU
                      ================================================= */}

                      <div
                        style={
                          styles.timelineContent
                        }
                      >


                        {/* =================================================
                            HEADER
                        ================================================= */}

                        <div
                          style={
                            styles.timelineHeader
                          }
                        >

                          <span
                            style={{
                              ...styles.etatBadge,

                              backgroundColor:
                                etatStyle.background,

                              color:
                                etatStyle.color
                            }}
                          >

                            {getEtatIcon(
                              etat
                            )}

                            {etat ||
                              'ACTION'}

                          </span>


                          <span
                            style={
                              styles.date
                            }
                          >

                            {formatDate(
                              item.dateAction ||
                              item.date ||
                              item.createdAt
                            )}

                          </span>

                        </div>


                        {/* =================================================
                            ACTION + OBSERVATION
                        ================================================= */}

                        <div
                          style={
                            styles.observation
                          }
                        >

                          <strong
                            style={
                              styles.observationTitle
                            }
                          >
                            {action}
                          </strong>


                          {observation && (

                            <p
                              style={
                                styles.observationText
                              }
                            >
                              {observation}
                            </p>

                          )}

                        </div>


                        {/* =================================================
                            UTILISATEUR
                        ================================================= */}

                        <div
                          style={
                            styles.userInfo
                          }
                        >

                          <User size={14} />

                          <span>
                            Acteur / Utilisateur :
                          </span>


                          <strong>

                            {item.utilisateur ||
                              item.auteur ||
                              item.utilisateurEmail ||
                              'Opérateur'}

                          </strong>

                        </div>

                      </div>

                    </div>

                  );

                }
              )}

            </div>

          )}

        </div>

      </div>


      {/* ======================================================
          ANIMATION
      ====================================================== */}

      <style>
        {`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }

          @media (max-width: 1000px) {

            .historique-content {
              grid-template-columns: 1fr;
            }

          }
        `}
      </style>

    </div>

  );

};


// ============================================================
// STYLES
// ============================================================

const styles = {

  container: {
    padding: '30px',
    maxWidth: '1450px',
    margin: '0 auto',
    fontFamily:
      '"Inter", "Segoe UI", Roboto, sans-serif',
    color: '#1e293b',
    boxSizing: 'border-box'
  },


  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '25px',
    gap: '20px'
  },


  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },


  btnBack: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    background: '#FFFFFF',
    border: '1px solid #D9DFEA',
    color: '#39445A',
    padding: '10px 14px',
    borderRadius: '9px',
    cursor: 'pointer',
    fontWeight: '650',
    fontSize: '13px',
    flexShrink: 0
  },


  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },


  title: {
    margin: 0,
    fontSize: '26px',
    fontWeight: '700',
    color: '#1e293b'
  },


  subtitle: {
    margin: '6px 0 0 40px',
    color: '#64748b',
    fontSize: '13px'
  },


  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 17px',
    backgroundColor: '#00438b',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },


  spin: {
    animation:
      'spin 1s linear infinite'
  },


  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    padding: '12px 16px',
    marginBottom: '20px',
    backgroundColor: '#fff5f5',
    color: '#c53030',
    border: '1px solid #fed7d7',
    borderRadius: '8px',
    fontSize: '14px'
  },


  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '12px 16px',
    marginBottom: '25px',
    boxShadow:
      '0 1px 3px rgba(15, 23, 42, 0.04)',
    position: 'relative'
  },


  searchInput: {
    width: '100%',
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    color: '#1e293b',
    backgroundColor: 'transparent'
  },


  clearSearch: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    color: '#94a3b8',
    cursor: 'pointer'
  },


  content: {
    display: 'grid',
    gridTemplateColumns:
      'minmax(350px, 0.85fr) minmax(500px, 1.4fr)',
    gap: '25px',
    alignItems: 'start'
  },


  leftCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow:
      '0 2px 6px rgba(15, 23, 42, 0.04)'
  },


  rightCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    minHeight: '560px',
    overflow: 'hidden',
    boxShadow:
      '0 2px 6px rgba(15, 23, 42, 0.04)'
  },


  cardHeader: {
    padding: '18px 20px',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },


  cardTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '700',
    color: '#1e293b'
  },


  cardSubtitle: {
    margin: '5px 0 0',
    color: '#64748b',
    fontSize: '12px'
  },


  counter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '28px',
    height: '28px',
    padding: '0 8px',
    borderRadius: '20px',
    backgroundColor: '#e0edff',
    color: '#00438b',
    fontSize: '13px',
    fontWeight: '700'
  },


  demandesList: {
    maxHeight: '650px',
    overflowY: 'auto'
  },


  demandeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingTop: '16px',
    paddingRight: '18px',
    paddingBottom: '16px',
    paddingLeft: '18px',
    borderBottom: '1px solid #f1f5f9',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },


  demandeItemSelected: {
    backgroundColor: '#eff6ff',
    borderLeft: '4px solid #00438b',
    paddingLeft: '14px'
  },


  demandeIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '9px',
    backgroundColor: '#eff6ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },


  demandeInfoContainer: {
    flex: 1,
    minWidth: 0
  },


  numeroDfd: {
    display: 'block',
    fontSize: '14px',
    color: '#00438b',
    marginBottom: '5px'
  },


  demandeDate: {
    color: '#64748b',
    fontSize: '11px',
    marginBottom: '7px'
  },


  etatBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 8px',
    borderRadius: '20px',
    fontSize: '10px',
    fontWeight: '700'
  },


  loading: {
    minHeight: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: '12px',
    color: '#64748b',
    fontSize: '14px'
  },


  loadingIcon: {
    animation:
      'spin 1s linear infinite'
  },


  empty: {
    minHeight: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: '10px',
    color: '#94a3b8',
    fontSize: '14px'
  },


  emptyHistorique: {
    minHeight: '470px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: '8px',
    color: '#94a3b8',
    textAlign: 'center',
    padding: '30px'
  },


  emptyHistoriqueTitle: {
    margin: '10px 0 0',
    color: '#475569',
    fontSize: '17px'
  },


  emptyHistoriqueText: {
    margin: 0,
    fontSize: '13px',
    maxWidth: '350px'
  },


  timeline: {
    padding: '25px 28px'
  },


  timelineItem: {
    display: 'flex',
    position: 'relative',
    gap: '15px',
    paddingBottom: '25px'
  },


  timelineLine: {
    position: 'absolute',
    left: '6px',
    top: '17px',
    bottom: 0,
    width: '2px',
    backgroundColor: '#e2e8f0'
  },


  timelineDot: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    flexShrink: 0,
    marginTop: '4px',
    border: '3px solid #ffffff',
    boxShadow:
      '0 0 0 2px #e2e8f0',
    zIndex: 2
  },


  timelineContent: {
    flex: 1,
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '15px 17px'
  },


  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '14px'
  },


  date: {
    color: '#64748b',
    fontSize: '11px',
    whiteSpace: 'nowrap'
  },


  observation: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '11px'
  },


  observationTitle: {
    fontSize: '12px',
    color: '#475569',
    display: 'block'
  },


  observationText: {
    margin: '5px 0 0',
    fontSize: '13px',
    lineHeight: '1.5',
    color: '#334155'
  },


  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '12px',
    paddingTop: '10px',
    borderTop: '1px solid #e2e8f0',
    color: '#64748b',
    fontSize: '11px'
  }

};


export default HistoriquePage;