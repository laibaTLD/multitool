
import React from 'react';
import { TOOLS, ToolId } from '../constants';
import { XIcon, CodeIcon } from './icons';

interface SidebarProps {
  activeTool: ToolId;
  setActiveTool: (toolId: ToolId) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTool, setActiveTool, isOpen, setIsOpen }) => {
  const handleToolClick = (toolId: ToolId) => {
    setActiveTool(toolId);
    setIsOpen(false);
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-30 transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />
      <aside
        className={`absolute md:relative z-40 w-64 h-full bg-gradient-to-b from-gray-900 to-gray-800 border-r border-gray-800/60 flex flex-col transition-transform transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-800/60">
          <div className="flex items-center">
            <CodeIcon className="w-7 h-7 text-purple-400" />
            <h1 className="ml-2 text-lg font-semibold tracking-tight">DevToolBox</h1>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-md md:hidden hover:bg-gray-700/70"
            aria-label="Close sidebar"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {TOOLS.map((category) => (
            <div key={category.name} className="mb-5">
              <h2 className="px-2 mb-2 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                {category.name}
              </h2>
              <ul className="space-y-1">
                {category.tools.map((tool) => (
                  <li key={tool.id}>
                    <button
                      onClick={() => handleToolClick(tool.id)}
                      className={`w-full flex items-center px-3 py-2 text-left rounded-md border transition-colors duration-150 ${
                        activeTool === tool.id
                          ? 'bg-purple-600/90 border-purple-500 text-white shadow-sm'
                          : 'border-transparent text-gray-300 hover:border-gray-700 hover:bg-gray-800/60'
                      }`}
                    >
                      <tool.icon className="w-5 h-5 mr-3 opacity-90" />
                      <span className="truncate">{tool.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
