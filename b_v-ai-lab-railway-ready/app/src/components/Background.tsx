import React from "react";

export const Background: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,15,25,0.95)_0%,rgba(10,10,10,1)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.025)_1px,transparent_1px)] bg-[size:50px_50px]" />
      <div className="absolute top-10 left-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[140px]" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px]" />
    </div>
  );
};
