import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Achievements from "@/components/Achievements";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative z-10 overflow-x-clip">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Experience />
        <Skills />
        <Projects />
        <Achievements />
      </main>
      <Footer />
    </div>
  );
}
