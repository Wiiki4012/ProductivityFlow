import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

interface TaskCategoriesProps {
  categoriesBreakdown: Record<string, number>;
}

const TaskCategories = ({ categoriesBreakdown }: TaskCategoriesProps) => {
  // Define colors for categories
  const COLORS = ['#2C4BFF', '#6B7C93', '#00CF92', '#FFAB00', '#FF5630'];
  
  // Convert the categories data to the format required by Recharts
  const prepareChartData = () => {
    return Object.entries(categoriesBreakdown).map(([name, value], index) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1), // Capitalize first letter
      value,
      color: COLORS[index % COLORS.length]
    }));
  };
  
  const chartData = prepareChartData();
  
  // Calculate percentages
  const total = chartData.reduce((sum, entry) => sum + entry.value, 0);
  const getPercentage = (value: number) => {
    return Math.round((value / total) * 100);
  };
  
  // Custom legend component
  const renderCustomLegend = () => {
    return (
      <div className="grid grid-cols-2 gap-2 mt-2">
        {chartData.map((entry, index) => (
          <div key={`legend-${index}`} className="flex items-center">
            <div 
              className="w-3 h-3 mr-2 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs text-[#6B7C93]">
              {entry.name} ({getPercentage(entry.value)}%)
            </span>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-[#4A5568]">Task Categories</h3>
      <div className="p-4 border rounded-lg border-[#E5E9F2]">
        {chartData.length > 0 ? (
          <>
            <div style={{ height: 150 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            {renderCustomLegend()}
          </>
        ) : (
          <div className="p-4 text-center">
            <p className="text-sm text-[#6B7C93]">No category data available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCategories;
