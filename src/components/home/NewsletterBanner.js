import React, { useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../js/firebase";
import useMediaQuery from "../../hooks/useMediaQuery";
import "./NewsletterBanner.css";

const MEDIA_PATH = `${process.env.PUBLIC_URL}/images/modal-promo`;

function NewsletterBanner() {
  const enabled = process.env.REACT_APP_NEWSLETTER_ENABLED === "true" &&
    Boolean(process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY);
  const isMobile = useMediaQuery("(max-width: 700px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle");
  const poster = `${MEDIA_PATH}/laurel-muse-${isMobile ? "mobile" : "desktop"}.jpg`;
  const video = `${MEDIA_PATH}/laurel-muse-${isMobile ? "mobile" : "desktop"}.mp4`;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!enabled || status === "sending" || !consent || !event.currentTarget.checkValidity()) return;

    setStatus("sending");
    try {
      await addDoc(collection(db, "newsletter_subscribers"), {
        email: email.trim(),
        consent: true,
        consentVersion: "newsletter-v1",
        source: "website",
        createdAt: serverTimestamp(),
      });
      setEmail("");
      setConsent(false);
      setStatus("success");
    } catch (error) {
      console.error("No se pudo guardar la suscripción:", error);
      setStatus("error");
    }
  }

  return (
    <section className="newsletter-banner" aria-labelledby="newsletter-title">
      <div className="newsletter-background" style={{ backgroundImage: `url("${poster}")` }} aria-hidden="true">
        {!reducedMotion && (
          <video
            key={video}
            src={video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
      </div>
      <div className="newsletter-content">
        <p className="newsletter-eyebrow">Música de Elzen</p>
        <h2 id="newsletter-title">Mantengámonos en contacto</h2>
        <p>Suscríbete para recibir noticias sobre mi música y próximos lanzamientos.</p>
        <form className="newsletter-form" onSubmit={handleSubmit}>
          <label htmlFor="newsletter-email">Correo electrónico</label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="tu@correo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={!enabled || status === "sending"}
          />
          <label className="newsletter-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              required
              disabled={!enabled || status === "sending"}
            />
            <span>Acepto recibir noticias por correo. Puedo darme de baja desde <Link to="/contact">contacto</Link>.</span>
          </label>
          <button type="submit" disabled={!enabled || status === "sending"}>
            {status === "sending" ? "Guardando..." : "Me quiero suscribir"}
          </button>
          <p className="newsletter-privacy"><Link to="/privacy-policy">Política de privacidad</Link></p>
          {!enabled && <p className="newsletter-status" role="status">Las suscripciones aún no están disponibles.</p>}
          {status === "success" && <p className="newsletter-status" role="status">¡Gracias por suscribirte!</p>}
          {status === "error" && <p className="newsletter-status" role="alert">No pudimos guardar tu correo. Inténtalo de nuevo más tarde.</p>}
        </form>
      </div>
    </section>
  );
}

export default NewsletterBanner;
