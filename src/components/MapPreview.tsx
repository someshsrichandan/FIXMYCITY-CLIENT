import React from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

const MapPreview: React.FC = () => {
  const mockIssues = [
    { id: 1, x: 30, y: 40, type: 'pothole' },
    { id: 2, x: 60, y: 25, type: 'streetlight' },
    { id: 3, x: 45, y: 70, type: 'garbage' },
    { id: 4, x: 80, y: 50, type: 'pothole' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Nearby Issues</h2>
          <button className="text-blue-600 dark:text-blue-400 text-sm font-medium flex items-center gap-1">
            <Navigation size={14} />
            View Map
          </button>
        </div>
      </div>
      
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-700 dark:to-gray-600">
        {/* Simulated map background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-16 h-16 bg-green-200 rounded-full"></div>
          <div className="absolute bottom-4 right-4 w-12 h-12 bg-blue-200 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 w-8 h-8 bg-yellow-200 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        {/* Issue pins */}
        {mockIssues.map((issue) => (
          <motion.div
            key={issue.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: issue.id * 0.1 }}
            className="absolute"
            style={{ left: `${issue.x}%`, top: `${issue.y}%` }}
          >
            <div className="bg-green-500 text-white rounded-full p-2 shadow-lg cursor-pointer hover:bg-green-600 transition-colors">
              <MapPin size={16} />
            </div>
          </motion.div>
        ))}
        
        {/* User location indicator */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
        >
          <div className="bg-blue-600 text-white rounded-full p-2 shadow-lg border-2 border-white">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MapPreview;