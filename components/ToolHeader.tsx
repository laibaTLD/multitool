
import React from 'react';

interface ToolHeaderProps {
  title: string;
  description: string;
}

const ToolHeader: React.FC<ToolHeaderProps> = ({ title, description }) => {
  return (
    <div className="mb-8">
      <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{title}</h1>
      <p className="text-gray-400 text-md">{description}</p>
    </div>
  );
};

export default ToolHeader;
