import React, { useEffect, useRef, useState } from 'react';
import { Video, Camera, Radio, Sparkles, RefreshCw, ZoomIn, ZoomOut, RotateCcw, Play, SkipForward, SkipBack } from 'lucide-react';

const VIDEO_PLAYLIST = [
  {
    url: '/video_footage/Drones_surveying_flooded_region_202608211209.mp4',
    title: 'CLIP 01: FLOOD RECON SURVEY'
  },
  {
    url: '/video_footage/Drone_flying_over_flooded_village_202608211209.mp4',
    title: 'CLIP 02: VILLAGE FLYOVER'
  },
  {
    url: '/video_footage/Drone_patrolling_flooded_village_202608211208.mp4',
    title: 'CLIP 03: VILLAGE PATROL SWEEP'
  },
  {
    url: '/video_footage/Drone_surveying_flooded_village_._202608211209.mp4',
    title: 'CLIP 04: SECTOR B MONITORING'
  }
];

export default function AerialFeed({
  droneTelemetry,
  selectedIncident,
  connectionStatus
}) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1.0); // 1.0x to 4.0x

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(4.0, Number((prev + 0.5).toFixed(1))));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(1.0, Number((prev - 0.5).toFixed(1))));
  };

  const handleResetZoom = () => {
    setZoomLevel(1.0);
  };

  const handleNextVideo = () => {
    setCurrentTrackIndex(prev => (prev + 1) % VIDEO_PLAYLIST.length);
  };

  const handlePrevVideo = () => {
    setCurrentTrackIndex(prev => (prev - 1 + VIDEO_PLAYLIST.length) % VIDEO_PLAYLIST.length);
  };

  // Video Track Switching & Continuous Loop Manager
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.src = VIDEO_PLAYLIST[currentTrackIndex].url;
    video.load();
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(err => {
        console.warn('Video playback auto-retry:', err);
      });
    }
  }, [currentTrackIndex]);

  // Heartbeat check to guarantee non-stop looping video playback
  useEffect(() => {
    if (connectionStatus === 'DISCONNECTED') return;

    const heartbeat = setInterval(() => {
      const video = videoRef.current;
      if (video && video.paused) {
        video.play().catch(() => {});
      }
    }, 1000);

    return () => clearInterval(heartbeat);
  }, [connectionStatus]);

  // Main Canvas Render Loop (Real Drone Video Stream + Zoom + AI Overlays)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    const render = () => {
      time += 0.035;
      const width = canvas.width;
      const height = canvas.height;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // --- LAYER A: ZOOMED REAL DRONE FOOTAGE VIDEO STREAM ---
      ctx.save();
      // Apply Optical Zoom centered on viewport frame
      ctx.translate(width / 2, height / 2);
      ctx.scale(zoomLevel, zoomLevel);
      ctx.translate(-width / 2, -height / 2);

      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        // Render real playing drone video frame onto canvas
        ctx.drawImage(video, 0, 0, width, height);

        // Dark vignette filter for tactical mission center look
        const vignette = ctx.createRadialGradient(
          width / 2, height / 2, width * 0.3,
          width / 2, height / 2, width * 0.7
        );
        vignette.addColorStop(0, 'rgba(11, 17, 24, 0)');
        vignette.addColorStop(1, 'rgba(11, 17, 24, 0.35)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Fallback texture while video loads
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#10222D');
        grad.addColorStop(1, '#0C171F');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw Active AI Detection Bounding Box INSIDE video zoom transform so target zooms in!
      if (selectedIncident && selectedIncident.boundingBox) {
        const bb = selectedIncident.boundingBox;
        const boxX = (bb.x / 100) * width;
        const boxY = (bb.y / 100) * height;
        const boxW = (bb.width / 100) * width;
        const boxH = (bb.height / 100) * height;

        const isCritical = selectedIncident.priority === 'CRITICAL';
        const boxColor = isCritical ? '#FF3B30' : '#FF9500';

        // Corner bracket bounding box
        ctx.strokeStyle = boxColor;
        ctx.lineWidth = 2.5 / zoomLevel;
        const bracketLen = 14 / zoomLevel;

        // Top-Left
        ctx.beginPath();
        ctx.moveTo(boxX, boxY + bracketLen);
        ctx.lineTo(boxX, boxY);
        ctx.lineTo(boxX + bracketLen, boxY);
        ctx.stroke();

        // Top-Right
        ctx.beginPath();
        ctx.moveTo(boxX + boxW - bracketLen, boxY);
        ctx.lineTo(boxX + boxW, boxY);
        ctx.lineTo(boxX + boxW, boxY + bracketLen);
        ctx.stroke();

        // Bottom-Left
        ctx.beginPath();
        ctx.moveTo(boxX, boxY + boxH - bracketLen);
        ctx.lineTo(boxX, boxY + boxH);
        ctx.lineTo(boxX + bracketLen, boxY + boxH);
        ctx.stroke();

        // Bottom-Right
        ctx.beginPath();
        ctx.moveTo(boxX + boxW - bracketLen, boxY + boxH);
        ctx.lineTo(boxX + boxW, boxY + boxH);
        ctx.lineTo(boxX + boxW, boxY + boxH - bracketLen);
        ctx.stroke();

        // Target Label Banner
        ctx.fillStyle = boxColor;
        const bannerH = 20 / zoomLevel;
        ctx.fillRect(boxX, boxY - bannerH, Math.max(160 / zoomLevel, boxW), bannerH);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(9, Math.round(11 / zoomLevel))}px "JetBrains Mono", monospace`;
        ctx.fillText(
          `AI: ${selectedIncident.category} [${selectedIncident.confidence}%]`,
          boxX + 4 / zoomLevel,
          boxY - 6 / zoomLevel
        );
      }

      ctx.restore(); // Restore context for sharp HUD overlays

      // --- LAYER B: UNZOOMED TACTICAL HUD OVERLAYS ---

      // 1. Simulated Moving AI Reconnaissance Scanning Sweep Line
      const scanY = (Math.sin(time * 1.2) * 0.5 + 0.5) * height;
      const scanGrad = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 5);
      scanGrad.addColorStop(0, 'rgba(0, 163, 255, 0)');
      scanGrad.addColorStop(1, 'rgba(0, 163, 255, 0.35)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 20, width, 20);

      ctx.strokeStyle = '#00A3FF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(width, scanY);
      ctx.stroke();

      // 2. Central Tactical Crosshair Overlay
      const cx = width / 2;
      const cy = height / 2;
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.4)';
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(cx - 24, cy);
      ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy);
      ctx.lineTo(cx + 24, cy);
      ctx.moveTo(cx, cy - 24);
      ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8);
      ctx.lineTo(cx, cy + 24);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Tactical Noise Grain
      if (Math.random() > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
        for (let i = 0; i < 25; i++) {
          const rx = Math.random() * width;
          const ry = Math.random() * height;
          ctx.fillRect(rx, ry, 2, 2);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [selectedIncident, zoomLevel, currentTrackIndex]);

  const currentTrack = VIDEO_PLAYLIST[currentTrackIndex];

  return (
    <div className="relative w-full h-full bg-command-bg rounded-lg border border-command-border overflow-hidden flex flex-col">
      {/* Non-stop Real Drone Video Element */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
        autoPlay
        onEnded={handleNextVideo}
        onError={handleNextVideo}
      />

      {/* Feed Header Overlay */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-2 bg-command-surface/90 backdrop-blur-md px-3 py-1.5 rounded border border-command-border pointer-events-auto shadow-md">
          <div className="flex items-center space-x-1.5">
            {connectionStatus === 'CONNECTED' ? (
              <span className="w-2 h-2 rounded-full bg-command-success animate-pulse" />
            ) : connectionStatus === 'DEGRADED' ? (
              <span className="w-2 h-2 rounded-full bg-command-high animate-ping" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-command-critical" />
            )}
            <span className="text-xs font-mono font-bold tracking-wider text-command-text">
              REAL DRONE FOOTAGE STREAM (LOOP)
            </span>
          </div>
          <span className="text-command-subtle text-[10px]">|</span>
          <span className="text-[10px] font-mono text-command-accent font-semibold flex items-center space-x-1">
            <Video className="w-3 h-3 text-command-accent" />
            <span>{currentTrack.title} [{currentTrackIndex + 1}/{VIDEO_PLAYLIST.length}]</span>
          </span>
        </div>

        {/* Video Sequence Controls & Metrics */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          <div className="flex items-center space-x-1 bg-command-surface/90 backdrop-blur-md p-1 rounded border border-command-border">
            <button
              onClick={handlePrevVideo}
              className="p-1 rounded text-command-muted hover:text-command-text hover:bg-command-surface2 transition-colors"
              title="Previous Drone Footage Clip"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <span className="text-[9px] font-mono font-bold text-command-accent px-1">
              CONTINUOUS LOOP [{currentTrackIndex + 1}/{VIDEO_PLAYLIST.length}]
            </span>

            <button
              onClick={handleNextVideo}
              className="p-1 rounded text-command-muted hover:text-command-text hover:bg-command-surface2 transition-colors"
              title="Next Drone Footage Clip"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden sm:flex items-center space-x-1.5 bg-command-surface/90 backdrop-blur-md px-2.5 py-1 rounded border border-command-border text-[10px] font-mono text-command-muted">
            <span>1280x720 HD</span>
            <span>•</span>
            <span>{connectionStatus === 'CONNECTED' ? `${droneTelemetry.fps} FPS` : '8 FPS'}</span>
            <span>•</span>
            <span>{connectionStatus === 'CONNECTED' ? `${droneTelemetry.latencyMs}ms` : '180ms'}</span>
          </div>
        </div>
      </div>

      {/* Floating Zoom Controls Bar (Right side of feed) */}
      <div className="absolute top-14 right-3 z-20 flex flex-col items-center space-y-1.5 bg-command-surface/90 backdrop-blur-md p-1.5 rounded-lg border border-command-border shadow-lg font-mono text-xs">
        <button
          onClick={handleZoomIn}
          disabled={zoomLevel >= 4.0}
          className={`p-1.5 rounded transition-colors ${
            zoomLevel >= 4.0
              ? 'text-command-subtle opacity-40 cursor-not-allowed'
              : 'text-command-text hover:bg-command-surface2 hover:text-command-accent'
          }`}
          title="Zoom In Camera (Max 4.0x)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="px-1.5 py-0.5 rounded bg-command-bg border border-command-border text-[10px] font-bold text-command-accent">
          {zoomLevel.toFixed(1)}x
        </div>

        <button
          onClick={handleZoomOut}
          disabled={zoomLevel <= 1.0}
          className={`p-1.5 rounded transition-colors ${
            zoomLevel <= 1.0
              ? 'text-command-subtle opacity-40 cursor-not-allowed'
              : 'text-command-text hover:bg-command-surface2 hover:text-command-accent'
          }`}
          title="Zoom Out Camera (Min 1.0x)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        {zoomLevel > 1.0 && (
          <button
            onClick={handleResetZoom}
            className="p-1 rounded text-command-muted hover:text-command-text hover:bg-command-surface2 transition-colors mt-1"
            title="Reset Zoom to 1.0x"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Connection Loss / Degraded Overlay */}
      {connectionStatus === 'DISCONNECTED' ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-command-bg/95 z-30 p-6 text-center">
          <Radio className="w-12 h-12 text-command-critical animate-pulse mb-3" />
          <h3 className="text-sm font-mono font-bold text-command-text uppercase tracking-wider mb-1">
            CAMERA FEED STREAM DISCONNECTED
          </h3>
          <p className="text-xs text-command-muted max-w-sm mb-4">
            Wireless video link lost over Assam Brahmaputra Sector. Flight controller attempting re-sync.
          </p>
          <div className="text-[11px] font-mono text-command-accent bg-command-accentGlow px-3 py-1 rounded border border-command-accent/30 flex items-center space-x-1.5">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>RE-ESTABLISHING ENCRYPTED LINK...</span>
          </div>
        </div>
      ) : (
        /* Real Drone Video Canvas Render */
        <canvas
          ref={canvasRef}
          width={640}
          height={380}
          className="w-full h-full object-cover z-0"
        />
      )}

      {/* Telemetry Footer Overlay */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none text-[10px] font-mono">
        <div className="bg-command-surface/90 backdrop-blur-md px-3 py-1.5 rounded-md border border-command-border text-command-text pointer-events-auto flex items-center space-x-2.5 shadow-md">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-command-accent animate-ping" />
            <span className="text-command-subtle font-bold">DRONE IN-FLIGHT GPS:</span>
          </div>

          <span className="text-command-accent font-bold font-mono">
            {droneTelemetry.currentPos.lat.toFixed(6)}° N, {droneTelemetry.currentPos.lng.toFixed(6)}° E
          </span>

          <span className="text-command-subtle">•</span>

          <span className="text-command-muted">
            ALT: <strong className="text-command-text">{droneTelemetry.altitude}m</strong>
          </span>

          <span className="text-command-subtle">•</span>

          <span className="text-command-muted">
            SPEED: <strong className="text-command-text">{droneTelemetry.speed} km/h</strong>
          </span>

          <span className="text-command-subtle">•</span>

          <span className="text-command-accent font-bold bg-command-accentGlow px-1.5 py-0.2 rounded border border-command-accent/30">
            ZOOM: {zoomLevel.toFixed(1)}x
          </span>
        </div>

        {selectedIncident && (
          <div className="bg-command-surface/90 backdrop-blur-md px-2.5 py-1.5 rounded-md border border-command-border text-command-text pointer-events-auto flex items-center space-x-1.5 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-command-accent" />
            <span>AI TARGET LOCK:</span>
            <span className="font-bold text-command-accent">{selectedIncident.id}</span>
          </div>
        )}
      </div>
    </div>
  );
}
