import React, { useRef, lazy, Suspense } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLang } from "../context/LangContext";
import { t } from "../data/translations";
import { PROFILE } from "../data/portfolioData";
import { useIsMobile, usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { colors } from "../styles/theme";

const SplineScene = lazy(() =>
  import("../components/ui/SplineScene").then((m) => ({ default: m.SplineScene }))
);

const stackTags = ["Suricata", "ELK Stack", "Python", "React", "Figma", "Kali Linux"];
const fade = (i, reduced) => ({
  hidden: { opacity: 0, y: reduced ? 0 : 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: reduced ? 0.2 : 0.75, delay: reduced ? 0 : 0.2 + i * 0.1, ease: [0.25, 0.4, 0.25, 1] },
  },
});

export default function HeroSection() {
  const { lang } = useLang();
  const tr = t[lang].hero;
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 28,
    restDelta: 0.001,
  });
  const progress = reduced ? scrollYProgress : smoothProgress;
  const heroOpacity = useTransform(progress, [0, 0.52], [1, 0]);
  const sceneY = useTransform(progress, [0, 1], [0, 38]);
  const copyY = useTransform(progress, [0, 1], [0, -19]);
  const scrollCueOpacity = useTransform(progress, [0, 0.52], [0.5, 0]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="pf-hero"
      style={{
        position: "relative",
        minHeight: isMobile ? "auto" : "100vh",
        background: colors.bg,
        overflow: "hidden",
        display: "block",
        paddingTop: isMobile ? 88 : 72,
        paddingBottom: isMobile ? 48 : 0,
      }}
    >
      {/* 3D robot: desktop only */}
      {!isMobile && (
        <motion.div
          className="pf-hero-robot"
          style={{
            position: "absolute",
            top: 0,
            width: "130%",
            height: "100%",
            left: "13%",
            y: isMobile ? 0 : sceneY,
            opacity: isMobile ? 1 : heroOpacity,
            zIndex: 3,
            pointerEvents: "auto",
            filter: "saturate(0.82)",
          }}
        >
          <Suspense
            fallback={
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="pf-spinner" />
              </div>
            }
          >
            <SplineScene scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
          </Suspense>
        </motion.div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 100,
          zIndex: 2,
          background: `linear-gradient(0deg, ${colors.bg}, transparent)`,
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial="hidden"
        animate="visible"
        className="pf-hero-content"
        style={{
          position: "relative",
          zIndex: 4,
          width: "100%",
          margin: 0,
          paddingLeft: "clamp(20px, 5vw, 56px)",
          paddingRight: isMobile ? "clamp(20px, 5vw, 56px)" : 0,
          opacity: isMobile ? 1 : heroOpacity,
          y: isMobile ? 0 : copyY,
          pointerEvents: "none",
          minHeight: isMobile ? undefined : "calc(100vh - 72px)",
          paddingBottom: isMobile ? 0 : 104,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          filter: "drop-shadow(0 2px 10px rgba(24,39,75,0.08))",
        }}
      >
        <div className="pf-hero-copy">
          <motion.div variants={fade(0, reduced)} className="pf-hero-title-wrap" style={{ marginBottom: 20 }}>
            <h1 className={`pf-hero-title${lang === "fr" ? " pf-hero-title--fr" : ""}`}>
              <span className="pf-hero-title-line pf-hero-title-line--primary" style={{ whiteSpace: "nowrap" }}>{tr.titleLine1}</span>
              <span className="pf-hero-title-line pf-hero-title-line--mixed" style={{ whiteSpace: "nowrap" }}>
                {tr.titleLine2 && <><span className="pf-hero-title-line--primary">{tr.titleLine2}</span>{" "}</>}
                <span className="pf-hero-title-inline-accent">{tr.titleInlineAccent}</span>
              </span>
              {tr.titleLine3 && <span className="pf-hero-title-line pf-hero-title-line--accent" style={{ whiteSpace: "nowrap" }}>{tr.titleLine3}</span>}
            </h1>
            <p style={{ fontSize: 12, color: colors.accent, marginTop: 8, letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>{tr.role}</p>
          </motion.div>

          <motion.p variants={fade(2, reduced)} className="pf-hero-desc">
            {tr.desc}
          </motion.p>

          <motion.div variants={fade(3, reduced)} className="pf-hero-actions" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 32 }}>
            <a href="#projects" style={{ textDecoration: "none", pointerEvents: "auto" }}>
              <motion.button
                className="pf-btn pf-btn-ghost"
                whileHover={reduced ? {} : { borderColor: "rgba(255,255,255,0.35)" }}
                whileTap={reduced ? {} : { scale: 0.98 }}
              >
                {tr.ctaProjects}
              </motion.button>
            </a>
            <a href={PROFILE.cvPath} download style={{ textDecoration: "none", pointerEvents: "auto" }}>
              <motion.button
                className="pf-btn pf-btn-primary"
                whileHover={reduced ? {} : { boxShadow: "0 8px 28px rgba(124,58,237,0.45)" }}
                whileTap={reduced ? {} : { scale: 0.98 }}
              >
                {tr.ctaCV}
              </motion.button>
            </a>
            <a href="#contact" style={{ textDecoration: "none", pointerEvents: "auto" }}>
              <motion.button
                className="pf-btn pf-btn-outline"
                whileHover={reduced ? {} : { borderColor: "rgba(255,255,255,0.25)" }}
                whileTap={reduced ? {} : { scale: 0.98 }}
              >
                {tr.ctaContact}
              </motion.button>
            </a>
          </motion.div>

          <motion.div variants={fade(4, reduced)} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {stackTags.map((tag) => (
              <span key={tag} className="pf-tag">
                {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {isMobile && (
        <div className="pf-hero-mobile-visual">
          <div className="pf-hero-orb" />
        </div>
      )}

      {!isMobile && (
        <div
          style={{
            position: "absolute",
            bottom: 28,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 3,
            opacity: scrollCueOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div style={{ fontSize: 9, letterSpacing: 3, color: "rgba(255,255,255,0.18)" }}>{tr.scroll}</div>
          <div className={reduced ? "" : "pf-scroll-line"} />
        </div>
      )}
    </section>
  );
}
