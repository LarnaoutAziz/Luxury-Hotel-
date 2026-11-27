import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

function Admin() {
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [services, setServices] = useState([]);
  const [payments, setPayments] = useState([]);

  const [numero, setNumero] = useState("");
  const [type, setType] = useState("");
  const [prix, setPrix] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editNumero, setEditNumero] = useState("");
  const [editType, setEditType] = useState("");
  const [editPrix, setEditPrix] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("carte");
  const [selectedServices, setSelectedServices] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState("");

  useEffect(() => {
    fetchRooms();
    fetchReservations();
    fetchServices();
  }, []);

  const fetchServices = () => {
    fetch("http://localhost:5000/api/services")
      .then(res => res.json())
      .then(data => {
        console.log("Services récupérés:", data);
        setServices(data);
      })
      .catch(err => console.error("Erreur récupération services:", err));
  };

  const fetchRooms = () => {
    fetch("http://localhost:5000/api/rooms")
      .then(res => res.json())
      .then(data => setRooms(data));
  };

  const fetchReservations = () => {
    fetch("http://localhost:5000/api/reservations")
      .then(res => res.json())
      .then(data => setReservations(data));
  };

  const handlePaymentClick = (reservation) => {
    const room = rooms.find(r => r.id === reservation.room_id);
    const debut = new Date(reservation.date_debut);
    const fin = new Date(reservation.date_fin);
    const nuits = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24));
    const montant = room ? room.prix * nuits : 0;
    
    // Récupérer les services de la réservation
    const reservationServices = reservation.services ? JSON.parse(reservation.services) : [];
    setSelectedServices(reservationServices);
    
    // Récupérer les infos du paiement
    fetch(`http://localhost:5000/api/payments/reservation/${reservation.id}`)
      .then(res => res.json())
      .then(paymentData => {
        setSelectedPayment(paymentData);
        setPaymentStatus(paymentData?.statut || 'en attente');
        console.log("Paiement récupéré:", paymentData);
      })
      .catch(err => console.log("Pas de paiement trouvé", err));
    
    setSelectedReservation(reservation);
    setPaymentAmount(montant);
    
    // Recharger les services avant d'ouvrir le modal
    fetchServices();
    setShowPaymentModal(true);
  };

  const handleServiceToggle = (serviceId) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const calculateTotalWithServices = () => {
    const serviceCost = selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service ? parseFloat(service.prix) || 0 : 0);
    }, 0);
    return (parseFloat(paymentAmount) + serviceCost).toFixed(2);
  };

  const generateInvoicePDF = () => {
    if (!selectedReservation || !selectedPayment) return;

    const room = rooms.find(r => r.id === selectedReservation.room_id);
    const debut = new Date(selectedReservation.date_debut);
    const fin = new Date(selectedReservation.date_fin);
    const nuits = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24));

    const serviceCost = selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service ? parseFloat(service.prix) || 0 : 0);
    }, 0);
    const totalAmount = (parseFloat(paymentAmount) + serviceCost).toFixed(2);

    const doc = new jsPDF();
    
    // Couleurs
    const primaryColor = [203, 161, 53];
    const darkColor = [30, 30, 46];
    const lightColor = [245, 245, 245];

    // En-tête avec logo
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 50, 'F');
    
    // Logo
    try {
      doc.addImage('/luxury.png', 'PNG', 15, 8, 20, 20);
    } catch (e) {
      console.log("Logo not found, continuing without it");
    }

    // Texte de l'en-tête
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("LUXURY HOTEL", 40, 25);
    doc.setFontSize(10);
    doc.text("FACTURE", 40, 32);

    // Numéro de facture
    doc.setTextColor(...darkColor);
    doc.setFontSize(10);
    doc.text(`Facture #${selectedPayment.id}`, 15, 65);
    doc.text(`Date: ${new Date().toLocaleDateString("fr-FR")}`, 15, 73);

    // Informations de réservation
    doc.setFontSize(12);
    doc.setTextColor(...darkColor);
    doc.text("Détails de la Réservation:", 15, 90);
    
    doc.setFontSize(10);
    doc.text(`Numéro de réservation: ${selectedReservation.id}`, 15, 100);
    doc.text(`Chambre: ${selectedReservation.room_numero} (${room?.type || "N/A"})`, 15, 108);
    doc.text(`Check-in: ${debut.toLocaleDateString("fr-FR")}`, 15, 116);
    doc.text(`Check-out: ${fin.toLocaleDateString("fr-FR")}`, 15, 124);
    doc.text(`Nombre de nuits: ${nuits}`, 15, 132);

    // Tableau de détails
    let yPosition = 150;
    
    doc.setFillColor(...lightColor);
    doc.rect(15, yPosition - 8, 180, 10, 'F');
    doc.setTextColor(...darkColor);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text("Description", 20, yPosition);
    doc.text("Quantité", 120, yPosition);
    doc.text("Prix Unitaire", 145, yPosition);
    doc.text("Total", 175, yPosition);

    doc.setFont(undefined, 'normal');
    yPosition += 15;

    // Ligne chambre
    doc.text("Chambre", 20, yPosition);
    doc.text(`${nuits}`, 122, yPosition);
    doc.text(`${room?.prix} TND`, 145, yPosition);
    doc.text(`${paymentAmount} TND`, 175, yPosition);

    // Services
    yPosition += 8;
    let displayServiceCost = 0;
    selectedServices.forEach(serviceId => {
      const service = services.find(s => s.id === serviceId);
      if (service) {
        yPosition += 8;
        const servicePrix = parseFloat(service.prix) || 0;
        displayServiceCost += servicePrix;
        doc.text(service.nom, 20, yPosition);
        doc.text("1", 122, yPosition);
        doc.text(`${servicePrix} TND`, 145, yPosition);
        doc.text(`${servicePrix} TND`, 175, yPosition);
      }
    });

    // Ligne totale
    yPosition += 15;
    const finalTotal = selectedPayment?.montant || (parseFloat(paymentAmount) + displayServiceCost).toFixed(2);
    doc.setFillColor(...primaryColor);
    doc.rect(15, yPosition - 8, 180, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont(undefined, 'bold');
    doc.text("TOTAL", 20, yPosition);
    doc.text(`${finalTotal} TND`, 175, yPosition);

    // Statut de paiement
    yPosition += 25;
    doc.setTextColor(...darkColor);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    doc.text(`Statut du paiement: Payé`, 15, yPosition);

    // Méthode de paiement
    yPosition += 8;
    console.log("selectedPayment methode:", selectedPayment?.methode);
    let methodePaiement = 'Carte Bancaire';
    const methode = selectedPayment?.methode?.toLowerCase().trim();
    if (methode === 'virement') {
      methodePaiement = 'Virement';
    } else if (methode === 'espèces') {
      methodePaiement = 'Espèces';
    }
    doc.text(`Méthode: ${methodePaiement}`, 15, yPosition);

    // Remerciements
    yPosition += 20;
    doc.setTextColor(...primaryColor);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text("Merci de votre réservation!", 15, yPosition);

    doc.setTextColor("#999");
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    yPosition += 10;
    doc.text("Hôtel de luxe - Tous droits réservés © 2026", 15, yPosition);

    // Télécharger le PDF
    doc.save(`Facture_${selectedPayment.id}.pdf`);
  };

  const handleConfirmPayment = async () => {
    if (!selectedReservation || !selectedPayment) return;

    try {
      // Confirmer le paiement via l'API
      const response = await fetch("http://localhost:5000/api/payments/confirm", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          payment_id: selectedPayment.id,
          reservation_id: selectedReservation.id
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert("Paiement confirmé! Réservation confirmée.");
        
        // Générer la facture PDF
        setTimeout(() => {
          generateInvoicePDF();
        }, 500);
        
        setShowPaymentModal(false);
        setSelectedReservation(null);
        setSelectedPayment(null);
        setPaymentAmount(0);
        setPaymentMethod("carte");
        setSelectedServices([]);
        setPaymentStatus("");
        fetchReservations();
      } else {
        alert("Erreur: " + data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la confirmation du paiement");
    }
  };

  const handleCancelReservation = (reservationId) => {
    if (!window.confirm("Êtes-vous sûr d'annuler cette réservation ?")) return;

    fetch("http://localhost:5000/api/reservations/cancel/" + reservationId, {
      method: "PUT"
    })
    .then(res => res.json())
    .then(data => {
      alert("Réservation annulée");
      fetchReservations();
    })
    .catch(err => {
      console.error("Erreur:", err);
      alert("Erreur lors de l'annulation");
    });
  };

  const addRoom = () => {
    const roomData = { numero, type, prix, description, image };
    console.log("Ajout chambre avec données:", roomData);
    console.log("JSON envoyé:", JSON.stringify(roomData));
    
    fetch("http://localhost:5000/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(roomData)
    })
    .then(res => res.json())
    .then(data => {
      console.log("Chambre ajoutée:", data);
      setNumero("");
      setType("");
      setPrix("");
      setDescription("");
      setImage("");
      fetchRooms();
    })
    .catch(err => console.error("Erreur:", err));
  };

  const deleteRoom = (id) => {
    if (!window.confirm("Supprimer cette chambre ?")) return;

    fetch("http://localhost:5000/api/rooms/" + id, {
      method: "DELETE"
    }).then(() => {
      fetchRooms();
    });
  };

  const startEdit = (room) => {
    setEditingId(room.id);
    setEditNumero(room.numero);
    setEditType(room.type);
    setEditPrix(room.prix);
    setEditDescription(room.description);
    setEditImage(room.image || "");
  };

  const updateRoom = (id) => {
    fetch("http://localhost:5000/api/rooms/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        numero: editNumero,
        type: editType,
        prix: editPrix,
        description: editDescription,
        image: editImage
      })
    }).then(() => {
      setEditingId(null);
      fetchRooms();
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditNumero("");
    setEditType("");
    setEditPrix("");
    setEditDescription("");
    setEditImage("");
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      backgroundColor: "#F5F5F5",
      padding: "20px 0"
    }}>
      <div className="container">
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
          color: "#CBA135",
          padding: "30px",
          borderRadius: "10px",
          marginBottom: "30px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
          borderBottom: "3px solid #CBA135"
        }}>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 style={{ margin: 0, fontSize: "2.5rem", color: "#CBA135" }}> Dashboard Admin</h1>
              <p style={{ margin: "5px 0 0 0", opacity: 0.9, color: "#F5F5F5" }}>Gestion complète de l'hôtel</p>
            </div>
            <button
              className="btn btn-light"
              onClick={() => {
                localStorage.removeItem("user");
                window.location.href = "/";
              }}
              style={{ fontSize: "1rem", padding: "10px 20px", background: "#CBA135", color: "#1A1A2E", border: "none", fontWeight: "bold" }}
            >
              Déconnexion
            </button>
          </div>
        </div>

      {/* Ajouter chambre */}
      <div className="card mb-4 shadow-sm" style={{ border: "none", borderTop: "4px solid #CBA135", backgroundColor: "white" }}>
        <div className="card-header bg-light" style={{ borderBottom: "2px solid #E0E0E0", backgroundColor: "#F5F5F5" }}>
          <h4 style={{ margin: 0, color: "#CBA135" }}>Ajouter une nouvelle chambre</h4>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3">
              <label className="form-label fw-bold" style={{ color: "#2E2E2E" }}>Numéro</label>
              <input 
                className="form-control form-control-lg" 
                placeholder="101" 
                value={numero} 
                onChange={e => setNumero(e.target.value)}
                style={{ borderRadius: "8px", borderColor: "#E0E0E0" }}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-bold" style={{ color: "#2E2E2E" }}>Type</label>
              <input 
                className="form-control form-control-lg" 
                placeholder="Déluxe" 
                value={type} 
                onChange={e => setType(e.target.value)}
                style={{ borderRadius: "8px", borderColor: "#E0E0E0" }}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-bold" style={{ color: "#2E2E2E" }}>Prix (TND)</label>
              <input 
                className="form-control form-control-lg" 
                placeholder="500" 
                value={prix} 
                onChange={e => setPrix(e.target.value)}
                style={{ borderRadius: "8px", borderColor: "#E0E0E0" }}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-bold" style={{ color: "#2E2E2E" }}>Image (URL)</label>
              <input 
                className="form-control form-control-lg" 
                placeholder="https://..." 
                value={image} 
                onChange={e => setImage(e.target.value)}
                style={{ borderRadius: "8px", borderColor: "#E0E0E0" }}
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="form-label fw-bold" style={{ color: "#2E2E2E" }}>Description</label>
            <input 
              className="form-control form-control-lg" 
              placeholder="Décrivez la chambre..." 
              value={description} 
              onChange={e => setDescription(e.target.value)}
              style={{ borderRadius: "8px", borderColor: "#E0E0E0" }}
            />
          </div>
          <button 
            className="btn btn-primary btn-lg mt-4 w-100" 
            onClick={addRoom}
            style={{ borderRadius: "8px", background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)", border: "none", color: "#1A1A2E", fontWeight: "bold" }}
          >
            Ajouter la chambre
          </button>
        </div>
      </div>

      {/* Liste chambres */}
      <div className="card mb-4 shadow-sm" style={{ border: "none", borderTop: "4px solid #CBA135", backgroundColor: "white" }}>
        <div className="card-header bg-light" style={{ borderBottom: "2px solid #E0E0E0", backgroundColor: "#F5F5F5" }}>
          <h4 style={{ margin: 0, color: "#CBA135" }}>Liste des chambres</h4>
        </div>
        <div className="card-body p-0">
          <div style={{ overflowX: "auto" }}>
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: "#F5F5F5" }}>
                <tr>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>#</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Numéro</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Type</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Prix</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Description</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Image</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", textAlign: "center", borderColor: "#E0E0E0" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
            {rooms.map(room => (
              <tr key={room.id} style={{ borderBottom: "1px solid #E0E0E0" }}>
                <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}><strong>{room.id}</strong></td>
                {editingId === room.id ? (
                  <>
                    <td><input className="form-control form-control-sm" value={editNumero} onChange={e => setEditNumero(e.target.value)} style={{ borderRadius: "4px" }} /></td>
                    <td><input className="form-control form-control-sm" value={editType} onChange={e => setEditType(e.target.value)} style={{ borderRadius: "4px" }} /></td>
                    <td><input className="form-control form-control-sm" value={editPrix} onChange={e => setEditPrix(e.target.value)} style={{ borderRadius: "4px" }} /></td>
                    <td><input className="form-control form-control-sm" value={editDescription} onChange={e => setEditDescription(e.target.value)} style={{ borderRadius: "4px" }} /></td>
                    <td><input className="form-control form-control-sm" value={editImage} onChange={e => setEditImage(e.target.value)} style={{ borderRadius: "4px" }} /></td>
                    <td style={{ textAlign: "center" }}>
                      <button className="btn btn-sm me-2" onClick={() => updateRoom(room.id)} style={{ background: "#CBA135", color: "#1A1A2E", border: "none", borderRadius: "4px", fontWeight: "bold" }}>
                        Enregistrer
                      </button>
                      <button className="btn btn-sm" onClick={cancelEdit} style={{ backgroundColor: "#E0E0E0", color: "#2E2E2E", border: "none", borderRadius: "4px" }}>
                        Annuler
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}>{room.numero}</td>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}>{room.type}</td>
                    <td style={{ verticalAlign: "middle", color: "#CBA135", fontWeight: "bold" }}>{room.prix} TND</td>
                    <td style={{ verticalAlign: "middle", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", color: "#2E2E2E" }}>{room.description}</td>
                    <td style={{ verticalAlign: "middle" }}>{room.image && <img src={room.image} alt="Chambre" style={{width: 60, height: 60, objectFit: "cover", borderRadius: "6px", border: "2px solid #CBA135" }} />}</td>
                    <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                      <button className="btn btn-sm me-2" onClick={() => startEdit(room)} style={{ background: "#CBA135", color: "#1A1A2E", border: "none", borderRadius: "4px", fontWeight: "bold" }}>
                        Modifier
                      </button>
                      <button className="btn btn-sm" onClick={() => deleteRoom(room.id)} style={{ background: "#f56565", color: "white", border: "none", borderRadius: "4px" }}>
                        Supprimer
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Réservations */}
      <div className="card mb-4 shadow-sm" style={{ border: "none", borderTop: "4px solid #CBA135", backgroundColor: "white" }}>
        <div className="card-header bg-light" style={{ borderBottom: "2px solid #E0E0E0", backgroundColor: "#F5F5F5" }}>
          <h4 style={{ margin: 0, color: "#CBA135" }}>Réservations</h4>
        </div>
        <div className="card-body p-0">
          <div style={{ overflowX: "auto" }}>
            <table className="table table-hover mb-0">
              <thead style={{ backgroundColor: "#F5F5F5" }}>
                <tr>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>#</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Chambre</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Début</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Fin</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0" }}>Statut</th>
                  <th style={{ color: "#2E2E2E", fontWeight: "bold", borderColor: "#E0E0E0", textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(r => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #E0E0E0" }}>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}><strong>{r.id}</strong></td>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}> Chambre {r.room_numero}</td>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}> {new Date(r.date_debut).toLocaleDateString("fr-FR")}</td>
                    <td style={{ verticalAlign: "middle", color: "#2E2E2E" }}> {new Date(r.date_fin).toLocaleDateString("fr-FR")}</td>
                    <td style={{ verticalAlign: "middle" }}>
                      <span className={`badge`} style={{ fontSize: "0.9rem", padding: "8px 12px", borderRadius: "20px", background: r.statut === "confirmée" ? "#CBA135" : "#E0E0E0", color: r.statut === "confirmée" ? "#1A1A2E" : "#2E2E2E" }}>
                        {r.statut === "confirmée" ? "Confirmée" : " " + (r.statut || "En attente")}
                      </span>
                    </td>
                    <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                      {r.statut?.toLowerCase() === "annulée" ? (
                        <span style={{ color: "#f56565", fontWeight: "bold", fontSize: "0.9rem" }}>Annulée</span>
                      ) : r.statut?.toLowerCase() !== "confirmée" ? (
                        <div style={{ display: "flex", gap: "5px", justifyContent: "center" }}>
                          <button
                            className="btn btn-sm"
                            onClick={() => handlePaymentClick(r)}
                            style={{ background: "#CBA135", color: "#1A1A2E", border: "none", borderRadius: "4px", fontWeight: "bold", padding: "6px 10px", fontSize: "0.85rem" }}
                          >
                            Paiement
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => handleCancelReservation(r.id)}
                            style={{ background: "#f56565", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", padding: "6px 10px", fontSize: "0.85rem" }}
                          >
                            Annuler
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: "5px", justifyContent: "center", flexWrap: "wrap" }}>
                          <button
                            className="btn btn-sm"
                            onClick={() => {
                              setSelectedReservation(r);
                              // Récupérer le paiement pour la facture
                              fetch(`http://localhost:5000/api/payments/reservation/${r.id}`)
                                .then(res => res.json())
                                .then(paymentData => {
                                  setSelectedPayment(paymentData);
                                  setTimeout(() => generateInvoicePDF(), 100);
                                })
                                .catch(err => console.log("Paiement non trouvé", err));
                            }}
                            style={{ background: "#b8b50f", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", padding: "6px 10px", fontSize: "0.85rem" }}
                          >
                            Facture
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => handleCancelReservation(r.id)}
                            style={{ background: "#f56565", color: "white", border: "none", borderRadius: "4px", fontWeight: "bold", padding: "6px 10px", fontSize: "0.85rem" }}
                          >
                            Annuler
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de paiement Admin */}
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
              Confirmation de Paiement
            </h3>
            <p style={{ color: "#2E2E2E", textAlign: "center", marginBottom: "20px", fontSize: "0.9rem" }}>
              Réservation #{selectedReservation?.id} - Chambre {selectedReservation?.room_numero}
            </p>

            {/* Afficher le statut du paiement */}
            {paymentStatus && (
              <div style={{
                marginBottom: "20px",
                padding: "12px",
                borderRadius: "8px",
                background: paymentStatus === 'en attente' ? '#FFF3CD' : '#D4EDDA',
                border: `2px solid ${paymentStatus === 'en attente' ? '#FFC107' : '#28A745'}`,
              }}>
                <p style={{ margin: "0", color: "#1A1A2E", fontWeight: "bold", fontSize: "0.95rem" }}>
                  {paymentStatus === 'en attente' ? 'Paiement en attente' : 'Paiement confirmé'}
                </p>
              </div>
            )}
            
            <div style={{ marginBottom: "20px" }}>
              <label style={{ color: "#2E2E2E", fontWeight: "bold", display: "block", marginBottom: "8px" }}>
                Montant chambre:
              </label>
              <input
                type="number"
                value={paymentAmount}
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



            <div style={{ marginBottom: "20px", padding: "12px", borderRadius: "8px", background: "#E8F5E9", borderLeft: "4px solid #CBA135" }}>
              <p style={{ margin: "0 0 5px 0", color: "#2E2E2E", fontSize: "0.9rem" }}>
                Montant: <span style={{ fontWeight: "bold", color: "#CBA135" }}>{paymentAmount} TND</span>
              </p>
              <p style={{ margin: "0", color: "#1A1A2E", fontSize: "1.1rem" }}>
                <b>Montant à confirmer: <span style={{ color: "#CBA135" }}>{selectedPayment?.montant || paymentAmount} TND</span></b>
              </p>
            </div>

            {/* Boutons */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleConfirmPayment}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: paymentStatus === 'en attente' ? "linear-gradient(135deg, #28A745 0%, #20c997 100%)" : "#CCC",
                  color: paymentStatus === 'en attente' ? "white" : "#666",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  cursor: paymentStatus === 'en attente' ? "pointer" : "not-allowed",
                  fontSize: "1rem"
                }}
                disabled={paymentStatus !== 'en attente'}
              >
                Confirmer le paiement
              </button>
              <button
                onClick={() => {
                  setShowPaymentModal(false);
                  setSelectedReservation(null);
                  setSelectedPayment(null);
                  setPaymentAmount(0);
                  setPaymentStatus("");
                }}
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
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default Admin;
