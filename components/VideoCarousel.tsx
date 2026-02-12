import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/all";
import { useEffect, useRef, useState } from "react";

import { highlightsSlides } from "../constants"; // ✅ Fixed typo: hightlightsSlides → highlightsSlides
import { pauseImg, playImg, replayImg } from "../utils";
import { log } from "console";
import { logDisallowedDynamicError } from "next/dist/server/app-render/dynamic-rendering";

gsap.registerPlugin(ScrollTrigger); // ✅ Moved after imports, cleaner ordering

// ✅ Extracted magic numbers as named constants
const BREAKPOINTS = { mobile: 760, tablet: 1200 };
const PROGRESS_DOT_SIZE = "12px";
const getProgressWidth = () =>
  window.innerWidth < BREAKPOINTS.mobile
    ? "10vw"
    : window.innerWidth < BREAKPOINTS.tablet
    ? "10vw"
    : "4vw";

const VideoCarousel = () => {
  const videoRef = useRef<HTMLVideoElement[]>([]);
  const videoSpanRef = useRef<HTMLSpanElement[]>([]);
  const videoDivRef = useRef<HTMLSpanElement[]>([]);

  const [video, setVideo] = useState({
    isEnd: false,
    startPlay: false,
    videoId: 0,
    isLastVideo: false,
    isPlaying: false,
  });

  const [loadedData, setLoadedData] = useState<Event[]>([]);
  const { isEnd, isLastVideo, startPlay, videoId, isPlaying } = video;

  useGSAP(() => {
    // Slider animation to move the video out of the screen and bring the next video in
    gsap.to(".slider", {
      transform: `translateX(${-100 * videoId}%)`,
      duration: 2,
      ease: "power2.inOut",
    });

    // Video animation to play the video when it is in the view
    gsap.to(".video", {
      scrollTrigger: {
        trigger: "#video",
        toggleActions: "restart none none none",
      },
      onComplete: () => {
        setVideo((prev) => ({
          // ✅ Renamed pre → prev (conventional)
          ...prev,
          startPlay: true,
          isPlaying: true,
        }));
      },
    });
  }, [isEnd, videoId]);

  useEffect(() => {
    let currentProgress = 0;
    const span = videoSpanRef.current;

    if (span[videoId]) {
      const anim = gsap.to(span[videoId], {
        onUpdate: () => {
          const progress = Math.ceil(anim.progress() * 100);

          if (progress !== currentProgress) {
            // ✅ Cache innerWidth once per update, not twice
            const progressWidth = getProgressWidth();

            // ✅ Strict equality
            currentProgress = progress;

            gsap.to(videoDivRef.current[videoId], { width: progressWidth });
            gsap.to(span[videoId], {
              width: `${currentProgress}%`,
              backgroundColor: "white",
            });
          }
        },

        // When the video ends, reset the progress dot and color
        onComplete: () => {
          if (isPlaying) {
            gsap.to(videoDivRef.current[videoId], { width: PROGRESS_DOT_SIZE }); // ✅ Named constant
            gsap.to(span[videoId], { backgroundColor: "#afafaf" });
          }
        },
      });

      if (videoId === 0) {
        // ✅ Strict equality
        anim.restart();
      }

      const animUpdate = () => {
        anim.progress(
          videoRef.current[videoId].currentTime /
            highlightsSlides[videoId].videoDuration // ✅ Fixed typo
        );
      };

      if (isPlaying) {
        gsap.ticker.add(animUpdate);
      } else {
        gsap.ticker.remove(animUpdate);
      }

      // ✅ Always clean up ticker on unmount or dep change to prevent memory leaks
      return () => gsap.ticker.remove(animUpdate);
    }
  }, [videoId, startPlay, isPlaying]); // ✅ Added missing isPlaying dependency

  useEffect(() => {
    if (loadedData.length === highlightsSlides.length) {
      // ✅ Fixed typo
      if (!isPlaying) {
        videoRef.current[videoId].pause();
      } else {
        startPlay && videoRef.current[videoId].play();
      }
    }
  }, [startPlay, videoId, isPlaying, loadedData]);

  const handleProcess = (type: string, i?: number) => {
    switch (type) {
      case "video-end":
        setVideo((prev) => ({ ...prev, isEnd: true, videoId: i! + 1 })); // ✅ prev
        break;

      case "video-last":
        setVideo((prev) => ({ ...prev, isLastVideo: true }));
        break;

      case "video-reset":
        setVideo((prev) => ({ ...prev, videoId: 0, isLastVideo: false }));
        break;

      // ✅ Collapsed duplicate pause/play cases — both just toggle isPlaying
      case "pause":
      case "play":
        setVideo((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
        break;

      default:
        return video;
    }
  };

  const handleLoadedMetaData = (i: number, e: Event) =>
    setLoadedData((prev) => [...prev, e]); // ✅ prev

  return (
    <>
      <div className="flex items-center">
        {highlightsSlides.map(
          (
            list,
            i // ✅ Fixed typo
          ) => (
            <div key={list.id} id="slider" className="slider sm:pr-20 pr-10">
              <div className="video-carousel_container">
                <div className="w-full h-full flex-center rounded-3xl overflow-hidden bg-black">
                  <video
                    id="video"
                    playsInline={true}
                    className={`${
                      list.id === 2 && "translate-x-44"
                    } pointer-events-none video`}
                    preload="auto"
                    muted
                    ref={(el) => (videoRef.current[i] = el!)}
                    onEnded={() =>
                      // ✅ Use array length instead of hardcoded index 3
                      i !== highlightsSlides.length - 1
                        ? handleProcess("video-end", i)
                        : handleProcess("video-last")
                    }
                    onPlay={
                      () => setVideo((prev) => ({ ...prev, isPlaying: true })) // ✅ prev
                    }
                    onLoadedMetadata={(e) =>
                      handleLoadedMetaData(i, e as unknown as Event)
                    }
                  >
                    <source src={list.video} type="video/mp4" />
                  </video>
                </div>

                <div className="absolute top-12 left-[5%] z-10">
                  {list.textLists.map((text, i) => (
                    <p key={i} className="md:text-2xl text-xl font-medium">
                      {text}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )
        )}
      </div>

      <div className="relative flex-center mt-10">
        <div className="flex-center py-5 px-7 bg-zinc-800 backdrop-blur rounded-full">
          {highlightsSlides.map(
            (
              _,
              i // ✅ Fixed typo
            ) => (
              <span
                key={i}
                className="mx-2 w-3 h-3 bg-gray-400 rounded-full relative cursor-pointer"
                ref={(el) => el && (videoDivRef.current[i] = el)}
              >
                <span
                  className="absolute h-full w-0 rounded-full bg-white"
                  ref={(el) => el && (videoSpanRef.current[i] = el)}
                />
              </span>
            )
          )}
        </div>

        {/* ✅ Moved onClick to <button> instead of <img> for accessibility */}
        <button
          className="control-btn"
          onClick={
            isLastVideo
              ? () => handleProcess("video-reset")
              : !isPlaying
              ? () => handleProcess("play")
              : () => handleProcess("pause")
          }
        >
          <img
            src={isLastVideo ? replayImg : !isPlaying ? playImg : pauseImg}
            alt={isLastVideo ? "replay" : !isPlaying ? "play" : "pause"}
          />
        </button>
      </div>
    </>
  );
};

export default VideoCarousel;
