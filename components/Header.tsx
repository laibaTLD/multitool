
import React from 'react';
import { TOOLS, ToolId } from '../constants';
import { CodeIcon } from './icons';

interface HeaderProps {
  activeTool: ToolId;
  setActiveTool: (toolId: ToolId) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTool, setActiveTool }) => {
  return (
    <header className="flex flex-col bg-vscode-sidebar text-vscode-text border-b border-vscode-border">
      <div className="flex items-center p-2">
        <CodeIcon className="w-6 h-6 text-vscode-accent" />
        <h1 className="ml-2 text-sm font-semibold tracking-tight">DevToolBox</h1>
      </div>
      <nav className="flex items-center space-x-2 p-2 border-t border-vscode-border overflow-x-auto">
        {TOOLS.map((category) => (
          <React.Fragment key={category.name}>
            <h2 className="text-xs font-semibold tracking-wider text-vscode-text/70 uppercase">{category.name}</h2>
            {category.tools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`flex items-center px-2 py-1 text-left rounded-md border transition-colors duration-150 ${
                  activeTool === tool.id
                    ? 'bg-vscode-accent border-vscode-accent/80 text-white shadow-sm'
                    : 'border-transparent text-vscode-text hover:border-vscode-border hover:bg-vscode-bg'
                }`}
              >
                <tool.icon className="w-4 h-4 mr-2 opacity-90" />
                <span className="truncate text-xs">{tool.name}</span>
              </button>
            ))}
          </React.Fragment>
        ))}
      </nav>
    </header>
  );
};

export default Header;
