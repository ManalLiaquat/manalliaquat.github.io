// Everything below the hero. Its own chunk, loaded right after the hero's
// first frame, so the hero doesn't wait on this code or its ~1,500 elements.
import React, {Suspense, lazy, useEffect, useRef, useState} from "react";
import {m, useReducedMotion, useScroll, useTransform} from "motion/react";
import {
  profile,
  socials,
  experience,
  skillGroups,
  coreSkills,
  certifications,
  blogs
} from "../../data/portfolio";
import {
  AnimatedText,
  ContactButton,
  FadeIn,
  GhostButton,
  LinkPreview,
  badgeImage
} from "./parts.jsx";
import ScrollVelocity from "./rb/ScrollVelocity.jsx";
import DecryptedText from "./rb/DecryptedText.jsx";
import SpotlightCard from "./rb/SpotlightCard.jsx";
import ProfileCard from "./rb/ProfileCard.jsx";

// three.js only loads where the badge is shown (wide screens).
const Lanyard = lazy(() => import("./rb/Lanyard.jsx"));

function useWide() {
  const [wide, setWide] = useState(
    () => window.matchMedia("(min-width: 1024px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const MAIL = `mailto:${profile.email}`;
const handle = profile.handle === "manal" ? "manalliaquat" : profile.handle;

function Marquee() {
  // top row: the core skills; second row: the shorter tool names from every group
  const tools = skillGroups
    .flatMap(g => g.items)
    .filter(s => s.length <= 16 && !s.includes("(") && !coreSkills.includes(s));
  const rows = [coreSkills, tools].map(r => r.join("  ·  "));
  return (
    <section className="mt-marquee" aria-label="Skills at a glance">
      <ScrollVelocity
        texts={rows}
        velocity={60}
        className="mt-velocity"
        numCopies={4}
        fadeEdges
        outlineAlternate
      />
    </section>
  );
}

function About() {
  const wide = useWide();
  return (
    <section className="mt-about" id="about">
      {wide && (
        <div className="mt-lanyard" aria-hidden="true">
          <Suspense fallback={null}>
            <Lanyard
              frontImage={badgeImage({
                name: profile.name,
                title: profile.currentTitle,
                handle
              })}
              strapColor="#7621B0"
              finish="glossy"
              size={0.42}
              breeze={0.2}
              damping={0.7}
            />
          </Suspense>
        </div>
      )}
      <div className="mt-about-inner">
        <FadeIn as="h2" y={40} className="hero-heading mt-big">
          About me
        </FadeIn>
        <AnimatedText text={profile.summary} className="mt-about-text" />
        <FadeIn y={20}>
          <ContactButton href={MAIL} />
        </FadeIn>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="mt-services" id="skills">
      <FadeIn as="h2" y={40} className="mt-big mt-dark">
        Skills
      </FadeIn>
      <FadeIn className="mt-core" y={20}>
        <h3 className="mt-core-label">Core</h3>
        <ul className="mt-core-list">
          {coreSkills.map(s => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </FadeIn>
      <ol className="mt-service-list">
        {skillGroups.map((g, i) => (
          <FadeIn
            as="li"
            key={g.group}
            delay={Math.min(i, 4) * 0.1}
            className="mt-service"
          >
            <span className="mt-num" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="mt-service-name">
                <DecryptedText
                  text={g.group}
                  animateOn="view"
                  sequential
                  revealDirection="start"
                  speed={40}
                />
              </h3>
              <p className="mt-service-desc">{g.items.join(" · ")}</p>
            </div>
          </FadeIn>
        ))}
      </ol>
    </section>
  );
}

function WorkCard({job, i, total, progress}) {
  const reduced = useReducedMotion();
  const target = 1 - (total - 1 - i) * 0.03;
  const scale = useTransform(progress, [i / total, 1], [1, target]);
  return (
    <div className="mt-card-slot">
      <m.article
        className="mt-card"
        style={{scale: reduced ? 1 : scale, top: `${i * 28}px`}}
      >
        <SpotlightCard
          className="mt-card-light"
          spotlightColor="rgba(182, 0, 168, 0.22)"
        >
          <div className="mt-card-top">
            <span className="mt-num mt-num-light" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="mt-card-title">
              <p className="mt-card-cat">
                {job.start} – {job.end}
              </p>
              <h3>{job.company}</h3>
              <p className="mt-card-role">{job.role}</p>
            </div>
            <img
              className="mt-card-logo"
              src={job.logo}
              alt=""
              loading="lazy"
            />
          </div>
          <ul className="mt-card-notes">
            {job.highlights.map(h => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </SpotlightCard>
      </m.article>
    </div>
  );
}

function Work() {
  const ref = useRef(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ["start start", "end end"]
  });
  return (
    <section className="mt-projects" id="work">
      <FadeIn as="h2" y={40} className="hero-heading mt-big">
        Work
      </FadeIn>
      <div ref={ref} className="mt-stack">
        {experience.map((job, i) => (
          <WorkCard
            key={job.company}
            job={job}
            i={i}
            total={experience.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}

function Proof() {
  // hovering a credential with a link (or focusing its Verify button) previews
  // the verification page
  const [peek, setPeek] = useState(null);
  const hoverable = window.matchMedia?.("(hover: hover)").matches ?? false;
  const fromPointer = (c, e) => {
    if (!c.preview || !hoverable || e.pointerType === "touch") return;
    setPeek({item: c, at: {x: e.clientX, y: e.clientY}});
  };
  const fromFocus = (c, e) => {
    if (!c.preview) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPeek({item: c, at: {x: r.left, y: r.top + r.height / 2}});
  };
  useEffect(() => {
    if (!peek) return undefined;
    const hide = () => setPeek(null);
    window.addEventListener("scroll", hide, {passive: true});
    return () => window.removeEventListener("scroll", hide);
  }, [peek]);
  return (
    <section className="mt-proof">
      <FadeIn as="h2" y={40} className="hero-heading mt-big">
        Credentials
      </FadeIn>
      <ul className="mt-rows">
        {certifications.map((c, i) => (
          <FadeIn
            as="li"
            key={c.title}
            delay={i * 0.06}
            className={`mt-row ${c.preview ? "has-preview" : ""}`}
            onPointerMove={e => fromPointer(c, e)}
            onPointerLeave={() => setPeek(null)}
          >
            <img src={c.image} alt="" loading="lazy" />
            <div>
              <p className="mt-row-title">{c.title}</p>
              <p className="mt-row-meta">{c.issuer}</p>
            </div>
            {c.url && (
              <GhostButton
                href={c.url}
                external
                onFocus={e => fromFocus(c, e)}
                onBlur={() => setPeek(null)}
              >
                Verify<span className="sr-only"> {c.title}</span>
              </GhostButton>
            )}
          </FadeIn>
        ))}
      </ul>
      <LinkPreview item={peek?.item} at={peek?.at} />
      <FadeIn as="h2" y={40} className="hero-heading mt-big mt-big-gap">
        Writing
      </FadeIn>
      <div className="mt-posts">
        {blogs.map((b, i) => (
          <FadeIn key={b.url} delay={i * 0.1}>
            <SpotlightCard
              className="mt-post"
              spotlightColor="rgba(215, 226, 234, 0.16)"
            >
              <h3>{b.title}</h3>
              <p>{b.description}</p>
              <GhostButton href={b.url} external>
                Read on Medium<span className="sr-only">: {b.title}</span>
              </GhostButton>
            </SpotlightCard>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="mt-contact" id="contact">
      <FadeIn as="h2" y={40} className="hero-heading mt-big">
        Let&apos;s build something.
      </FadeIn>
      <div className="mt-contact-grid">
        <FadeIn y={30} className="mt-profile">
          <ProfileCard
            avatarUrl={profile.photo}
            miniAvatarUrl={profile.photoSmall}
            name={profile.name}
            title={profile.currentTitle}
            handle={handle}
            status={profile.role}
            contactText="Email me"
            onContactClick={() => {
              window.location.href = MAIL;
            }}
          />
        </FadeIn>
        <div className="mt-contact-side">
          <FadeIn y={20}>
            <ContactButton href={MAIL} className="mt-contact-cta">
              {profile.email}
            </ContactButton>
          </FadeIn>
          <FadeIn as="ul" y={20} delay={0.1} className="mt-socials">
            {socials.map(s => (
              <li key={s.name}>
                <GhostButton href={s.url} external>
                  {s.name}
                </GhostButton>
              </li>
            ))}
          </FadeIn>
        </div>
      </div>
      <footer className="mt-foot">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  );
}

export default function Sections() {
  // a deep link (#work, …) points at content that wasn't there on first
  // render; scroll to it once it is
  useEffect(() => {
    const {hash} = window.location;
    if (hash.length > 1) document.querySelector(hash)?.scrollIntoView();
  }, []);
  return (
    <>
      <Marquee />
      <About />
      <Skills />
      <Work />
      <Proof />
      <Contact />
    </>
  );
}
