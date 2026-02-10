"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { heroVideo, smallHeroVideo } from "@/utils";
import { useEffect, useState } from "react";

const Hero = () => {
  const [videoSrc, setVideoSrc] = useState(
    window.innerWidth < 760 ? smallHeroVideo : heroVideo
  );

  useEffect(() => {
    const updateVideo = () => {
      setVideoSrc(window.innerWidth < 760 ? smallHeroVideo : heroVideo);
    };

    // run once on mount
    updateVideo();

    // listen for resize
    window.addEventListener("resize", updateVideo);

    return () => {
      window.removeEventListener("resize", updateVideo);
    };
  }, []);

  useGSAP(() => {
    gsap.to(".hero-title", {
      delay: 2,
      opacity: 1,
      y: 0,
      ease: "power1.inOut",
    });
    gsap.to("#cta", {
      delay: 2,
      opacity: 1,
      y: -50,
      ease: "power1.inOut",
    });
  }, []);

  return (
    <section className="w-full nav-height bg-black relative">
      <div className="h-5/6 w-full flex-center flex-col">
        <p className="hero-title">iPhone 15 Pro</p>

        <div className="md:w-10/12 w-9/12">
          <video
            src={videoSrc}
            autoPlay
            muted
            playsInline={true}
            className="w-full h-full object-cover pointer-events-none"
            key={videoSrc}
          />
        </div>
      </div>
      <div
        id="cta"
        className="flex flex-col items-center opacity-0 translate-y-20"
      >
        <a href="#highlights" className="btn">
          Buy Now
        </a>
        <p className="font-normal text-xl">From $199/month or $999</p>
      </div>
    </section>
  );
};

export default Hero;
