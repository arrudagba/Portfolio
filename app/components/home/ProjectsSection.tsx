"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { featuredProjects } from "./projectsData";
import ProjectCard from "./ProjectCard";

export default function ProjectsSection() {
  const t = useTranslations('Projects');

  return (
    <section
      className="relative py-12 overflow-hidden"
      id="projects"
      style={{ backgroundColor: 'hsl(var(--background))' }}
    >
      {/* Content Container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10 sm:mb-14"
          >
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3"
              style={{ color: "hsl(var(--text))" }}
            >
              {t('titleSelected')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--primary-dark))] to-[hsl(var(--accent))]">{t('titleAccent')}</span>
            </h2>
            <p
              className="max-w-2xl mx-auto text-base sm:text-lg text-pretty"
              style={{ color: "hsl(var(--text-secondary))" }}
            >
              {t('subtitle')}
            </p>
          </motion.div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {featuredProjects.map((project, index) => (
              // Below the fold on the landing page: no priority, h3 under the section's h2.
              <ProjectCard key={project.key} project={project} index={index} headingLevel={3} />
            ))}
          </div>

          {/* View More Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-center mt-10 sm:mt-14"
          >
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full font-medium transition-transform duration-300 hover:scale-105"
              style={{
                background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))',
                color: 'hsl(var(--on-primary))',
              }}
            >
              {t('viewMore')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
