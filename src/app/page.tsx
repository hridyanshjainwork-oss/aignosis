import Preloader from "@/components/Preloader/Preloader";
import Hero from "@/components/Hero";

export default function Home() {
  return (
    <Preloader>
      <Hero />
    </Preloader>
  );
}
