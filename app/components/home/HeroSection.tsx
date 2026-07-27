"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Briefcase } from "lucide-react";
import { FaMastodon } from "react-icons/fa";
import { useTheme } from "@/app/context/ThemeContext";
import CountUp from "react-countup";
import dynamic from 'next/dynamic';
import scrolldownAnimation from "../../../public/scrolldown.json";
import { useTranslations } from "next-intl";

const Scene3D = dynamic(() => import("../3d/Scene3D"), {
  ssr: false,
  loading: () => <div className="w-[300px] h-[300px] rounded-full bg-transparent" />,
});

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });


function Stat({ value, label, suffix = "", start }: { value: number; label: string; suffix?: string; start: boolean }) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-3 min-w-0">
      <span
        className="text-3xl sm:text-4xl md:text-5xl font-extrabold"
        style={{ fontFamily: "JetBrains Mono, monospace" }}
      >
        {start ? <CountUp end={value} duration={4} suffix={suffix} /> : <span>0{suffix}</span>}
      </span>
      <span className="text-sm text-gray-400 text-left leading-tight max-w-[100px]">{label}</span>
    </div>
  );
}


import { useLoading } from "@/app/context/LoadingContext";

export default function HeroSection() {
  const [isTimelineHovered, setIsTimelineHovered] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const { setIsLoading, showContent } = useLoading();

  useEffect(() => {
    // Only load 3D scene on desktop devices
    const checkIsDesktop = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);

      // If mobile, we aren't loading the 3D model, so we can dismiss the loader
      if (!desktop) {
        setTimeout(() => setIsLoading(false), 1000);
      }
    };

    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop);

    return () => window.removeEventListener('resize', checkIsDesktop);
  }, [setIsLoading]);

  const { theme } = useTheme();
  const t = useTranslations('Hero');
  // Color variables
  const titleColor = theme === 'light' ? 'hsl(var(--title))' : 'hsl(var(--text))';
  const specialColor = 'hsl(var(--primary))';
  const buttonBg = theme === 'light' ? '#83C5D8' : '#47D7FF';
  const buttonText = theme === 'light' ? '#000' : 'hsl(var(--background))';
  const linkColor = theme === 'light' ? '#83C5D8' : '#47D7FF';
  const textColor = 'hsl(var(--text))';
  const textSecondary = 'hsl(var(--text-secondary))';
  const bg = 'hsl(var(--background))';

  return (
    <section className="relative overflow-x-clip" style={{ backgroundColor: 'hsl(var(--background))', color: textColor }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto pt-32 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* LEFT */}
            <motion.div
              data-reveal
              initial={{ opacity: 0, x: -40 }}
              animate={showContent ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >

              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span style={{ color: textColor }}>{t('hello')}</span>
                <span
                  className="bg-gradient-to-r text-transparent bg-clip-text"
                  style={{
                    backgroundImage: theme === 'light'
                      ? 'linear-gradient(90deg, #83C5D8, #83C5D8)'
                      : 'linear-gradient(90deg, #47D7FF, #20B8E8, #0EA5D0)'
                  }}
                >
                  Gabriel Arruda
                </span>
              </h1>

              <p className="max-w-xl leading-relaxed" style={{ color: textSecondary }}>
                {t('description')}<span className="font-semibold" style={{ color: specialColor }}>{t('fullstack')}</span>{t('and')}<span className="font-semibold" style={{ color: specialColor }}>{t('appsec')}</span>.
              </p>

              {/* CTA + SOCIAL */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-4">

                <motion.a
                  href="#about"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onHoverStart={() => setIsTimelineHovered(true)}
                  onHoverEnd={() => setIsTimelineHovered(false)}
                  className="px-6 py-3 rounded-full font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
                  style={{ backgroundColor: buttonBg, color: bg }}
                >
                  <motion.div
                    animate={isTimelineHovered ? {
                      rotate: [-5, 5, -5, 5, 0],
                    } : {
                      rotate: 0
                    }}
                    transition={{
                      duration: 0.5,
                      ease: "easeInOut"
                    }}
                  >
                    <Briefcase className="w-4 h-4" />
                  </motion.div>
                  {t('timeline')}
                </motion.a>


                <div className="flex gap-3">
                  <motion.a
                    href="https://github.com/arrudagba"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Gabriel Arruda's GitHub profile"
                    whileTap={{ scale: 0.95 }}
                    className="group w-11 h-11 rounded-full border flex items-center justify-center transition-colors bg-[hsl(var(--surface))] border-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--primary))] hover:border-[hsl(var(--primary))]"
                  >
                    <Github className="w-5 h-5 transition-colors text-[hsl(var(--primary))] group-hover:text-[hsl(var(--background))]" />
                  </motion.a>
                  <motion.a
                    href="https://www.linkedin.com/in/arrudagba/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Gabriel Arruda's LinkedIn profile"
                    whileTap={{ scale: 0.95 }}
                    className="group w-11 h-11 rounded-full border flex items-center justify-center transition-colors bg-[hsl(var(--surface))] border-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--primary))] hover:border-[hsl(var(--primary))]"
                  >
                    <Linkedin className="w-5 h-5 transition-colors text-[hsl(var(--primary))] group-hover:text-[hsl(var(--background))]" />
                  </motion.a>
                  <motion.a
                    href="mailto:arrudagbadev@gmail.com"
                    aria-label="Send email to Gabriel Arruda"
                    whileTap={{ scale: 0.95 }}
                    className="group w-11 h-11 rounded-full border flex items-center justify-center transition-colors bg-[hsl(var(--surface))] border-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--primary))] hover:border-[hsl(var(--primary))]"
                  >
                    <Mail className="w-5 h-5 transition-colors text-[hsl(var(--primary))] group-hover:text-[hsl(var(--background))]" />
                  </motion.a>
                  <motion.a
                    href="https://mastodon.social/@arrudagba"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Gabriel Arruda on Mastodon"
                    whileTap={{ scale: 0.95 }}
                    className="group w-11 h-11 rounded-full border flex items-center justify-center transition-colors bg-[hsl(var(--surface))] border-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--primary))] hover:border-[hsl(var(--primary))]"
                  >
                    <FaMastodon className="w-5 h-5 transition-colors text-[hsl(var(--primary))] group-hover:text-[hsl(var(--background))]" />
                  </motion.a>
                </div>
              </div>
            </motion.div>

            {/* RIGHT */}
            <motion.div
              data-reveal
              initial={{ opacity: 0, x: 40 }}
              animate={showContent ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:flex flex-col items-center justify-center relative"
            >
              <div className="relative md:h-[350px] md:w-[350px] w-[300px] h-[300px] flex items-center justify-center">
                {/* SVG Animation Circle - positioned around the 3D */}
                <svg
                  className="absolute inset-0 w-full h-full animate-spin-slow pointer-events-none"
                  fill="transparent"
                  viewBox="0 0 506 506"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      {theme === 'light' ? (
                        <>
                          <stop offset="0%" stopColor="#83C5D8"></stop>
                          <stop offset="100%" stopColor="#83C5D8"></stop>
                        </>
                      ) : (
                        <>
                          <stop offset="0%" stopColor="#47D7FF"></stop>
                          <stop offset="100%" stopColor="#20B8E8"></stop>
                        </>
                      )}
                    </linearGradient>
                  </defs>
                  <circle
                    cx="253"
                    cy="253"
                    r="240"
                    stroke="url(#circleGradient)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-dash"
                  />
                </svg>

                {/* 3D Model - centered */}
                <div className="relative z-10">
                  {isDesktop && <Scene3D />}
                </div>
              </div>

              {/* Scroll Indicator */}
              <div className="flex flex-col items-center gap-0 mt-8">
                <span
                  className="text-sm font-medium -mt-2 pb-1"
                  style={{
                    color: theme === 'light' ? linkColor : specialColor
                  }}
                >
                  {t('scrollDown')}
                </span>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.5 }}
                  className="w-5 h-5"
                >
                  <Lottie animationData={scrolldownAnimation} loop={true} />
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* STATS */}
          <motion.div
            data-reveal
            initial={{ opacity: 0, y: 40 }}
            animate={showContent ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-8 lg:gap-12 mt-[50px]"
          >
            <Stat value={2} suffix="+" label={t('stats.years')} start={showContent} />
            <Stat value={7} label={t('stats.projects')} start={showContent} />
            <Stat value={20} suffix="+" label={t('stats.skills')} start={showContent} />
            <Stat value={100} suffix="%" label={t('stats.satisfaction')} start={showContent} />
          </motion.div>
        </div>
      </div>
    </section>

  );
}
