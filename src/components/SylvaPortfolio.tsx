"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const BACKDROP_STYLE_ID = "nishant-sylva-backdrop";
const BACKDROP_SRC = "/landing-pages/inner-green-3d.html?backdrop";

// Search crawlers draw WebGL on the CPU, where this scene takes over 25 s and Google's live test of the
// home page gives up. Without a real GPU, skip it and keep the plain dark background.
// Matched by name because Chrome does not honour failIfMajorPerformanceCaveat for SwiftShader.
function hasGpu() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

export function SylvaPortfolio() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  const prepareBackdrop = useCallback(() => {
    const frame = frameRef.current;
    const document = frame?.contentDocument;
    if (!frame?.getAttribute("src") || !document?.head) return;

    let style = document.getElementById(BACKDROP_STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = BACKDROP_STYLE_ID;
      style.textContent = `
        html, body, .hero { width: 100% !important; height: 100% !important; min-height: 100% !important; overflow: hidden !important; }
        .hero > *:not(#scene) { visibility: hidden !important; pointer-events: none !important; }
        #scene { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; transform: none !important; }
      `;
      document.head.appendChild(style);
    }

    frame.contentWindow?.requestAnimationFrame(() => {
      frame.contentWindow?.dispatchEvent(new Event("resize"));
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (frameRef.current && hasGpu()) frameRef.current.src = BACKDROP_SRC;
  }, []);

  useEffect(() => {
    const forwardPointer = (event: PointerEvent) => {
      const view = frameRef.current?.contentWindow;
      if (!view) return;
      view.dispatchEvent(new PointerEvent("pointermove", {
        clientX: event.clientX,
        clientY: event.clientY,
        pointerType: event.pointerType,
      }));
    };

    window.addEventListener("pointermove", forwardPointer, { passive: true });
    return () => window.removeEventListener("pointermove", forwardPointer);
  }, []);

  return (
    <div className="sylva-backdrop" data-state={ready ? "ready" : "loading"} aria-hidden="true">
      <iframe
        ref={frameRef}
        title="Living moss landscape"
        sandbox="allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts"
        loading="eager"
        onLoad={prepareBackdrop}
        tabIndex={-1}
      />
    </div>
  );
}
