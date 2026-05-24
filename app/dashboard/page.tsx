"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';
import axios from 'axios';

const StatCard = ({ title, value, icon: Icon, trend, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="glassmorphism p-6 rounded-2xl relative overflow-hidden group hover:glow-effect transition-all"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
      </div>
      <div className="p-3 bg-slate-800/50 rounded-xl z-10 relative">
        <Icon className="w-6 h-6 text-blue-400" />
      </div>
    </div>
    <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all pointer-events-none"></div>
  </motion.div>
);

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0
  });
  
  const [departmentData, setDepartmentData] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [empRes, attRes] = await Promise.all([
        axios.get('http://localhost:5000/api/employees'),
        axios.get('http://localhost:5000/api/attendance')
      ]);

      const employees = empRes.data;
      const attendance = attRes.data;

      // Calculate Stats
      const today = new Date().toDateString();
      const todaysAttendance = attendance.filter((a: any) => new Date(a.date).toDateString() === today);

      setStats({
        totalEmployees: employees.length,
        presentToday: todaysAttendance.filter((a: any) => a.status === 'present').length,
        absentToday: todaysAttendance.filter((a: any) => a.status === 'absent').length,
        lateToday: todaysAttendance.filter((a: any) => a.status === 'late').length
      });

      // Calculate Department Data for active employees
      const deptCounts = employees.reduce((acc: any, emp: any) => {
        acc[emp.department] = (acc[emp.department] || 0) + 1;
        return acc;
      }, {});
      setDepartmentData(Object.entries(deptCounts).map(([name, count]) => ({ name, count })));

      // Calculate Last 7 Days Attendance Trend
      const trendData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStr = d.toDateString();
        
        const presents = attendance.filter((a: any) => 
          new Date(a.date).toDateString() === dayStr && 
          (a.status === 'present' || a.status === 'late')
        ).length;

        trendData.push({
          name: d.toLocaleDateString('en-US', { weekday: 'short' }),
          present: presents
        });
      }
      setAttendanceData(trendData);

    } catch (error) {
      console.error("Error fetching dashboard data", error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <h1 className="text-3xl font-bold text-white">System Overview</h1>
        <p className="text-slate-400 mt-1">AI-Powered Employee Management Analytics</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={stats.totalEmployees} icon={Users} delay={0.1} />
        <StatCard title="Present Today" value={stats.presentToday} icon={UserCheck} delay={0.2} />
        <StatCard title="Absent Today" value={stats.absentToday} icon={UserX} delay={0.3} />
        <StatCard title="Late Arrivals" value={stats.lateToday} icon={Clock} delay={0.4} />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="glassmorphism p-6 rounded-2xl lg:col-span-2"
        >
          <h3 className="text-lg font-medium text-white mb-6">7-Day Attendance Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="present" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPresent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="glassmorphism p-6 rounded-2xl"
        >
          <h3 className="text-lg font-medium text-white mb-6">Department Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {departmentData.map((dept, idx) => (
                <div key={dept.name} className="flex items-center gap-1 text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  {dept.name}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
