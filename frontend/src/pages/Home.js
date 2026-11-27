import { Link } from "react-router-dom";

function Home() {
  const styles = {
    container: {
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "0 20px"
    },
    goldGradient: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
    darkGradient: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
    buttonStyle: {
      display: "inline-block",
      padding: "15px 45px",
      background: "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
      color: "#1A1A2E",
      textDecoration: "none",
      borderRadius: "50px",
      fontWeight: "bold",
      fontSize: "1rem",
      border: "2px solid #CBA135",
      cursor: "pointer",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 15px rgba(203, 161, 53, 0.3)"
    }
  };

  const handleButtonHover = (e, isHover) => {
    if (isHover) {
      e.target.style.transform = "translateY(-3px)";
      e.target.style.boxShadow = "0 8px 25px rgba(203, 161, 53, 0.5)";
      e.target.style.background = "linear-gradient(135deg, #9d7f2c 0%, #CBA135 100%)";
    } else {
      e.target.style.transform = "translateY(0)";
      e.target.style.boxShadow = "0 4px 15px rgba(203, 161, 53, 0.3)";
      e.target.style.background = "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)";
    }
  };

  return (
    <div style={{ background: "#FAFAFA", minHeight: "100vh", overflow: "hidden" }}>
      {/* Hero Section */}
      <div style={{
        background: "linear-gradient(135deg, rgba(26, 26, 46, 0.85) 0%, rgba(46, 46, 46, 0.85) 100%), url('https://images.unsplash.com/photo-1566073771259-6a8506099945')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        color: "#CBA135",
        padding: "120px 20px",
        textAlign: "center",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative"
      }}>
        {/* Animated background elements */}
        <div style={{
          position: "absolute",
          top: "10%",
          left: "5%",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(203, 161, 53, 0.1) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: "float 6s ease-in-out infinite"
        }}></div>
        <div style={{
          position: "absolute",
          bottom: "10%",
          right: "5%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(203, 161, 53, 0.08) 0%, transparent 70%)",
          borderRadius: "50%",
          animation: "float 8s ease-in-out infinite"
        }}></div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(20px); }
          }
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* Logo */}
        <div style={{
          marginBottom: "40px",
          animation: "slideDown 0.8s ease",
          zIndex: 1
        }}>
          <img 
            src="/luxury.png" 
            alt="Luxury Hotel Logo" 
            style={{ 
              maxWidth: "250px", 
              width: "100%",
              height: "auto",
              filter: "drop-shadow(0 8px 20px rgba(203, 161, 53, 0.5))",
              transition: "transform 0.3s ease"
            }}
            onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
            onMouseOut={(e) => e.target.style.transform = "scale(1)"}
          />
        </div>
        
        <h1 style={{
          fontSize: "3.5rem",
          margin: "0 0 20px 0",
          color: "#F5F5F5",
          fontWeight: "800",
          textShadow: "2px 2px 10px rgba(0,0,0,0.6)",
          letterSpacing: "1px",
          zIndex: 1
        }}>
          L'Excellence en Personne
        </h1>

        <div style={{
          width: "80px",
          height: "3px",
          background: "linear-gradient(90deg, transparent, #CBA135, transparent)",
          margin: "20px auto 30px",
          zIndex: 1
        }}></div>
        
        <p style={{
          fontSize: "1.5rem",
          margin: "0 0 25px 0",
          color: "#E8E8E8",
          fontWeight: "300",
          textShadow: "1px 1px 5px rgba(0,0,0,0.5)",
          maxWidth: "700px",
          lineHeight: "1.6",
          zIndex: 1
        }}>
          Bienvenue dans un monde de luxe, confort et sophistication. Découvrez nos chambres premium et services exceptionnels.
        </p>

        <div style={{ zIndex: 1, marginTop: "40px", display: "flex", gap: "20px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link 
            to="/login" 
            style={styles.buttonStyle}
            onMouseOver={(e) => handleButtonHover(e, true)}
            onMouseOut={(e) => handleButtonHover(e, false)}
          >
            Se Connecter / S'inscrire
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div style={{
        background: "#1A1A2E",
        padding: "60px 20px",
        borderTop: "2px solid #CBA135",
        borderBottom: "2px solid #CBA135"
      }}>
        <div style={styles.container}>
          <div className="row" style={{ display: "flex", justifyContent: "space-around", flexWrap: "wrap" }}>
            {[
              { number: "500+", label: "Chambres Luxueuses" },
              { number: "15+", label: "Années d'Excellence" },
              { number: "10K+", label: "Clients Satisfaits" },
              { number: "24/7", label: "Service Client" }
            ].map((stat, idx) => (
              <div key={idx} style={{ textAlign: "center", flex: "1", minWidth: "200px", padding: "20px" }}>
                <div style={{
                  fontSize: "2.5rem",
                  fontWeight: "bold",
                  color: "#CBA135",
                  marginBottom: "10px"
                }}>
                  {stat.number}
                </div>
                <div style={{ color: "#E0E0E0", fontSize: "1rem", fontWeight: "500" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: "100px 20px", background: "#FAFAFA" }}>
        <div style={styles.container}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <h2 style={{
              fontSize: "2.8rem",
              color: "#1A1A2E",
              marginBottom: "15px",
              fontWeight: "800"
            }}>
              Nos Services Exclusifs
            </h2>
            <div style={{
              width: "60px",
              height: "3px",
              background: "#CBA135",
              margin: "0 auto",
              borderRadius: "2px"
            }}></div>
          </div>

          <div className="row" style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", 
            gap: "40px",
            marginBottom: "40px"
          }}>
            {[
              {
                icon: "🏨",
                title: "Chambres Premium",
                description: "Suites spacieuses avec vue panoramique, équipements haute gamme et décoration raffinée pour votre confort optimal"
              },
              {
                icon: "🍽️",
                title: "Gastronomie Raffinée",
                description: "Chef étoilé, cuisines internationales et locales, service impeccable dans une ambiance d'exception"
              },
              {
                icon: "💆",
                title: "Spa & Wellness",
                description: "Massages thérapeutiques, sauna, hammam et piscine pour une détente complète et revitalisante"
              },
              {
                icon: "🏋️",
                title: "Fitness & Sport",
                description: "Salle de sport moderne, yoga, tennis et activités outdoor pour rester actif durant votre séjour"
              },
              {
                icon: "🎉",
                title: "Événements",
                description: "Salles de conférence élégantes, banquets et réceptions pour vos événements mémorables"
              },
              {
                icon: "🚗",
                title: "Conciergerie",
                description: "Service de voiturier, transferts aéroport et assistance 24/7 pour tous vos besoins"
              }
            ].map((feature, index) => (
              <div key={index} style={{
                background: "white",
                padding: "40px 30px",
                borderRadius: "15px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
                textAlign: "center",
                transition: "all 0.4s ease",
                cursor: "pointer",
                border: "1px solid rgba(203, 161, 53, 0.1)",
                position: "relative",
                overflow: "hidden"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-15px)";
                e.currentTarget.style.boxShadow = "0 15px 40px rgba(203, 161, 53, 0.2)";
                e.currentTarget.style.borderColor = "#CBA135";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 5px 20px rgba(0,0,0,0.08)";
                e.currentTarget.style.borderColor = "rgba(203, 161, 53, 0.1)";
              }}>
                <div style={{
                  fontSize: "4rem",
                  marginBottom: "20px",
                  display: "inline-block",
                  transition: "transform 0.3s ease"
                }}
                onMouseOver={(e) => e.target.style.transform = "scale(1.1)"}
                onMouseOut={(e) => e.target.style.transform = "scale(1)"}>
                  {feature.icon}
                </div>
                <h4 style={{
                  color: "#1A1A2E",
                  marginBottom: "15px",
                  fontWeight: "700",
                  fontSize: "1.3rem"
                }}>
                  {feature.title}
                </h4>
                <p style={{
                  color: "#666",
                  lineHeight: "1.7",
                  fontSize: "0.95rem"
                }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Special Offer Section */}
      <div style={{
        background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
        padding: "80px 20px",
        textAlign: "center",
        borderTop: "3px solid #CBA135",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          top: "-50px",
          right: "-50px",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(203, 161, 53, 0.1) 0%, transparent 70%)",
          borderRadius: "50%"
        }}></div>

        <div style={styles.container}>
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2 style={{
              fontSize: "2.5rem",
              color: "#CBA135",
              marginBottom: "20px",
              fontWeight: "800"
            }}>
              Offre Spéciale: 30% de Réduction
            </h2>
            <p style={{
              fontSize: "1.1rem",
              color: "#E0E0E0",
              marginBottom: "30px",
              maxWidth: "600px",
              margin: "0 auto 30px"
            }}>
              Réservez maintenant votre séjour et bénéficiez de tarifs préférentiels. Offre valide pour les 50 premières réservations.
            </p>
            <Link 
              to="/login" 
              style={{
                ...styles.buttonStyle,
                fontSize: "1.1rem",
                padding: "18px 50px"
              }}
              onMouseOver={(e) => handleButtonHover(e, true)}
              onMouseOut={(e) => handleButtonHover(e, false)}
            >
              Réserver Maintenant
            </Link>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div style={{ padding: "100px 20px", background: "#FAFAFA" }}>
        <div style={styles.container}>
          <div style={{ textAlign: "center", marginBottom: "80px" }}>
            <h2 style={{
              fontSize: "2.8rem",
              color: "#1A1A2E",
              marginBottom: "15px",
              fontWeight: "800"
            }}>
              Avis de nos Clients
            </h2>
            <div style={{
              width: "60px",
              height: "3px",
              background: "#CBA135",
              margin: "0 auto",
              borderRadius: "2px"
            }}></div>
          </div>

          <div className="row" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "30px"
          }}>
            {[
              {
                name: "Sophie Dupont",
                text: "Une expérience extraordinaire! Service impeccable et chambres magnifiques. Je recommande vivement!",
                rating: "⭐⭐⭐⭐⭐"
              },
              {
                name: "Marc Laurent",
                text: "Le spa est fantastique et le restaurant est de classe mondiale. À refaire sans hésiter!",
                rating: "⭐⭐⭐⭐⭐"
              },
              {
                name: "Isabelle Martin",
                text: "Parfait pour une lune de miel! Atmosphère romantique et service attentionné. Merci!",
                rating: "⭐⭐⭐⭐⭐"
              }
            ].map((testimonial, idx) => (
              <div key={idx} style={{
                background: "white",
                padding: "35px",
                borderRadius: "12px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
                borderLeft: "4px solid #CBA135",
                transition: "all 0.3s ease"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow = "0 10px 30px rgba(203, 161, 53, 0.15)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 5px 20px rgba(0,0,0,0.08)";
              }}>
                <div style={{ marginBottom: "15px", fontSize: "1.1rem", color: "#FFA500" }}>
                  {testimonial.rating}
                </div>
                <p style={{
                  color: "#555",
                  lineHeight: "1.7",
                  fontStyle: "italic",
                  marginBottom: "20px"
                }}>
                  "{testimonial.text}"
                </p>
                <strong style={{ color: "#1A1A2E" }}>— {testimonial.name}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        background: "#1A1A2E",
        color: "#E0E0E0",
        padding: "60px 20px 30px",
        borderTop: "2px solid #CBA135"
      }}>
        <div style={styles.container}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "40px",
            marginBottom: "40px"
          }}>
            <div>
              <h4 style={{ color: "#CBA135", marginBottom: "15px", fontWeight: "bold" }}>À Propos</h4>
              <p style={{ lineHeight: "1.8", fontSize: "0.9rem" }}>
                Luxury Hotel offre l'excellence en matière d'hébergement, de confort et de services depuis plus de 15 ans.
              </p>
            </div>
            <div>
              <h4 style={{ color: "#CBA135", marginBottom: "15px", fontWeight: "bold" }}>Services</h4>
              <ul style={{ listStyle: "none", padding: 0, lineHeight: "2" }}>
                <li><Link to="/rooms" style={{ color: "#E0E0E0", textDecoration: "none", transition: "color 0.3s" }} onMouseOver={(e) => e.target.style.color = "#CBA135"} onMouseOut={(e) => e.target.style.color = "#E0E0E0"}>Chambres</Link></li>
                <li><a href="#" style={{ color: "#E0E0E0", textDecoration: "none", transition: "color 0.3s" }} onMouseOver={(e) => e.target.style.color = "#CBA135"} onMouseOut={(e) => e.target.style.color = "#E0E0E0"}>Restaurant</a></li>
                <li><a href="#" style={{ color: "#E0E0E0", textDecoration: "none", transition: "color 0.3s" }} onMouseOver={(e) => e.target.style.color = "#CBA135"} onMouseOut={(e) => e.target.style.color = "#E0E0E0"}>Spa</a></li>
              </ul>
            </div>
            <div>
              <h4 style={{ color: "#CBA135", marginBottom: "15px", fontWeight: "bold" }}>Contact</h4>
              <p style={{ lineHeight: "1.8", fontSize: "0.9rem" }}>
                📞 +216 20656966<br />
                📧 info@luxuryhotel.com<br />
                📍 Tunis,Nabeul,Kélibia
              </p>
            </div>
          </div>
          <div style={{
            borderTop: "1px solid rgba(203, 161, 53, 0.2)",
            paddingTop: "30px",
            textAlign: "center"
          }}>
            <p style={{ margin: "0", fontSize: "0.9rem" }}>
              © 2024 Luxury Hotel. Tous droits réservés. | Confort • Élégance • Excellence
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
