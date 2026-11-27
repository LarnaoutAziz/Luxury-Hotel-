import { useEffect, useState } from "react";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [services, setServices] = useState([]);
  const [filterType, setFilterType] = useState("Tous");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showWaitingModal, setShowWaitingModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [reservationId, setReservationId] = useState(null);
  const [montantChambre, setMontantChambre] = useState(0);
  const [methodePaiement, setMethodePaiement] = useState("carte");
  const [selectedServices, setSelectedServices] = useState([]);
  const [savedServices, setSavedServices] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/rooms")
      .then(res => res.json())
      .then(data => {
        setAllRooms(data);
        setRooms(data);
      });
    
    fetch("http://localhost:5000/api/services")
      .then(res => res.json())
      .then(data => {
        console.log("Services récupérés:", data);
        setServices(data);
      })
      .catch(err => console.error("Erreur récupération services:", err));
  }, []);

  const applyFilters = (type = filterType, minP = minPrice, maxP = maxPrice) => {
    let filtered = allRooms;

    if (type !== "Tous") {
      filtered = filtered.filter(room => room.type === type);
    }

    filtered = filtered.filter(room => room.prix >= minP && room.prix <= maxP);

    setRooms(filtered);
  };

  const handleTypeFilter = (type) => {
    setFilterType(type);
    applyFilters(type, minPrice, maxPrice);
  };

  const handlePriceChange = () => {
    applyFilters(filterType, minPrice, maxPrice);
  };

  const uniqueTypes = ["Tous", ...new Set(allRooms.map(room => room.type))];

  const handleReserveClick = (room) => {
    setSelectedRoom(room);
    setShowReservationModal(true);
  };

  const handleServiceToggle = (serviceId) => {
    setSelectedServices(prev => {
      const updated = prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId];
      console.log("Service toggled. Services maintenant:", updated);
      // Sauvegarder immédiatement
      setSavedServices(updated);
      return updated;
    });
  };

  const calculateTotalWithServices = () => {
    const serviceCost = selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service ? parseFloat(service.prix) || 0 : 0);
    }, 0);
    return (parseFloat(montantChambre) + serviceCost).toFixed(2);
  };

  const handleSubmitReservation = async () => {
    if (!dateDebut || !dateFin) {
      alert("Veuillez sélectionner les dates de début et fin");
      return;
    }

    if (new Date(dateDebut) >= new Date(dateFin)) {
      alert("La date de fin doit être après la date de début");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("Veuillez d'abord vous connecter");
      window.location.href = "/login";
      return;
    }

    try {
      console.log("Envoi réservation avec services:", selectedServices);
      // Sauvegarder les services avant l'envoi
      const servicesToSend = [...selectedServices];
      setSavedServices(servicesToSend);
      console.log("Services sauvegardés:", servicesToSend);
      
      const response = await fetch("http://localhost:5000/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.id,
          room_id: selectedRoom.id,
          date_debut: dateDebut,
          date_fin: dateFin,
          services: servicesToSend
        })
      });

      const data = await response.json();
      if (response.ok) {
        // Calculer le nombre de nuits
        const start = new Date(dateDebut);
        const end = new Date(dateFin);
        const nuits = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        const total = selectedRoom.prix * nuits;
        
        // Récupérer l'ID de la réservation
        setReservationId(data.id);
        setMontantChambre(total);
        setShowReservationModal(false);
        setShowPaymentModal(true);
      } else {
        alert("Erreur: " + data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la réservation");
    }
  };

  const handleSubmitPayment = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    
    try {
      const totalAmount = calculateTotalWithServices();
      console.log("Paiement avec services:", savedServices);
      
      const response = await fetch("http://localhost:5000/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          reservation_id: reservationId,
          montant: totalAmount,
          methode: methodePaiement,
          services: savedServices
        })
      });

      const data = await response.json();
      if (response.ok) {
        // Afficher le modal d'attente de confirmation
        setShowPaymentModal(false);
        setShowWaitingModal(true);
      } else {
        alert("Erreur: " + data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors du paiement");
    }
  };

  return (
    <div style={{ background: "#F5F5F5", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
        color: "#CBA135",
        padding: "40px 20px",
        textAlign: "center",
        borderBottom: "3px solid #CBA135",
        marginBottom: "40px"
      }}>
        <h1 style={{ fontSize: "2.5rem", margin: "0 0 10px 0", color: "#CBA135" }}>Nos Chambres de Luxe</h1>
        <p style={{ margin: "10px 0", color: "#F5F5F5", fontSize: "1.1rem" }}>Découvrez notre collection exclusive</p>
      </div>

      <div className="container py-4">
        {/* Filtres */}
        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "40px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          borderTop: "4px solid #CBA135"
        }}>
          <h5 style={{ color: "#1A1A2E", marginBottom: "20px", fontSize: "1.2rem" }}>Filtrer les chambres</h5>
          
          {/* Filtres par type */}
          <div style={{ marginBottom: "20px" }}>
            <p style={{ color: "#2E2E2E", fontWeight: "bold", marginBottom: "10px" }}>Type de chambre :</p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {uniqueTypes.map(type => (
                <button
                  key={type}
                  onClick={() => handleTypeFilter(type)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "20px",
                    border: "2px solid #CBA135",
                    background: filterType === type ? "#CBA135" : "transparent",
                    color: filterType === type ? "#1A1A2E" : "#CBA135",
                    fontWeight: "bold",
                    cursor: "pointer",
                    transition: "all 0.3s"
                  }}
                  onMouseOver={(e) => {
                    if (filterType !== type) {
                      e.target.style.background = "#E0E0E0";
                    }
                  }}
                  onMouseOut={(e) => {
                    if (filterType !== type) {
                      e.target.style.background = "transparent";
                    }
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Filtres par prix */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "20px",
            alignItems: "flex-end"
          }}>
            <div>
              <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                Prix minimum: <span style={{ color: "#CBA135", fontSize: "1.1rem" }}>{minPrice} TND</span>
              </label>
              <input
                type="range"
                min="0"
                max="10000"
                step="100"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(Number(e.target.value));
                  handlePriceChange();
                }}
                style={{
                  width: "100%",
                  height: "6px",
                  borderRadius: "3px",
                  background: "#E0E0E0",
                  outline: "none",
                  accentColor: "#CBA135"
                }}
              />
            </div>
            <div>
              <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                Prix maximum: <span style={{ color: "#CBA135", fontSize: "1.1rem" }}>{maxPrice} TND</span>
              </label>
              <input
                type="range"
                min="0"
                max="10000"
                step="100"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  handlePriceChange();
                }}
                style={{
                  width: "100%",
                  height: "6px",
                  borderRadius: "3px",
                  background: "#E0E0E0",
                  outline: "none",
                  accentColor: "#CBA135"
                }}
              />
            </div>
            <div>
              <p style={{ color: "#2E2E2E", fontSize: "0.9rem" }}>
                <b>{rooms.length}</b> chambre(s) trouvée(s)
              </p>
            </div>
          </div>
        </div>

        <div className="row">
          {rooms.map(room => (
            <div className="col-md-4" key={room.id}>
              <div className="card mb-4 shadow-lg" style={{ 
                background: "white", 
                color: "#2E2E2E",
                border: "none",
                borderRadius: "12px",
                overflow: "hidden",
                transition: "transform 0.3s, box-shadow 0.3s",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-10px)";
                e.currentTarget.style.boxShadow = "0 10px 30px rgba(203, 161, 53, 0.3)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.1)";
              }}>
                <div style={{ position: "relative", overflow: "hidden", height: "250px" }}>
                  <img
                    src={room.image || "https://via.placeholder.com/300x250"}
                    className="card-img-top"
                    alt="chambre"
                    style={{ height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                  />
                  <div style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    background: "#CBA135",
                    color: "#1A1A2E",
                    padding: "8px 15px",
                    borderRadius: "20px",
                    fontWeight: "bold",
                    fontSize: "0.9rem"
                  }}>
                    {room.type}
                  </div>
                </div>
                <div className="card-body">
                  <h5 style={{ color: "#1A1A2E", fontSize: "1.3rem", marginBottom: "10px" }}>
                    Chambre {room.numero}
                  </h5>
                  <p style={{ color: "#2E2E2E", minHeight: "50px" }}>{room.description}</p>
                  
                  <div style={{ marginBottom: "15px" }}>
                    <p style={{ marginBottom: "8px", color: "#2E2E2E" }}>
                      <b>Type:</b> <span style={{ color: "#CBA135" }}>{room.type}</span>
                    </p>
                    <p style={{ marginBottom: "0", color: "#2E2E2E" }}>
                      <b>Prix:</b> <span style={{ color: "#CBA135", fontSize: "1.2rem", fontWeight: "bold" }}>{room.prix} TND</span> / nuit
                    </p>
                  </div>
                  
                  <button className="btn w-100" style={{
                    background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
                    color: "#1A1A2E",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    padding: "12px",
                    transition: "transform 0.2s",
                    fontSize: "1rem"
                  }}
                  onClick={() => handleReserveClick(room)}
                  onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
                  onMouseOut={(e) => e.target.style.transform = "scale(1)"}
                  >
                    Réserver maintenant
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal de réservation */}
        {showReservationModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000
          }}>
            <div style={{
              background: "white",
              padding: "40px",
              borderRadius: "15px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 10px 40px rgba(0,0,0,0.3)"
            }}>
              <h3 style={{ color: "#1A1A2E", marginBottom: "20px", textAlign: "center" }}>
                Réserver: Chambre {selectedRoom?.numero}
              </h3>
              
              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Date de début:
                </label>
                <input
                  type="date"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "2px solid #CBA135",
                    fontSize: "1rem"
                  }}
                />
              </div>

              <div style={{ marginBottom: "30px" }}>
                <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Date de fin:
                </label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "2px solid #CBA135",
                    fontSize: "1rem"
                  }}
                />
              </div>

              <p style={{ color: "#2E2E2E", marginBottom: "20px", textAlign: "center" }}>
                <b>Prix:</b> {selectedRoom?.prix} TND / nuit
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={handleSubmitReservation}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
                    color: "#1A1A2E",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "1rem"
                  }}
                >
                  Confirmer la réservation
                </button>
                <button
                  onClick={() => {
                    setShowReservationModal(false);
                    setDateDebut("");
                    setDateFin("");
                    setSelectedRoom(null);
                  }}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "#E0E0E0",
                    color: "#2E2E2E",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "1rem"
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de paiement */}
        {showPaymentModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000
          }}>
            <div style={{
              background: "white",
              padding: "40px",
              borderRadius: "15px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 10px 40px rgba(0,0,0,0.3)"
            }}>
              <h3 style={{ color: "#1A1A2E", marginBottom: "10px", textAlign: "center" }}>
                Effectuer le Paiement
              </h3>
              <p style={{ color: "#2E2E2E", textAlign: "center", marginBottom: "30px", fontSize: "0.9rem" }}>
                Chambre {selectedRoom?.numero}
              </p>
              
              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Montant à payer:
                </label>
                <input
                  type="number"
                  value={calculateTotalWithServices()}
                  disabled
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "2px solid #CBA135",
                    fontSize: "1.1rem",
                    fontWeight: "bold",
                    color: "#CBA135",
                    backgroundColor: "#F5F5F5"
                  }}
                />
              </div>

              {/* Services */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Services additionnels:
                </label>
                {services.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "250px", overflowY: "auto" }}>
                    {services.map(service => (
                      <label key={service.id} style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", padding: "10px", borderRadius: "8px", background: "#F5F5F5", border: "1px solid #E0E0E0" }}>
                        <input
                          type="checkbox"
                          checked={selectedServices.includes(service.id)}
                          onChange={() => handleServiceToggle(service.id)}
                          style={{ cursor: "pointer", width: "18px", height: "18px" }}
                        />
                        <span style={{ flex: 1, color: "#2E2E2E" }}>
                          <b>{service.nom}</b> - {service.prix} TND
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#999", fontStyle: "italic", padding: "10px", background: "#F5F5F5", borderRadius: "8px" }}>
                    Aucun service disponible
                  </p>
                )}
              </div>

              <div style={{ marginBottom: "20px", padding: "12px", borderRadius: "8px", background: "#E8F5E9", borderLeft: "4px solid #CBA135" }}>
                <p style={{ margin: "0 0 5px 0", color: "#2E2E2E", fontSize: "0.9rem" }}>
                  Chambre: <span style={{ fontWeight: "bold", color: "#CBA135" }}>{montantChambre} TND</span>
                </p>
                {selectedServices.length > 0 && (
                  <p style={{ margin: "0 0 5px 0", color: "#2E2E2E", fontSize: "0.9rem" }}>
                    Services: <span style={{ fontWeight: "bold", color: "#CBA135" }}>
                      {selectedServices.reduce((total, serviceId) => {
                        const service = services.find(s => s.id === serviceId);
                        return total + (service ? parseFloat(service.prix) || 0 : 0);
                      }, 0).toFixed(2)} TND
                    </span>
                  </p>
                )}
                <p style={{ margin: "0", color: "#1A1A2E", fontSize: "1.1rem" }}>
                  <b>Total: <span style={{ color: "#CBA135" }}>{calculateTotalWithServices()} TND</span></b>
                </p>
              </div>

              <div style={{ marginBottom: "30px" }}>
                <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                  Méthode de paiement:
                </label>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {["carte", "virement", "espèces"].map(methode => (
                    <button
                      key={methode}
                      onClick={() => setMethodePaiement(methode)}
                      style={{
                        flex: 1,
                        minWidth: "100px",
                        padding: "10px",
                        borderRadius: "8px",
                        border: methodePaiement === methode ? "3px solid #CBA135" : "2px solid #E0E0E0",
                        background: methodePaiement === methode ? "#CBA135" : "white",
                        color: methodePaiement === methode ? "#1A1A2E" : "#2E2E2E",
                        fontWeight: "bold",
                        cursor: "pointer",
                        transition: "all 0.3s"
                      }}
                    >
                      {methode === "carte" && "Carte"}
                      {methode === "virement" && "Virement"}
                      {methode === "espèces" && "Espèces"}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={handleSubmitPayment}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
                    color: "#1A1A2E",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "1rem"
                  }}
                >
                  Confirmer le paiement
                </button>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setReservationId(null);
                    setMontantChambre(0);
                    setMethodePaiement("carte");
                  }}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "#E0E0E0",
                    color: "#2E2E2E",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "1rem"
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="text-center mt-5 mb-4">
          <button
            className="btn btn-lg"
            style={{
              background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
              color: "#CBA135",
              border: "2px solid #CBA135",
              borderRadius: "8px",
              fontWeight: "bold",
              padding: "12px 30px",
              transition: "all 0.3s"
            }}
            onClick={() => {
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
            onMouseOver={(e) => {
              e.target.style.background = "#CBA135";
              e.target.style.color = "#1A1A2E";
            }}
            onMouseOut={(e) => {
              e.target.style.background = "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)";
              e.target.style.color = "#CBA135";
            }}
          >
            Déconnexion
          </button>
        </div>

        {/* Modal d'attente de confirmation du paiement */}
        {showWaitingModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000
          }}>
            <div style={{
              background: "white",
              padding: "40px",
              borderRadius: "15px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
              textAlign: "center"
            }}>
              <div style={{ fontSize: "3rem", marginBottom: "20px" }}></div>
              <h3 style={{ color: "#1A1A2E", marginBottom: "15px" }}>
                En attente de confirmation
              </h3>
              <p style={{ color: "#2E2E2E", marginBottom: "15px", fontSize: "1rem", lineHeight: "1.6" }}>
                Votre paiement a été reçu avec succès! 
              </p>
              <p style={{ color: "#CBA135", marginBottom: "20px", fontSize: "0.95rem", fontStyle: "italic" }}>
                L'administrateur doit maintenant confirmer votre paiement pour finaliser la réservation.
              </p>
              <div style={{
                background: "#E8F5E9",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "20px",
                borderLeft: "4px solid #CBA135"
              }}>
                <p style={{ color: "#2E2E2E", margin: "0", fontSize: "0.9rem" }}>
                  Montant: <span style={{ fontWeight: "bold", color: "#CBA135" }}>{calculateTotalWithServices()} TND</span>
                </p>
                <p style={{ color: "#2E2E2E", margin: "5px 0 0 0", fontSize: "0.9rem" }}>
                  Réservation #{reservationId}
                </p>
              </div>
              <p style={{ color: "#666", fontSize: "0.85rem", marginBottom: "20px" }}>
                Vous recevrez une confirmation par email une fois validée.
              </p>
              <button
                onClick={() => {
                  setShowWaitingModal(false);
                  setDateDebut("");
                  setDateFin("");
                  setSelectedRoom(null);
                  setReservationId(null);
                  setMontantChambre(0);
                  setMethodePaiement("carte");
                  setSelectedServices([]);
                }}
                style={{
                  padding: "12px 30px",
                  background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
                  color: "#1A1A2E",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "1rem"
                }}
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Rooms;
