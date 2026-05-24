"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, MoreVertical, Edit, Trash2, Camera } from 'lucide-react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      // Create admin if not exists (demo purpose)
      await axios.post('http://localhost:5000/api/auth/setup').catch(() => {});
      
      const res = await axios.get('http://localhost:5000/api/employees');
      setEmployees(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to remove this employee?")) {
      try {
        await axios.delete(`http://localhost:5000/api/employees/${id}`);
        setEmployees(employees.filter((emp: any) => emp._id !== id));
      } catch (err) {
        console.error("Error deleting employee:", err);
        alert("Failed to delete employee.");
      }
    }
  };

  const filteredEmployees = employees.filter((emp: any) => 
    emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-3xl font-bold text-white">Employee Roster</h1>
          <p className="text-slate-400 mt-1">Manage personnel and biometrics</p>
        </motion.div>
        
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.push('/dashboard/employees/new')}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-lg transition-all glow-effect flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Employee
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glassmorphism rounded-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="relative w-64">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search employees..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-all text-sm"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 text-slate-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Employee</th>
                <th className="p-4 font-medium">ID</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Biometrics</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">Loading personnel data...</td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No employees found.</td>
                </tr>
              ) : (
                filteredEmployees.map((emp: any, idx: number) => (
                  <motion.tr 
                    key={emp._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * idx }}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold">
                          {emp.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{emp.fullName}</p>
                          <p className="text-slate-500 text-xs">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-300 font-mono text-sm">{emp.employeeId}</td>
                    <td className="p-4 text-slate-300">
                      <span className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-xs border border-slate-700">
                        {emp.department}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300 capitalize">{emp.role}</td>
                    <td className="p-4">
                      {emp.faceDescriptor && emp.faceDescriptor.length > 0 ? (
                        <span className="flex items-center gap-1 text-green-400 text-xs font-medium bg-green-400/10 px-2 py-1 rounded-full w-fit border border-green-400/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-400"></div>
                          Registered
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-yellow-400 text-xs font-medium bg-yellow-400/10 px-2 py-1 rounded-full w-fit border border-yellow-400/20">
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></div>
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 hover:bg-slate-700 text-slate-400 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(emp._id)}
                          className="p-2 hover:bg-red-500/20 hover:text-red-400 text-slate-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
