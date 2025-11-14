import React from 'react';
import { ToolId } from "./constants";

export type Tool = {
  id: ToolId;
  name: string;
  description: string;
  // Fix: Added React import to define ComponentType.
  icon: React.ComponentType<{ className?: string }>;
};

export type ToolCategory = {
  name: string;
  tools: Tool[];
};