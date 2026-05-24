"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar as CalendarIcon, Filter } from 'lucide-react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

export default function ReportsPage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  useEffect(() => {
    fetchAttendance();
  }, [filter]);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/attendance');
      let data = res.data;

      // Filter logic (simplified for frontend demonstration)
      const now = new Date();
      if (filter === 'daily') {
        data = data.filter((item: any) => new Date(item.date).toDateString() === now.toDateString());
      } else if (filter === 'weekly') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        data = data.filter((item: any) => new Date(item.date) >= oneWeekAgo);
      } else if (filter === 'monthly') {
        const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        data = data.filter((item: any) => new Date(item.date) >= oneMonthAgo);
      }

      setAttendance(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const csvData = attendance.map(record => ({
      Date: new Date(record.date).toLocaleDateString(),
      Time: new Date(record.checkInTime).toLocaleTimeString(),
      Employee: record.employeeId?.fullName || 'Unknown',
      ID: record.employeeId?.employeeId || 'N/A',
      Department: record.employeeId?.department || 'N/A',
      Status: record.status.toUpperCase(),
      Confidence: `${Math.round(record.confidence)}%`
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `attendance_report_${filter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`Attendance Report (${filter.toUpperCase()})`, 14, 15);
    
    const tableColumn = ["Date", "Time", "Employee", "ID", "Department", "Status", "AI Match %"];
    const tableRows = attendance.map(record => [
      new Date(record.date).toLocaleDateString(),
      new Date(record.checkInTime).toLocaleTimeString(),
      record.employeeId?.fullName || 'Unknown',
      record.employeeId?.employeeId || 'N/A',
      record.employeeId?.department || 'N/A',
      record.status.toUpperCase(),
      `${Math.round(record.confidence)}%`
    ]);

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.save(`attendance_report_${filter}.pdf`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-white">Attendance Reports</h1>
          <p className="text-slate-400 mt-1">Export and analyze check-in data</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex gap-4"
        >
          <button 
            onClick={exportCSV}
            className="bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-4 rounded-lg transition-all flex items-center gap-2 border border-slate-700"
          >
            <FileText className="w-4 h-4" />
            CSV
          </button>
          <button 
            onClick={exportPDF}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-lg transition-all glow-effect flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glassmorphism rounded-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-slate-400" />
            <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700">
              {['daily', 'weekly', 'monthly'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-4 py-1 rounded-md text-sm font-medium transition-all capitalize ${
                    filter === f ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 text-slate-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Date & Time</th>
                <th className="p-4 font-medium">Employee</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">AI Match %</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">Loading reports...</td>
                </tr>
              ) : attendance.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">No records found for the selected period.</td>
                </tr>
              ) : (
                attendance.map((record: any, idx: number) => (
                  <motion.tr 
                    key={record._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * idx }}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <CalendarIcon className="w-4 h-4 text-slate-500" />
                        <div>
                          <p className="text-white text-sm">{new Date(record.date).toLocaleDateString()}</p>
                          <p className="text-slate-500 text-xs">{new Date(record.checkInTime).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-white font-medium">{record.employeeId?.fullName}</p>
                      <p className="text-slate-500 text-xs font-mono">{record.employeeId?.employeeId}</p>
                    </td>
                    <td className="p-4 text-slate-300 text-sm">{record.employeeId?.department}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        record.status === 'present' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                        record.status === 'late' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {record.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${record.confidence > 80 ? 'bg-green-500' : 'bg-yellow-500'}`}
                            style={{ width: `${record.confidence}%` }}
                          ></div>
                        </div>
                        <span className="text-slate-300 text-sm">{Math.round(record.confidence)}%</span>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
