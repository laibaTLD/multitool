
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ isLoading = false, children, icon, className, ...props }) => {
  return (
    <button
      className={`inline-flex items-center justify-center px-4 py-2 font-semibold text-vscode-text text-xs transition-all duration-200 bg-vscode-accent rounded-md hover:bg-vscode-accent/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-vscode-accent focus:ring-offset-vscode-bg disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
};

export default Button;
