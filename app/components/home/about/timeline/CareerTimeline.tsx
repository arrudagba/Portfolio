"use client";

import { useState } from "react";
import Image from "next/image";
import { Globe } from "lucide-react";
import { useTranslations } from "next-intl";

type TimelineItem = {
  company: string;
  role: string;
  period: string;
  logo: string;
  link: string;
  bullets?: string[];
  projects?: { name: string; url: string }[];
};

export default function CareerTimeline() {
  const [tab, setTab] = useState<"work" | "education">("work");
  const t = useTranslations('Timeline');

  const workData: TimelineItem[] = [
    {
      company: "PUC-Rio",
      role: t("monitorRole"),
      period: t("monitorPeriod"),
      logo: "/assets/education/puc_logo.png",
      link: "https://www.puc-rio.br/",
      bullets: t.raw("monitorBullets"),
    },
    {
      company: "Vizo.dev",
      role: t("vizoRole"),
      period: t("vizoPeriod"),
      logo: "/assets/work/vizo_logo.png",
      link: "https://www.vizo.dev",
      bullets: t.raw("vizoBullets"),
    },
    {
      company: "Freelance Path",
      role: t("freelanceRole"),
      period: t("freelancePeriod"),
      logo: "/assets/work/my_logo.png",
      link: "",
      bullets: t.raw("freelanceBullets"),
      projects: [
        { name: "Duxton", url: "https://duxton.com.br" },
        { name: "Arethusa", url: "https://arethusa.com.br" },
        { name: "CASCO Website", url: "https://casco.inf.puc-rio.br" },
        { name: "Dropaí", url: "https://dropai-smh.com.br" },
      ],
    },
  ];

  const educationData: TimelineItem[] = [
    {
      company: "Pontifícia Universidade Católica do Rio de Janeiro (PUC-Rio)",
      role: t("pucRole"),
      period: t("pucPeriod"),
      logo: "/assets/education/puc_logo.png",
      link: "https://www.puc-rio.br/",
      bullets: t.raw("pucBullets"),
    },
  ];

  const data = tab === "work" ? workData : educationData;

  return (
    <div className="w-full">
      {/* Switcher */}
      <div
        className="grid grid-cols-2 rounded-lg p-1 mb-6"
        style={{
          background: "hsl(var(--surface))",
        }}
      >
        {(["work", "education"] as const).map((tabType) => {
          const active = tab === tabType;
          return (
            <button
              key={tabType}
              onClick={() => setTab(tabType)}
              aria-pressed={active}
              className="py-2 rounded-md text-sm font-medium transition-colors"
              style={{
                background: active ? "hsl(var(--background))" : "transparent",
                color: active
                  ? "hsl(var(--text))"
                  : "hsl(var(--text-secondary))",
              }}
            >
              {t(tabType === "work" ? "workTab" : "educationTab")}
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div
        className="rounded-2xl border shadow-sm"
        style={{
          background: "hsl(var(--surface))",
          borderColor: "hsl(var(--border))",
        }}
      >
        <ul
          className="relative ml-6 border-l py-6"
          style={{ borderColor: "hsl(var(--text))" }}
        >
          {data.map((item, i) => (
            <li key={i} className="relative ml-8 py-6">
              {/* Logo — a link only when there is somewhere to go */}
              {(() => {
                const logo = (
                  <Image
                    src={item.logo}
                    alt={item.company}
                    width={32}
                    height={32}
                    // Fixed box: the logos aren't square, object-contain fits them inside it.
                    className="w-8 h-8 object-contain"
                  />
                );
                const className =
                  "absolute -left-14 top-6 w-12 h-12 rounded-full flex items-center justify-center border";
                const style = {
                  background: "hsl(var(--background))",
                  borderColor: "hsl(var(--border))",
                };
                return item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className={className} style={style}>
                    {logo}
                  </a>
                ) : (
                  <div className={className} style={style}>
                    {logo}
                  </div>
                );
              })()}

              {/* Content */}
              <div className="space-y-2">
                <time
                  className="text-xs"
                  style={{ color: "hsl(var(--text-secondary))" }}
                >
                  {item.period}
                </time>

                <h3
                  className="font-semibold text-lg"
                  style={{ color: "hsl(var(--text))" }}
                >
                  {item.company}
                </h3>

                <p
                  className="text-sm"
                  style={{ color: "hsl(var(--text-secondary))" }}
                >
                  {item.role}
                </p>

                {item.bullets && (
                  <ul className="ml-5 list-disc space-y-1">
                    {item.bullets.map((b, j) => (
                      <li
                        key={j}
                        className="text-sm sm:text-base leading-relaxed"
                        style={{ color: "hsl(var(--text-secondary))" }}
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                {item.projects && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {item.projects.map((p, j) => (
                      <a
                        key={j}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium transition-opacity hover:opacity-80"
                        style={{
                          background: "hsl(var(--primary))",
                          color: "hsl(var(--on-primary))",
                        }}
                      >
                        <Globe className="w-3 h-3" aria-hidden="true" />
                        {p.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
