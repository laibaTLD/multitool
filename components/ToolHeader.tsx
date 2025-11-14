
import React from 'react';

interface ToolHeaderProps {
  title: string;
  description: string;
}

const ToolHeader: React.FC<ToolHeaderProps> = ({ title, description }) => {
  return (
    <div className="mb-6">
      <h1 className="text-base font-bold text-vscode-text mb-1">{title}</h1>
      <p className="text-vscode-text text-sm">{description}</p>
    </div>
  );
};

export default ToolHeader;
