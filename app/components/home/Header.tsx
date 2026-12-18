"use client";

import { useState, useEffect, useRef, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/app/context/ThemeContext";
import { useLoading } from "@/app/context/LoadingContext";
import { useTranslations, useLocale } from "next-intl";
import { setUserLocale } from "@/src/i18n/locale";

const navItems = [
  { href: "/", key: "home", hash: "/" },
  { href: "#about", key: "about", hash: "#about" },
  { href: "#skills", key: "skills", hash: "#skills" },
  { href: "#projects", key: "projects", hash: "#projects" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('/');
  const isManualNavigationRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isClickAnimation, setIsClickAnimation] = useState(false);

  const t = useTranslations('Header');
  const locale = useLocale();
  // Each page mounts its own Header. A layoutId shared across mounts makes the
  // new page's underline animate from where the old page measured it (in page
  // coordinates, before Next scrolled to the top), so it flies down the page
  // and back. Scoping the id to this instance keeps the slide between items
  // and drops the hand-off between pages.
  const underlineId = useId();
  const resumeHref = locale === "en" ? "/gabriel_arruda_cv.pdf" : "/gabriel_arruda_curriculo.pdf";
  const { showContent } = useLoading();

  const handleLanguageSwitch = async () => {
    const nextLocale = locale === "en" ? "pt-BR" : "en";
    await setUserLocale(nextLocale);
    router.refresh(); // Refresh the current page to apply the new locale
  };

  // Smooth scroll handler
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (!element) {
        // Section lives on the landing page (e.g. we're on /projects) — go there
        setMobileMenuOpen(false);
        router.push(`/${href}`);
        return;
      }
      if (element) {
        const headerOffset = 100;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        // Limpar timeout anterior se existir
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }

        // Ativar animação rápida de clique
        setIsClickAnimation(true);
        setTimeout(() => setIsClickAnimation(false), 400);

        // Desabilitar scroll spy e definir seção imediatamente
        isManualNavigationRef.current = true;
        setActiveSection(href);

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        setMobileMenuOpen(false);
      }
    } else if (href === '/') {
      e.preventDefault();

      if (pathname !== '/') {
        setMobileMenuOpen(false);
        router.push('/');
        return;
      }

      // Limpar timeout anterior se existir
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // Ativar animação rápida de clique
      setIsClickAnimation(true);
      setTimeout(() => setIsClickAnimation(false), 400);

      isManualNavigationRef.current = true;
      setActiveSection('/');

      window.scrollTo({ top: 0, behavior: 'smooth' });

      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash || '/';
      setActiveSection(hash === '' ? '/' : hash);
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (pathname) {
      setActiveSection(pathname);
    }
  }, [pathname]);

  useEffect(() => {
    let lastScrollTime = Date.now();
    let ticking = false;

    const update = () => {
      ticking = false;
      setScrolled(window.scrollY > 50);

      // Atualizar o tempo do último scroll
      lastScrollTime = Date.now();

      // Não executar scroll spy durante navegação manual
      if (isManualNavigationRef.current) {
        // Limpar timeout anterior
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }

        // Detectar quando o scroll parou completamente
        scrollTimeoutRef.current = setTimeout(() => {
          const timeSinceLastScroll = Date.now() - lastScrollTime;
          // Se passou 50ms sem novo scroll, considerar que parou
          if (timeSinceLastScroll >= 50) {
            isManualNavigationRef.current = false;
          }
        }, 50);
        return;
      }

      // Scroll spy - detectar seção ativa
      const sections = ['about', 'skills', 'projects'];
      const scrollPosition = window.scrollY + 150;

      // Se estiver no topo, marcar Home como ativo
      if (window.scrollY < 200) {
        setActiveSection('/');
        return;
      }

      // Seção ativa = a última cujo topo já passou. Assim o indicador não fica
      // preso numa seção antiga ao pular rápido ou ao chegar no FAQ/CTA/rodapé.
      let current: string | null = null;
      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element && scrollPosition >= element.offsetTop) {
          current = `#${sectionId}`;
        }
      }
      if (current) setActiveSection(current);
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [mobileMenuOpen]);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <motion.header
        data-reveal
        initial={{ y: -100 }}
        animate={showContent ? { y: 0 } : { y: -100 }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <nav
              className={`transition-[background-color,box-shadow,backdrop-filter] duration-300 rounded-t-none rounded-b-2xl ${scrolled
                  ? 'backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.3)]'
                  : 'shadow-[0_2px_8px_rgba(0,0,0,0.2)]'
                }`}
              style={{
                backgroundColor: scrolled
                  ? 'hsl(var(--surface) / 0.9)'
                  : 'hsl(var(--surface))'
              }}
            >
              <div className="px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center" aria-label="Gabriel Arruda — home">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny theme-swapped SVG */}
                  <img
                    src={theme === 'dark' ? '/logo-bright.svg' : '/logo-dark.svg'}
                    alt="GA Logo"
                    width={63}
                    height={40}
                    className="h-10 w-auto"
                  />
                </Link>

                {/* Navigation Links - Desktop */}
                <div className="hidden md:flex items-center gap-8">
                  {navItems.map((item) => (
                    <Link
                      key={item.hash}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className={`relative transition-colors font-medium pb-1 ${activeSection === item.hash
                          ? 'text-transparent bg-clip-text'
                          : 'hover:text-[hsl(var(--primary))]'
                        }`}
                      style={{
                        color: activeSection === item.hash ? undefined : 'hsl(var(--text-secondary))',
                        backgroundImage: activeSection === item.hash ? 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))' : undefined
                      }}
                    >
                      {t(item.key)}
                      {activeSection === item.hash && (
                        <motion.span
                          layoutId={`activeUnderline-${underlineId}`}
                          className="absolute bottom-0 left-0 right-0 h-0.5"
                          style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))' }}
                          transition={
                            isClickAnimation
                              ? { type: "tween", duration: 0.2, ease: "easeOut" }
                              : { type: "tween", duration: 0.3, ease: "easeInOut" }
                          }
                        />
                      )}
                    </Link>
                  ))}
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                  {/* Language Toggle */}
                  <button
                    onClick={handleLanguageSwitch}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-colors font-semibold text-xs hover:border-[hsl(var(--primary))]"
                    style={{
                      backgroundColor: 'hsl(var(--surface))',
                      borderColor: 'hsl(var(--text-secondary) / 0.2)',
                      color: 'hsl(var(--text))'
                    }}
                    aria-label={`${locale === "en" ? "EN" : "PT"} — switch language`}
                    title="Switch language"
                  >
                    {locale === "en" ? "EN" : "PT"}
                  </button>

                  {/* Theme Toggle */}
                  <button
                    onClick={toggleTheme}
                    className="w-10 h-10 rounded-full border flex items-center justify-center transition-colors hover:border-[hsl(var(--primary))]"
                    style={{
                      backgroundColor: 'hsl(var(--surface))',
                      borderColor: 'hsl(var(--text-secondary) / 0.2)',
                    }}
                    aria-label="Toggle theme"
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-5 h-5 text-yellow-300" aria-hidden="true" />
                    ) : (
                      <Moon className="w-5 h-5" style={{ color: 'hsl(var(--text-secondary))' }} aria-hidden="true" />
                    )}
                  </button>

                  {/* Resume Button - Desktop */}
                  <motion.a
                    href={resumeHref}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="hidden md:inline-flex px-6 py-2 rounded-full font-medium transition-colors"
                    style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))', color: 'hsl(var(--on-primary))' }}
                  >
                    {t('resume')}
                  </motion.a>

                  {/* Blog Button - Desktop */}
                  <motion.a
                    href="/blog"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-transparent hidden md:inline-flex px-6 py-2 rounded-full font-medium transition-colors border-2"
                    style={{ borderColor: 'hsl(var(--primary))', color: 'hsl(var(--text))' }}
                  >
                    {t('blog')}
                  </motion.a>

                  {/* Mobile Menu Button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden w-10 h-10 rounded-full border flex items-center justify-center transition-colors"
                    style={{
                      backgroundColor: 'hsl(var(--surface))',
                      borderColor: 'hsl(var(--text-secondary) / 0.2)',
                    }}
                    aria-label="Toggle menu"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-menu"
                  >
                    {mobileMenuOpen ? (
                      <X className="w-5 h-5" style={{ color: 'hsl(var(--text))' }} aria-hidden="true" />
                    ) : (
                      <Menu className="w-5 h-5" style={{ color: 'hsl(var(--text))' }} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Fullscreen */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } }}
            // Closing gets out of the way faster than opening.
            exit={{ x: '100%', transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0] } }}
            className="fixed inset-0 z-40 md:hidden overflow-y-auto overscroll-contain"
            style={{ backgroundColor: 'hsl(var(--background))' }}
          >
            <div className="flex flex-col h-full pt-24 px-8">
              {/* Navigation Links */}
              <nav className="flex flex-col gap-6">
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.hash}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className={`text-3xl font-semibold transition-colors ${activeSection === item.hash
                          ? 'text-transparent bg-clip-text'
                          : ''
                        }`}
                      style={{
                        color: activeSection === item.hash ? undefined : 'hsl(var(--text))',
                        backgroundImage: activeSection === item.hash ? 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))' : undefined
                      }}
                    >
                      {t(item.key)}
                      {activeSection === item.hash && (
                        <motion.span
                          layoutId={`mobileActiveUnderline-${underlineId}`}
                          className="block h-1 mt-2 w-16 rounded-full"
                          style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))' }}
                        />
                      )}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* Bottom Buttons */}
              <div className="mt-auto pb-12 flex flex-col gap-4">
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  href={resumeHref}
                  className="w-full py-4 rounded-full font-medium text-center text-lg"
                  style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-dark)))', color: 'hsl(var(--on-primary))' }}
                >
                  {t('resume')}
                </motion.a>
                <motion.a
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  href="/blog"
                  className="w-full py-4 rounded-full font-medium text-center text-lg border-2"
                  style={{ borderColor: 'hsl(var(--primary))', color: 'hsl(var(--text))' }}
                >
                  {t('blog')}
                </motion.a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}