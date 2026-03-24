"use client";

import { useEffect, useRef } from "react";
import styles from "./page.module.css";

// ─── Frame configuration ──────────────────────────────────────────────────────
const SCENES_CONFIG = [
  { scene: 1, frames: 73 },
  { scene: 2, frames: 121 },
  { scene: 3, frames: 121 },
  { scene: 4, frames: 121 },
  { scene: 5, frames: 121 },
  { scene: 6, frames: 73 },
  { scene: 7, frames: 97 },
  { scene: 8, frames: 97 },
  { scene: 9, frames: 145 },
];

const FRAME_PATHS: string[] = [];
for (const { scene, frames } of SCENES_CONFIG) {
  for (let i = 1; i <= frames; i++) {
    FRAME_PATHS.push(
      `/scenes/scene-${scene}/frame_${String(i).padStart(4, "0")}.webp`,
    );
  }
}
const TOTAL_FRAMES = FRAME_PATHS.length; // 969

// ─── Story sections ───────────────────────────────────────────────────────────
interface SectionData {
  id: string;
  label: string;
  heading: string;
  body: string | null;
  enter: number;
  leave: number;
  animation:
    | "fade-up"
    | "slide-left"
    | "slide-right"
    | "scale-up"
    | "rotate-in"
    | "clip-reveal";
  align: "left" | "right" | "center";
}

const SECTIONS: SectionData[] = [
  {
    id: "still",
    label: "001 / The Beginning",
    heading: "Every champion\nbegins in stillness.",
    body: null,
    enter: 4,
    leave: 18,
    animation: "fade-up",
    align: "left",
  },
  {
    id: "motion",
    label: "002 / In Motion",
    heading: "The body turns.\nThe blade follows.",
    body: "A single thought becomes motion.",
    enter: 20,
    leave: 34,
    animation: "slide-right",
    align: "right",
  },
  {
    id: "salute",
    label: "003 / The Salute",
    heading: "Respect\nbefore war.",
    body: "But behind every hero\nstands a shadow.",
    enter: 36,
    leave: 50,
    animation: "slide-left",
    align: "left",
  },
  {
    id: "engarde",
    label: "004 / En Garde",
    heading: "Two predators.\nOne piste.",
    body: "The air holds its breath.",
    enter: 52,
    leave: 65,
    animation: "scale-up",
    align: "right",
  },
  {
    id: "duel",
    label: "005 / The Duel",
    heading: "Steel\nmeets steel.",
    body: "Attack. Parry.\nA conversation written in sparks.",
    enter: 67,
    leave: 79,
    animation: "rotate-in",
    align: "left",
  },
  {
    id: "legend",
    label: "006 / The Legend",
    heading: "The mask falls.\nThe legend\nis born.",
    body: null,
    enter: 81,
    leave: 93,
    animation: "clip-reveal",
    align: "right",
  },
  {
    id: "cta",
    label: "Begin Your Journey",
    heading: "The piste\nawaits.",
    body: null,
    enter: 93,
    leave: 100,
    animation: "fade-up",
    align: "center",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const loaderBarRef = useRef<HTMLDivElement>(null);
  const loaderPercentRef = useRef<HTMLSpanElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const darkOverlayRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const marqueeTextRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    // Prevent browser from restoring mid-page scroll on refresh,
    // which causes Lenis/ScrollTrigger to deadlock during init.
    if (typeof window !== "undefined") {
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }

    let destroyed = false;
    let cleanupFn: (() => void) | undefined;

    const init = async () => {
      // Dynamic imports keep SSR clean
      const [gsapMod, stMod, lenisMod] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (destroyed) return;

      const gsap = gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger;
      const Lenis = lenisMod.default;

      gsap.registerPlugin(ScrollTrigger);

      // ─── Element refs ────────────────────────────────────────────────────
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      const hero = heroRef.current!;
      const scrollContainer = scrollContainerRef.current!;
      const loader = loaderRef.current!;
      const loaderBar = loaderBarRef.current!;
      const loaderPercent = loaderPercentRef.current!;
      const canvasWrap = canvasWrapRef.current!;
      const darkOverlay = darkOverlayRef.current!;
      const marqueeWrap = marqueeWrapRef.current!;
      const marqueeText = marqueeTextRef.current!;

      // ─── Canvas sizing ───────────────────────────────────────────────────
      const dpr = window.devicePixelRatio || 1;
      let bgColor = "#08080d";
      let currentFrame = 0;
      const frames: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(
        null,
      );

      const setCanvasSize = () => {
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";
        ctx.scale(dpr, dpr);
      };
      setCanvasSize();

      // ─── Canvas draw ─────────────────────────────────────────────────────
      const drawFrame = (index: number) => {
        const img = frames[index];
        if (!img?.complete || !img.naturalWidth) return;
        const vw = window.innerWidth,
          vh = window.innerHeight;
        const iw = img.naturalWidth,
          ih = img.naturalHeight;
        const scale = Math.max(vw / iw, vh / ih);
        const dw = iw * scale,
          dh = ih * scale;
        const dx = (vw - dw) / 2,
          dy = (vh - dh) / 2;
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, vw, vh);
        ctx.drawImage(img, dx, dy, dw, dh);
      };

      const sampleBgColor = (img: HTMLImageElement) => {
        try {
          const off = document.createElement("canvas");
          off.width = off.height = 4;
          const octx = off.getContext("2d")!;
          octx.drawImage(img, 0, 0, 4, 4);
          const d = octx.getImageData(0, 0, 1, 1).data;
          bgColor = `rgb(${d[0]},${d[1]},${d[2]})`;
        } catch {
          /* cross-origin guard */
        }
      };

      // ─── Frame loading ────────────────────────────────────────────────────
      const loadImage = (i: number): Promise<void> =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            frames[i] = img;
            if (i % 30 === 0) sampleBgColor(img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = FRAME_PATHS[i];
        });

      // Phase 1 – show first frame instantly
      await loadImage(0);
      if (destroyed) return;
      drawFrame(0);

      // Phase 2 – concurrency-limited loading (6 workers = one per browser connection)
      // Using a queue + workers instead of large Promise.all batches prevents
      // connection-pool starvation in React Strict Mode (which double-invokes effects).
      const CONCURRENCY = 6;
      let loaded = 1;
      let nextIdx = 1;

      const updateProgress = () => {
        const pct = Math.round((loaded / TOTAL_FRAMES) * 100);
        loaderPercent.textContent = pct + "%";
        loaderBar.style.transform = `scaleX(${loaded / TOTAL_FRAMES})`;
      };

      const runWorker = async () => {
        while (nextIdx < TOTAL_FRAMES) {
          if (destroyed) return;
          const i = nextIdx++;
          await loadImage(i);
          loaded++;
          updateProgress();
        }
      };

      await Promise.all(Array.from({ length: CONCURRENCY }, runWorker));

      if (destroyed) return;

      // Hide loader
      gsap.to(loader, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        onComplete: () => {
          loader.style.display = "none";
        },
      });

      // ─── Lenis smooth scroll ──────────────────────────────────────────────
      window.scrollTo(0, 0);
      const lenis = new Lenis({
        duration: 2.5,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.6,
        touchMultiplier: 0.8,
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tickerFn = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);

      // ─── Hero entrance animation ──────────────────────────────────────────
      gsap.from(hero.querySelectorAll(`.${styles.heroWord}`), {
        y: 90,
        opacity: 0,
        stagger: 0.1,
        duration: 1.2,
        ease: "power4.out",
        delay: 0.2,
      });
      gsap.from(hero.querySelector(`.${styles.heroLabel}`), {
        opacity: 0,
        y: 20,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.1,
      });
      gsap.from(hero.querySelector(`.${styles.heroTagline}`), {
        opacity: 0,
        y: 18,
        duration: 0.8,
        ease: "power3.out",
        delay: 1.1,
      });
      gsap.from(hero.querySelector(`.${styles.scrollIndicator}`), {
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 1.6,
      });

      // ─── Resize ───────────────────────────────────────────────────────────
      const handleResize = () => {
        setCanvasSize();
        drawFrame(currentFrame);
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", handleResize);

      // ─── Section timelines ────────────────────────────────────────────────
      type SectionState = { visible: boolean };
      const sectionTimelines = new Map<string, gsap.core.Timeline>();
      const sectionStates = new Map<string, SectionState>();

      SECTIONS.forEach((section) => {
        const el = sectionRefs.current.get(section.id);
        if (!el) return;

        sectionStates.set(section.id, { visible: false });

        const children = Array.from(
          el.querySelectorAll("[data-animate]"),
        ) as HTMLElement[];

        // Set initial hidden state
        switch (section.animation) {
          case "fade-up":
            gsap.set(children, { y: 60, opacity: 0 });
            break;
          case "slide-left":
            gsap.set(children, { x: -80, opacity: 0 });
            break;
          case "slide-right":
            gsap.set(children, { x: 80, opacity: 0 });
            break;
          case "scale-up":
            gsap.set(children, { scale: 0.85, opacity: 0 });
            break;
          case "rotate-in":
            gsap.set(children, { y: 40, rotation: 3, opacity: 0 });
            break;
          case "clip-reveal":
            gsap.set(children, { clipPath: "inset(100% 0 0 0)", opacity: 0 });
            break;
        }

        // Build timeline (animate TO visible state)
        const tl = gsap.timeline({ paused: true });
        switch (section.animation) {
          case "fade-up":
            tl.to(children, {
              y: 0,
              opacity: 1,
              stagger: 0.12,
              duration: 0.9,
              ease: "power3.out",
            });
            break;
          case "slide-left":
            tl.to(children, {
              x: 0,
              opacity: 1,
              stagger: 0.14,
              duration: 0.9,
              ease: "power3.out",
            });
            break;
          case "slide-right":
            tl.to(children, {
              x: 0,
              opacity: 1,
              stagger: 0.14,
              duration: 0.9,
              ease: "power3.out",
            });
            break;
          case "scale-up":
            tl.to(children, {
              scale: 1,
              opacity: 1,
              stagger: 0.12,
              duration: 1.0,
              ease: "power2.out",
            });
            break;
          case "rotate-in":
            tl.to(children, {
              y: 0,
              rotation: 0,
              opacity: 1,
              stagger: 0.1,
              duration: 0.9,
              ease: "power3.out",
            });
            break;
          case "clip-reveal":
            tl.to(children, {
              clipPath: "inset(0% 0 0 0)",
              opacity: 1,
              stagger: 0.15,
              duration: 1.2,
              ease: "power4.inOut",
            });
            break;
        }
        sectionTimelines.set(section.id, tl);
      });

      // ─── Main scroll driver ───────────────────────────────────────────────
      const FRAME_SPEED = 1.3;

      ScrollTrigger.create({
        trigger: scrollContainer,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;

          // Canvas playback
          const accel = Math.min(p * FRAME_SPEED, 1);
          const frameIdx = Math.min(
            Math.floor(accel * TOTAL_FRAMES),
            TOTAL_FRAMES - 1,
          );
          if (frameIdx !== currentFrame) {
            currentFrame = frameIdx;
            requestAnimationFrame(() => drawFrame(currentFrame));
          }

          // Hero fade-out + circle-wipe reveal
          hero.style.opacity = String(Math.max(0, 1 - p * 22));
          const wipeP = Math.min(1, Math.max(0, (p - 0.005) / 0.065));
          canvasWrap.style.clipPath = `circle(${wipeP * 82}% at 50% 50%)`;

          // Dark overlay for en-garde scene (p ≈ 0.46–0.66)
          const OE = 0.46,
            OL = 0.66,
            OF = 0.04;
          let ov = 0;
          if (p >= OE - OF && p <= OE) ov = ((p - (OE - OF)) / OF) * 0.68;
          else if (p > OE && p < OL) ov = 0.68;
          else if (p >= OL && p <= OL + OF) ov = 0.68 * (1 - (p - OL) / OF);
          darkOverlay.style.opacity = String(ov);

          // Marquee visibility fade
          const mFadeIn = (p - 0.12) / 0.05;
          const mFadeOut = (0.88 - p) / 0.05;
          const mOpacity =
            p > 0.12 && p < 0.88 ? Math.min(mFadeIn, 1, mFadeOut) : 0;
          marqueeWrap.style.opacity = String(Math.max(0, mOpacity));

          // Section state machine
          SECTIONS.forEach((section) => {
            const el = sectionRefs.current.get(section.id);
            const tl = sectionTimelines.get(section.id);
            const state = sectionStates.get(section.id);
            if (!el || !tl || !state) return;

            const enter = section.enter / 100;
            const leave = section.leave / 100;
            const inRange = p >= enter && p <= leave;

            if (inRange && !state.visible) {
              state.visible = true;
              el.style.opacity = "1";
              el.style.pointerEvents = "auto";
              tl.play();
            } else if (!inRange && state.visible) {
              state.visible = false;
              el.style.opacity = "0";
              el.style.pointerEvents = "none";
              tl.reverse();
            }
          });
        },
      });

      // ─── Marquee scroll movement ──────────────────────────────────────────
      gsap.to(marqueeText, {
        xPercent: -35,
        ease: "none",
        scrollTrigger: {
          trigger: scrollContainer,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      ScrollTrigger.refresh();

      // ─── Cleanup ──────────────────────────────────────────────────────────
      return () => {
        window.removeEventListener("resize", handleResize);
        ScrollTrigger.getAll().forEach((t) => t.kill());
        gsap.ticker.remove(tickerFn);
        lenis.destroy();
      };
    };

    init()
      .then((fn) => {
        if (destroyed) {
          fn?.();
          return;
        }
        cleanupFn = fn;
      })
      .catch(console.error);

    return () => {
      destroyed = true;
      cleanupFn?.();
    };
  }, []);

  // ─── JSX ──────────────────────────────────────────────────────────────────
  return (
    <div className={styles.root}>
      {/* ── Loader ─────────────────────────────────────────────────── */}
      <div ref={loaderRef} className={styles.loader}>
        <div className={styles.loaderContent}>
          <span className={styles.loaderBrand}>The Art of the Blade</span>
          <div className={styles.loaderBarWrap}>
            <div ref={loaderBarRef} className={styles.loaderBar} />
          </div>
          <span ref={loaderPercentRef} className={styles.loaderPercent}>
            0%
          </span>
        </div>
      </div>

      {/* ── Hero (standalone, fades out on scroll) ──────────────────── */}
      <section
        ref={heroRef as React.RefObject<HTMLElement>}
        className={styles.hero}
      >
        <div className={styles.heroInner}>
          <span className={styles.heroLabel}>The Art of the Blade</span>
          <h1 className={styles.heroHeading}>
            <span className={styles.heroWord}>Where</span>
            <span className={styles.heroWord}>Steel</span>
            <span className={styles.heroWord}>Becomes</span>
            <span className={styles.heroWord}>Legend</span>
          </h1>
          <p className={styles.heroTagline}>
            A story of mastery, told through motion
          </p>
          <div className={styles.scrollIndicator}>
            <span>Scroll to begin</span>
            <div className={styles.scrollArrow} />
          </div>
        </div>
      </section>

      {/* ── Canvas (circle-wipes in as hero fades) ──────────────────── */}
      <div ref={canvasWrapRef} className={styles.canvasWrap}>
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      {/* ── Dark overlay (en-garde tension) ─────────────────────────── */}
      <div ref={darkOverlayRef} className={styles.darkOverlay} />

      {/* ── Marquee (background text strip) ─────────────────────────── */}
      <div ref={marqueeWrapRef} className={styles.marqueeWrap}>
        <div ref={marqueeTextRef} className={styles.marqueeText}>
          EN
          GARDE&nbsp;·&nbsp;TOUCHÉ&nbsp;·&nbsp;PARRY&nbsp;·&nbsp;RIPOSTE&nbsp;·&nbsp;
          PRISE DE
          FER&nbsp;·&nbsp;FLÈCHE&nbsp;·&nbsp;BALESTRA&nbsp;·&nbsp;FEINT&nbsp;·&nbsp;
          CONTRE-ATTAQUE&nbsp;·&nbsp;ENGAGEMENT&nbsp;·&nbsp;EN
          GARDE&nbsp;·&nbsp;TOUCHÉ&nbsp;·&nbsp;
          PARRY&nbsp;·&nbsp;RIPOSTE&nbsp;·&nbsp;PRISE DE FER&nbsp;·&nbsp;
        </div>
      </div>

      {/* ── Story sections (fixed overlays, GSAP-controlled) ────────── */}
      {SECTIONS.map((section) => (
        <div
          key={section.id}
          ref={(el) => {
            if (el) sectionRefs.current.set(section.id, el);
          }}
          className={[
            styles.scrollSection,
            section.align === "left" ? styles.alignLeft : "",
            section.align === "right" ? styles.alignRight : "",
            section.align === "center" ? styles.alignCenter : "",
            section.id === "cta" ? styles.ctaSection : "",
          ].join(" ")}
        >
          {section.id === "cta" ? (
            <div className={styles.ctaInner}>
              <span className={styles.ctaLabel} data-animate="">
                {section.label}
              </span>
              <h2 className={styles.ctaHeading} data-animate="">
                {section.heading.split("\n").map((line, i) => (
                  <span key={i} className={styles.headingLine}>
                    {line}
                  </span>
                ))}
              </h2>
              <a
                href="https://www.instagram.com/luka_ramishvili_/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaButton}
                data-animate=""
              >
                Follow on Instagram
              </a>
            </div>
          ) : (
            <div className={styles.sectionInner}>
              <span className={styles.sectionLabel} data-animate="">
                {section.label}
              </span>
              <h2 className={styles.sectionHeading} data-animate="">
                {section.heading.split("\n").map((line, i) => (
                  <span key={i} className={styles.headingLine}>
                    {line}
                  </span>
                ))}
              </h2>
              {section.body && (
                <p className={styles.sectionBody} data-animate="">
                  {section.body.split("\n").map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < section.body!.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      {/* ── Scroll spacer (creates page scroll height) ───────────────── */}
      <div ref={scrollContainerRef} className={styles.scrollContainer} />
    </div>
  );
}
