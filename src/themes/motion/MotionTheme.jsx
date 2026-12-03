import React, {Suspense, lazy, useEffect, useState} from "react";
import {LazyMotion, useReducedMotion} from "motion/react";
import Lenis from "lenis";
import "@fontsource/kanit/300.css";
import "@fontsource/kanit/400.css";
import "@fontsource/kanit/500.css";
import "@fontsource/kanit/700.css";
import "@fontsource/kanit/900.css";
import {profile} from "../../data/portfolio";
import {ContactButton, FadeIn, Magnet} from "./parts.jsx";
import PillNav from "./rb/PillNav.jsx";
import Silk from "./rb/Silk.jsx";
import ClickSpark from "./rb/ClickSpark.jsx";
import TargetCursor from "./rb/TargetCursor.jsx";
import "./motion.css";

const Sections = lazy(() => import("./Sections.jsx"));
const loadFeatures = () => import("./motionFeatures.js").then(r => r.default);

const MAIL = `mailto:${profile.email}`;
const firstName = profile.name.split(" ")[0];

const NAV_ITEMS = [
  {label: "About", href: "#about"},
  {label: "Skills", href: "#skills"},
  {label: "Work", href: "#work"},
  {label: "Contact", href: "#contact"}
];

const LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#D7E2EA"/><text x="20" y="26" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="15" fill="#0C0C0C">ML</text></svg>'
)}`;

function Hero() {
  return (
    <section className="mt-hero" id="top">
      <div className="mt-silk" aria-hidden="true">
        <Silk color="#3a1745" sheenColor="#BBCCD7" speed={3} glow={0.2} />
      </div>
      <FadeIn y={-20} delay={0} className="mt-navwrap">
        <PillNav
          logo={LOGO}
          logoAlt={`${profile.name}, back to top`}
          logoHref="#top"
          items={NAV_ITEMS}
          theme="dark"
          surface="glass"
          ariaLabel="Sections"
        />
      </FadeIn>
      <div className="mt-hero-head">
        <FadeIn
          as="h1"
          y={40}
          delay={0.15}
          fade={false}
          className="hero-heading mt-hero-title"
        >
          Hi, i&apos;m {firstName}
        </FadeIn>
      </div>
      <div className="mt-hero-portrait">
        <FadeIn y={30} delay={0.6}>
          <Magnet padding={150} strength={3}>
            <img
              className="mt-avatar"
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width="520"
              height="520"
              fetchpriority="high"
              decoding="async"
            />
          </Magnet>
        </FadeIn>
      </div>
      <div className="mt-hero-bottom">
        <FadeIn as="p" y={20} delay={0.35} fade={false} className="mt-hero-tag">
          {profile.tagline}
        </FadeIn>
        <FadeIn y={20} delay={0.5}>
          <ContactButton href={MAIL} />
        </FadeIn>
      </div>
    </section>
  );
}

// Below-the-fold sections (their own chunk, ~1,500 elements) load and render
// right after the hero's first frame instead of delaying it. A deep link
// (#work, …) renders everything at once so the browser can scroll to it.
function useAfterFirstPaint() {
  const [ready, setReady] = useState(() => Boolean(window.location.hash));
  useEffect(() => {
    if (ready) return undefined;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setReady(true));
    });
    return () => cancelAnimationFrame(id);
  }, [ready]);
  return ready;
}

export default function MotionTheme() {
  const reduced = useReducedMotion();
  const ready = useAfterFirstPaint();

  // smooth scrolling; anchor links glide instead of jumping
  useEffect(() => {
    if (reduced) return undefined;
    const lenis = new Lenis({lerp: 0.11});
    let raf = 0;
    const loop = t => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onClick = e => {
      const a = e.target.closest?.("a[href^='#']");
      if (!a) return;
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, {offset: 0, duration: 1.3});
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <LazyMotion features={loadFeatures} strict>
      <div className="mt-root">
        <a className="mt-skip" href="#about">
          Skip to content
        </a>
        <TargetCursor
          targetSelector=".mt-root a, .mt-root button"
          cursorColor="#D7E2EA"
          hideDefaultCursor={false}
          showLabel={false}
        />
        <ClickSpark sparkColor="#D7E2EA" sparkCount={8} sparkRadius={22}>
          <main>
            <Hero />
            {ready && (
              <Suspense fallback={null}>
                <Sections />
              </Suspense>
            )}
          </main>
        </ClickSpark>
      </div>
    </LazyMotion>
  );
}
