"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import Header from "../components/home/Header";
import Footer from "../components/home/Footer";
import ProjectCard from "../components/home/ProjectCard";
import { projects, allTechnologies } from "../components/home/projectsData";

export default function ProjectsView() {
  const t = useTranslations('ProjectsPage');
  const [selected, setSelected] = useState<string[]>([]);

  const toggleTech = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const filtered = useMemo(() => {
    if (selected.length === 0) return projects;
    return projects.filter((p) =>
      selected.every((name) => p.technologies.some((tech) => tech.name === name))
    );
  }, [selected]);

  return (
    <>
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="min-h-svh"
        style={{ backgroundColor: 'hsl(var(--background))', color: 'hsl(var(--text))' }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto pt-32 pb-20">

            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10 sm:mb-14"
            >
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3"
                style={{ color: "hsl(var(--text))" }}
              >
                {t('titleAll')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--primary-dark))] to-[hsl(var(--accent))]">{t('titleAccent')}</span>
              </h1>
              <p
                className="max-w-2xl mx-auto text-base sm:text-lg text-pretty"
                style={{ color: "hsl(var(--text-secondary))" }}
              >
                {t('subtitle')}
              </p>
            </motion.div>

            {/* Filters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-10 sm:mb-14"
            >
              <p
                className="text-sm font-semibold uppercase tracking-wider mb-4 text-center"
                style={{ color: 'hsl(var(--primary))' }}
              >
                {t('filterLabel')}
              </p>
              <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                <button
                  onClick={() => setSelected([])}
                  className="px-4 py-2 rounded-full text-sm font-medium border transition-[transform,background-color,color,border-color] duration-300 hover:scale-105"
                  style={
                    selected.length === 0
                      ? {
                          background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))',
                          color: 'hsl(var(--on-primary))',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'hsl(var(--surface))',
                          color: 'hsl(var(--text-secondary))',
                          borderColor: 'hsl(var(--primary) / 0.3)',
                        }
                  }
                >
                  {t('all')}
                </button>

                {allTechnologies.map(({ name, icon: Icon }) => {
                  const active = selected.includes(name);
                  return (
                    <button
                      key={name}
                      onClick={() => toggleTech(name)}
                      aria-pressed={active}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-[transform,background-color,color,border-color] duration-300 hover:scale-105"
                      style={
                        active
                          ? {
                              background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))',
                              color: 'hsl(var(--on-primary))',
                              borderColor: 'transparent',
                            }
                          : {
                              backgroundColor: 'hsl(var(--surface))',
                              color: 'hsl(var(--text-secondary))',
                              borderColor: 'hsl(var(--primary) / 0.3)',
                            }
                      }
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {name}
                    </button>
                  );
                })}

                {selected.length > 0 && (
                  <button
                    onClick={() => setSelected([])}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-[transform,background-color,color,border-color] duration-300 hover:scale-105"
                    style={{
                      backgroundColor: 'transparent',
                      color: 'hsl(var(--text))',
                      borderColor: 'hsl(var(--primary))',
                    }}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    {t('clear')}
                  </button>
                )}
              </div>
            </motion.div>

            {/* Projects Grid */}
            <AnimatePresence mode="popLayout">
              {filtered.length > 0 ? (
                <motion.div
                  key={selected.join(',')}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8"
                >
                  {filtered.map((project, index) => (
                    // The first row is on screen at load, so it is fetched eagerly.
                    <ProjectCard key={project.key} project={project} index={index} priority={index < 2} />
                  ))}
                </motion.div>
              ) : (
                <motion.p
                  key="no-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-lg py-16"
                  style={{ color: 'hsl(var(--text-secondary))' }}
                >
                  {t('noResults')}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
