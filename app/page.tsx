import dynamic from "next/dynamic";
import Header from "./components/home/Header";
import HeroSection from "./components/home/HeroSection";
import AboutSection from "./components/home/about/AboutSection";

const SkillsSection = dynamic(() => import("./components/home/SkillsSection"));
const ProjectsSection = dynamic(() => import("./components/home/ProjectsSection"));
const FAQSection = dynamic(() => import("./components/home/FAQSection"));
const CTASection = dynamic(() => import("./components/home/CTASection"));
const Footer = dynamic(() => import("./components/home/Footer"));

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
