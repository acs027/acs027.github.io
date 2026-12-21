/**
 * Loading skeletons for the static web pages, rendered into app/+html.tsx.
 *
 * Until the JavaScript has loaded, the static HTML can only show the layout for a
 * window width of 0 (see hooks/useHydratedWindowDimensions.ts). These skeletons
 * are plain HTML and CSS instead: media queries give them each page's real layout
 * at every width before any JavaScript runs. They copy the spacing, sizes and
 * breakpoints of the components named next to each part, so keep them in step
 * when those components change.
 *
 * Free-standing text is drawn as bars made from the real text in the real font
 * size, so every bar has the width and line wrapping of the text that replaces it.
 * Inside a box (a card, the badge, the header) only the box is drawn; its text is
 * kept invisible so the box still gets its real size.
 */
import React from "react";

import en from "@/src/i18n/en.json";
import tr from "@/src/i18n/tr.json";
import { ART_COLUMN_BREAKPOINTS, ARTWORKS, artColumns } from "@/data/artworks";

type Dictionary = Record<string, unknown>;

function lookup(dictionary: Dictionary, key: string): string {
  const value = key.split(".").reduce<any>((node, part) => node?.[part], dictionary);
  return typeof value === "string" ? value : "";
}

// The text of a translation key as a bar, in both languages. The CSS shows the
// one matching the visitor's language.
function Bar({ k, text }: { k?: string; text?: string }) {
  if (text !== undefined) return <span className="sk-bar">{text}</span>;
  const english = lookup(en, k!);
  const turkish = lookup(tr, k!) || english;
  return (
    <>
      <span className="sk-bar sk-en">{english}</span>
      <span className="sk-bar sk-tr">{turkish}</span>
    </>
  );
}

// components/about/AboutMe.tsx (with components/social/SocialView.tsx)
function AboutMe({ textKey, showBio }: { textKey: string; showBio: boolean }) {
  return (
    <div className="sk-about">
      <div className="sk-about-wrap">
        <div className={showBio ? "sk-about-intro" : "sk-about-intro sk-centered"}>
          <div className="sk-badge">
            <div className="sk-t sk-badge-text">
              <Bar k={`${textKey}.badge`} />
            </div>
          </div>
          <div className="sk-t sk-hero">
            <Bar k={`${textKey}.title_hi`} /> <span className="sk-wave" />
          </div>
          <div className="sk-t sk-hero sk-hero-name">
            <Bar k={`${textKey}.title_name`} />
          </div>
          <div className="sk-social">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="sk-social-icon" />
            ))}
          </div>
        </div>
        {showBio && (
          <div className="sk-about-story">
            <div className="sk-glass">
              <div className="sk-t sk-paragraph">
                <Bar k={`${textKey}.paragraph`} />
              </div>
              <div className="sk-stats">
                <div className="sk-stat">
                  <div className="sk-t sk-stat-label">
                    <Bar k={`${textKey}.background_label`} />
                  </div>
                  <div className="sk-t sk-stat-value">
                    <Bar k={`${textKey}.background_value`} />
                  </div>
                </div>
                <div className="sk-stat sk-stat-second">
                  <div className="sk-t sk-stat-label">
                    <Bar k={`${textKey}.focus_label`} />
                  </div>
                  <div className="sk-t sk-stat-value">
                    <Bar k={`${textKey}.focus_value`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// app/index.tsx
function HomeSkeleton() {
  // The same cards, in the same order, as AREAS in app/index.tsx.
  const areas = Object.keys(en.landing.areas);
  return (
    <div className="sk-page sk-home">
      <div className="sk-home-content">
        <AboutMe textKey="landing.aboutMe" showBio={false} />
        {areas.map((area) => (
          <div key={area} className="sk-area-card">
            <div className="sk-area-text">
              <div className="sk-t sk-area-title">
                <Bar k={`landing.areas.${area}.title`} />
              </div>
              <div className="sk-t sk-area-description">
                <Bar k={`landing.areas.${area}.description`} />
              </div>
            </div>
            <div className="sk-chevron" />
          </div>
        ))}
      </div>
    </div>
  );
}

// app/ios/index.tsx, with components/header/HeaderNavBar.tsx and
// components/project/Projects.tsx
function IosSkeleton() {
  const tabs = ["about", "projects", "contributions", "skills", "contact"];
  return (
    <div className="sk-page sk-ios">
      <div className="sk-header">
        <div className="sk-header-bar">
          <div className="sk-t sk-logo">
            <Bar k="navbar.logo" />
          </div>
          <div className="sk-nav">
            {tabs.map((tab) => (
              <div key={tab} className="sk-nav-item">
                <div className="sk-t sk-nav-text">
                  <Bar k={`navbar.tabs.${tab}`} />
                </div>
              </div>
            ))}
          </div>
          <div className="sk-header-tools">
            <div className="sk-lang" />
            <div className="sk-menu" />
          </div>
        </div>
      </div>
      <div className="sk-ios-content">
        <div className="sk-section">
          <AboutMe textKey="aboutMe" showBio />
        </div>
        <div className="sk-section">
          <div className="sk-projects">
            <div className="sk-projects-header">
              <div className="sk-t sk-projects-label">
                <Bar text="FEATURED WORK" />
              </div>
              <div className="sk-t sk-projects-title">
                <Bar k="projects.title" />
              </div>
            </div>
            <div className="sk-project-card" />
          </div>
        </div>
      </div>
    </div>
  );
}

// app/art.tsx: one grid per column count, with each painting's real proportions.
function ArtSkeleton() {
  return (
    <div className="sk-page sk-art">
      {ART_COLUMN_BREAKPOINTS.map(({ columns: count }) => (
        <div key={count} className={`sk-art-grid sk-art-${count}`}>
          {artColumns(count).map((column, c) => (
            <div key={c} className="sk-art-column">
              {column.map((index) => (
                <div
                  key={index}
                  className="sk-art-tile"
                  style={{ aspectRatio: `${ARTWORKS[index].width} / ${ARTWORKS[index].height}` }}
                />
              ))}
            </div>
          ))}
        </div>
      ))}
      <div className="sk-art-back" />
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="sk" aria-hidden="true">
      <HomeSkeleton />
      <IosSkeleton />
      <ArtSkeleton />
    </div>
  );
}
