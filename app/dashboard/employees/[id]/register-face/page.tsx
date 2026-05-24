"use client";

import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { motion } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import { Camera, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export default function RegisterFace() {
  const { id } = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [status, setStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('Position your face clearly in the camera');
  const router = useRouter();
  const [employee, setEmployee] = useState<any>(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/employees/${id}`)
      .then(res => setEmployee(res.data))
      .catch(err => console.error(err));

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
        setMessage("Failed to load AI models.");
      }
    };
    loadModels();

    return () => {
      // stop video stream on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [id]);

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ video: { width: 720, height: 560 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        setMessage("Webcam access denied.");
      });
  };

  const handleVideoPlay = () => {
    if (status === 'success' || status === 'error') return;
    setStatus('detecting');
  };

  const captureAndRegister = async () => {
    if (!videoRef.current || !canvasRef.current || status !== 'detecting') return;
    
    setStatus('idle');
    setMessage('Extracting facial features...');
    
    const detections = await faceapi.detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detections) {
      setMessage('No face detected. Try again.');
      setStatus('detecting');
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/employees/${id}/face`, {
        descriptor: Array.from(detections.descriptor)
      });
      setStatus('success');
      setMessage('Biometric data successfully registered!');
      
      // Stop webcam
      if (videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      setTimeout(() => {
        router.push('/dashboard/employees');
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage('Failed to register face. Please try again.');
      setTimeout(() => setStatus('detecting'), 3000);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <button 
        onClick={() => router.push('/dashboard/employees')}
        className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Roster
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glassmorphism rounded-2xl overflow-hidden p-8 text-center"
      >
        <h1 className="text-2xl font-bold text-white mb-2">Biometric Registration</h1>
        <p className="text-slate-400 mb-8">
          Registering face for: <span className="text-white font-medium">{employee?.fullName || 'Loading...'}</span>
        </p>

        <div className="relative mx-auto w-full max-w-[640px] rounded-xl overflow-hidden border-2 border-slate-700 bg-slate-900 aspect-video">
          {!isModelLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-10">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            onPlay={handleVideoPlay}
            className="w-full h-full object-cover transform scale-x-[-1]" 
          />
          <canvas 
            ref={canvasRef} 
            className="absolute top-0 left-0 w-full h-full transform scale-x-[-1] pointer-events-none" 
          />
          
          {/* Overlay mask */}
          <div className="absolute inset-0 border-[40px] border-black/50 pointer-events-none rounded-xl"></div>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-80 border-2 border-dashed border-blue-500/50 rounded-full"></div>
          </div>
        </div>

        <div className="mt-8 h-20 flex flex-col items-center justify-center">
          {status === 'success' ? (
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle2 className="w-6 h-6" />
              <span className="font-medium">{message}</span>
            </div>
          ) : status === 'error' ? (
            <div className="flex items-center gap-2 text-red-400">
              <XCircle className="w-6 h-6" />
              <span className="font-medium">{message}</span>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-blue-400">{message}</p>
              <button
                onClick={captureAndRegister}
                disabled={status !== 'detecting'}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-medium py-3 px-8 rounded-lg transition-all glow-effect flex items-center gap-2 mx-auto"
              >
                <Camera className="w-5 h-5" />
                Capture & Register Face
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
