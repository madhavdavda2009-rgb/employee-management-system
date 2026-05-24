"use client";

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { ArrowLeft, UserPlus, Save, Camera, CheckCircle2 } from 'lucide-react';
import * as faceapi from 'face-api.js';

export default function AddEmployeePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanStatus, setScanStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const [scanMessage, setScanMessage] = useState('Position face in frame');

  const [formData, setFormData] = useState({
    fullName: '',
    employeeId: '',
    department: 'Engineering',
    position: '',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: '',
    email: '',
    phone: '',
    role: 'employee',
    password: '',
    faceDescriptor: [] as number[]
  });

  // Load models on mount
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models')
        ]);
        setIsModelLoaded(true);
      } catch (err) {
        console.error("Error loading models", err);
      }
    };
    loadModels();
    
    return () => stopVideo();
  }, []);

  // When step changes to 2, start video
  useEffect(() => {
    if (step === 2 && isModelLoaded) {
      startVideo();
    } else {
      stopVideo();
    }
  }, [step, isModelLoaded]);

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ video: { width: 720, height: 560 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        setScanMessage("Webcam access denied.");
      });
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureFace = async () => {
    if (!videoRef.current || scanStatus === 'detecting') return;
    
    setScanStatus('detecting');
    setScanMessage('Extracting facial features...');
    
    const detections = await faceapi.detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detections) {
      setScanMessage('No face detected. Try again.');
      setScanStatus('error');
      setTimeout(() => setScanStatus('idle'), 3000);
      return;
    }

    setFormData(prev => ({ ...prev, faceDescriptor: Array.from(detections.descriptor) }));
    setScanStatus('success');
    setScanMessage('Face captured successfully!');
    stopVideo();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
      return;
    }
    
    if (formData.faceDescriptor.length === 0) {
      alert("Please capture face first.");
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/employees', formData);
      router.push('/dashboard/employees');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <button 
        onClick={() => step === 2 ? setStep(1) : router.push('/dashboard/employees')}
        className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        {step === 2 ? 'Back to Form' : 'Back to Roster'}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glassmorphism rounded-2xl overflow-hidden p-8 relative"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <UserPlus className="w-48 h-48" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Onboard New Employee</h1>
        <div className="flex gap-2 mb-8">
          <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-blue-500' : 'bg-slate-700'}`}></div>
          <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-blue-500' : 'bg-slate-700'}`}></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Full Name</label>
                <input required name="fullName" value={formData.fullName} onChange={handleChange} type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Employee ID</label>
                <input required name="employeeId" value={formData.employeeId} onChange={handleChange} type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Email Address</label>
                <input required name="email" value={formData.email} onChange={handleChange} type="email" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Phone Number</label>
                <input required name="phone" value={formData.phone} onChange={handleChange} type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Department</label>
                <select name="department" value={formData.department} onChange={handleChange} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                  <option value="Engineering">Engineering</option>
                  <option value="Design">Design</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="HR">HR</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Position</label>
                <input required name="position" value={formData.position} onChange={handleChange} type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Joining Date</label>
                <input required name="joiningDate" value={formData.joiningDate} onChange={handleChange} type="date" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Base Salary</label>
                <input required name="salary" value={formData.salary} onChange={handleChange} type="number" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">System Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                  <option value="employee">Employee</option>
                  <option value="hr">HR</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Initial Password</label>
                <input required name="password" value={formData.password} onChange={handleChange} type="password" placeholder="Leave empty for default" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
              <h3 className="text-xl font-medium text-white mb-4">Biometric Registration</h3>
              
              <div className={`relative mx-auto w-full max-w-[500px] rounded-xl overflow-hidden border-2 aspect-video mb-6 ${scanStatus === 'success' ? 'border-green-500' : 'border-slate-700 bg-slate-900'}`}>
                {scanStatus !== 'success' ? (
                  <>
                    {!isModelLoaded && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900 z-10">
                        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      muted 
                      className="w-full h-full object-cover transform scale-x-[-1]" 
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-64 border-2 border-dashed border-blue-500/50 rounded-full"></div>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-green-900/20 flex flex-col items-center justify-center text-green-400">
                    <CheckCircle2 className="w-16 h-16 mb-4" />
                    <p className="font-bold text-lg">Face Data Secured</p>
                  </div>
                )}
              </div>

              {scanStatus !== 'success' && (
                <div className="flex flex-col items-center gap-4">
                  <p className={scanStatus === 'error' ? 'text-red-400' : 'text-blue-400'}>{scanMessage}</p>
                  <button
                    type="button"
                    onClick={captureFace}
                    disabled={scanStatus === 'detecting' || !isModelLoaded}
                    className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 px-6 rounded-lg transition-all flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    Capture Face
                  </button>
                </div>
              )}
            </motion.div>
          )}

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            {step === 1 ? (
              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-6 rounded-lg transition-all glow-effect"
              >
                Next: Face Capture
              </button>
            ) : (
              <button 
                type="submit"
                disabled={loading || formData.faceDescriptor.length === 0}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-6 rounded-lg transition-all glow-effect flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Creating Account...' : 'Complete Registration'}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
