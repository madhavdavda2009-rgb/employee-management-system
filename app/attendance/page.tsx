"use client";

import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ScanFace, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export default function AttendanceScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [scanStatus, setScanStatus] = useState<'scanning' | 'success' | 'error' | 'idle'>('idle');
  const [message, setMessage] = useState('Position your face in the center');
  const [employeeInfo, setEmployeeInfo] = useState<any>(null);
  const router = useRouter();

  // Load Models
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models')
        ]);
        setIsModelLoaded(true);
        startVideo();
      } catch (err) {
        console.error("Error loading models:", err);
        setMessage("Failed to load AI models. Please check console.");
      }
    };
    loadModels();
  }, []);

  const startVideo = () => {
    setScanStatus('scanning');
    navigator.mediaDevices.getUserMedia({ video: { width: 720, height: 560 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        console.error("Error accessing webcam:", err);
        setMessage("Webcam access denied.");
        setScanStatus('error');
      });
  };

  const handleVideoPlay = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    const scanInterval = setInterval(async () => {
      if (scanStatus !== 'scanning') return;

      const detections = await faceapi.detectSingleFace(video)
        .withFaceLandmarks()
        .withFaceDescriptor();

      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (detections) {
        // Draw detections
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

        // Process recognition (throttle to avoid spamming API)
        verifyFace(detections.descriptor);
        clearInterval(scanInterval); // Stop scanning temporarily
      }
    }, 1000); // Check every second

    return () => clearInterval(scanInterval);
  };

  const verifyFace = async (descriptor: Float32Array) => {
    try {
      setScanStatus('scanning');
      setMessage("Analyzing face geometry...");

      const response = await axios.post('http://localhost:5000/api/attendance/verify-face', {
        descriptor: Array.from(descriptor)
      });

      if (response.data) {
        setScanStatus('success');
        setMessage(response.data.message);
        setEmployeeInfo(response.data.employee);
        
        // Reset after 3 seconds
        setTimeout(() => {
          setScanStatus('scanning');
          setEmployeeInfo(null);
          setMessage("Position your face in the center");
          handleVideoPlay(); // restart scan
        }, 3000);
      }
    } catch (error: any) {
      setScanStatus('error');
      setMessage(error.response?.data?.message || 'Verification failed');
      
      // Reset after 3 seconds
      setTimeout(() => {
        setScanStatus('scanning');
        setMessage("Position your face in the center");
        handleVideoPlay(); // restart scan
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px]"></div>

      <button 
        onClick={() => router.push('/dashboard')}
        className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors z-20"
      >
        <ArrowLeft className="w-5 h-5" />
        Return to Dashboard
      </button>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative z-10 w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-widest flex items-center justify-center gap-3">
            <ScanFace className="text-blue-500 w-8 h-8" />
            NEXUS IDENTIFICATION
          </h1>
          <p className="text-slate-400 mt-2 uppercase tracking-widest text-sm">AI Face Recognition System</p>
        </div>

        <div className={`
          relative glassmorphism rounded-2xl overflow-hidden border-2 transition-colors duration-500
          ${scanStatus === 'success' ? 'border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]' : ''}
          ${scanStatus === 'error' ? 'border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]' : ''}
          ${scanStatus === 'scanning' ? 'border-blue-500/50' : 'border-slate-800'}
        `}>
          {!isModelLoaded && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0f172a]/90 backdrop-blur-sm">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-blue-400 font-medium tracking-widest uppercase">Initializing Neural Nets...</p>
            </div>
          )}

          <div className="relative scanner-container">
            <video 
              ref={videoRef} 
              autoPlay 
              muted 
              width="720" 
              height="560" 
              onPlay={handleVideoPlay}
              className="w-full object-cover transform scale-x-[-1]" // mirror view
            />
            <canvas 
              ref={canvasRef} 
              className="absolute top-0 left-0 w-full h-full transform scale-x-[-1]" 
            />
            
            {scanStatus === 'scanning' && (
              <div className="scanner-line"></div>
            )}
            
            {/* Center target overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 border-2 border-dashed border-white/30 rounded-full relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full"></div>
                <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full"></div>
                <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Display */}
        <div className="mt-8 h-24">
          <AnimatePresence mode="wait">
            {scanStatus === 'success' && employeeInfo && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-4"
              >
                <div className="p-3 bg-green-500/20 rounded-full text-green-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-green-400 font-bold text-lg uppercase tracking-wider">Access Granted</h3>
                  <p className="text-white">Welcome back, <span className="font-bold">{employeeInfo.name}</span> ({employeeInfo.id})</p>
                </div>
              </motion.div>
            )}

            {scanStatus === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-4"
              >
                <div className="p-3 bg-red-500/20 rounded-full text-red-400">
                  <XCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-red-400 font-bold text-lg uppercase tracking-wider">Access Denied</h3>
                  <p className="text-red-200">{message}</p>
                </div>
              </motion.div>
            )}

            {scanStatus === 'scanning' && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <p className="text-blue-400 tracking-widest uppercase animate-pulse">{message}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
