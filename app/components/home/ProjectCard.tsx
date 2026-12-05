"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ExternalLink, Github } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Project } from "./projectsData";

// Roughly what fits in the two clamped lines of the card. Below this the toggle
// would do nothing, so it is not rendered at all.
const DESCRIPTION_CLAMP_CHARS = 110;

export default function ProjectCard({
  project,
  index,
  priority = false,
  headingLevel = 2,
}: {
  project: Project;
  index: number;
  /** Only for cards visible on first paint; anything else must stay lazy. */
  priority?: boolean;
  /** Keeps the outline valid: h3 under a section h2, h2 directly under the page h1. */
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations('Projects');
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const [expanded, setExpanded] = useState(false);

  const description: string = t(`items.${project.key}.description` as never);
  const isLong = description.length > DESCRIPTION_CLAMP_CHARS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group relative backdrop-blur-sm border rounded-2xl sm:rounded-3xl overflow-hidden"
      style={{
        backgroundColor: 'hsl(var(--surface))',
        borderColor: 'hsl(var(--border) / 0.5)',
      }}
    >
      {/* Background gradient on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--primary-dark) / 0.1), hsl(var(--primary) / 0.05), hsl(var(--accent) / 0.1))",
        }}
      />

      {/* Image Container - Fixed aspect ratio */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          backgroundColor: 'hsl(var(--background) / 0.5)',
          aspectRatio: '16/9',
        }}
      >
        <Image
          src={project.image}
          alt={`Screenshot of ${t(`items.${project.key}.title` as never)}`}
          fill
          priority={priority}
          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
          style={{
            borderBottom: '1px solid hsl(var(--border) / 0.5)',
          }}
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--surface))] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Content */}
      <div className="relative z-10 p-6 sm:p-8">
        {/* Title */}
        <Heading
          className="text-base sm:text-lg font-semibold mb-4 line-clamp-2 group-hover:text-[hsl(var(--primary))] transition-colors duration-300"
          style={{ color: "hsl(var(--text))" }}
        >
          {t(`items.${project.key}.title` as never)}
        </Heading>

        {/* Technology Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {project.technologies.map(({ name, icon: Icon }) => (
            <span
              key={name}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm border"
              style={{
                backgroundColor: "hsl(var(--background) / 0.6)",
                color: "hsl(var(--text-secondary))",
                borderColor: "hsl(var(--primary) / 0.3)",
              }}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {name}
            </span>
          ))}
        </div>

        {/* Description */}
        <div className="mb-6">
          <p
            className={`text-sm ${expanded ? "" : "line-clamp-2"}`}
            style={{ color: "hsl(var(--text-secondary))" }}
          >
            {description}
          </p>

          {isLong && (
            <button
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 mt-2 text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "hsl(var(--primary))" }}
            >
              {expanded ? t('readLess') : t('readMore')}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${t(`items.${project.key}.title` as never)} source code on GitHub`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-transform duration-300 hover:scale-105"
              style={{
                backgroundColor: "hsl(var(--background) / 0.6)",
                color: "hsl(var(--text))",
                borderColor: "hsl(var(--primary) / 0.5)",
              }}
            >
              <Github className="w-4 h-4" aria-hidden="true" />
              GitHub
            </a>
          )}

          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${t(`items.${project.key}.title` as never)} live demo`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-transform duration-300 hover:scale-105"
              style={{
                backgroundColor: "hsl(var(--primary))",
                color: "hsl(var(--on-primary))",
              }}
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              {t('liveDemo')}
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
