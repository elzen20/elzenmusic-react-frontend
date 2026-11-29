import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { analytics, logEvent } from "../js/firebase";
import "./LaurelMuseLanding.css";

const RELEASE_TIME = new Date("2027-01-22T00:00:00-06:00").getTime();
const PRESAVE_URL = "https://push.fm/ps/n3dll7o3";
const MEDIA_PATH = `${process.env.PUBLIC_URL}/images/modal-promo`;

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const updateMatches = () => setMatches(media.matches);
    updateMatches();
    media.addEventListener("change", updateMatches);
    return () => media.removeEventListener("change", updateMatches);
  }, [query]);

  return matches;
}

function getTimeRemaining(now) {
  const seconds = Math.max(0, Math.ceil((RELEASE_TIME - now) / 1000));
  return [
    { label: "Días", value: Math.floor(seconds / 86400) },
    { label: "Horas", value: Math.floor((seconds % 86400) / 3600) },
    { label: "Min", value: Math.floor((seconds % 3600) / 60) },
    { label: "Seg", value: seconds % 60 },
  ];
}

function LaurelMuseLanding() {
  const isMobile = useMediaQuery("(max-width: 700px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [now, setNow] = useState(() => Date.now());
  const released = now >= RELEASE_TIME;

  useEffect(() => {
    logEvent(analytics, "laurel_muse_view");
  }, []);

  useEffect(() => {
    if (released) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [released]);

  const poster = `${MEDIA_PATH}/laurel-muse-${isMobile ? "mobile" : "desktop"}.jpg`;
  const video = `${MEDIA_PATH}/laurel-muse-${isMobile ? "mobile" : "desktop"}.mp4`;

  return (
    <main className="laurel-page">
      <div
        className="laurel-background"
        style={{ backgroundImage: `url("${poster}")` }}
        aria-hidden="true"
      >
        {!reducedMotion && (
          <video
            key={video}
            className="laurel-video"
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
      <div className="laurel-overlay" aria-hidden="true" />
      <section className="laurel-panel" aria-labelledby="laurel-title">
        <p className="laurel-eyebrow">Una nueva pieza de Elzen</p>
        <h1 id="laurel-title">Laurel Muse</h1>
        <p className="laurel-description">
          Guitarra, naturaleza y una atmósfera de calma.
        </p>
        {!released ? (
          <>
            <p className="laurel-release">
              <time dateTime="2027-01-22T00:00:00-06:00">
                22 de enero de 2027 · 00:00
              </time>
              <span>Hora de Ciudad de México</span>
            </p>
            <div className="laurel-countdown" aria-label="Tiempo restante para el lanzamiento">
              {getTimeRemaining(now).map(({ label, value }) => (
                <div className="laurel-countdown-unit" key={label}>
                  <span className="laurel-countdown-value">
                    {String(value).padStart(2, "0")}
                  </span>
                  <span className="laurel-countdown-label">{label}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="laurel-release">Ya disponible</p>
        )}
        <a
          className="laurel-primary"
          href={PRESAVE_URL}
          onClick={() => logEvent(
            analytics,
            released ? "laurel_muse_listen_click" : "laurel_muse_presave_click"
          )}
        >
          {released ? "Escuchar Laurel Muse" : "Pre-save en Spotify"}
        </a>
        <Link className="laurel-secondary" to="/website">
          Ir al sitio oficial
        </Link>
        <Link className="laurel-privacy" to="/privacy-policy">
          Política de privacidad
        </Link>
      </section>
    </main>
  );
}

export default LaurelMuseLanding;
