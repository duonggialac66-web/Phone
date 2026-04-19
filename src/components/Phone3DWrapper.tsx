"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import dynamic from "next/dynamic";

const Phone3D = dynamic(() => import("./Phone3D"), { 
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center">
      <div className="w-32 h-56 bg-muted/20 rounded-3xl animate-pulse" />
    </div>
  )
});

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo): void {
    console.warn("3D model not supported in this environment:", error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="w-32 h-56 bg-gradient-to-b from-primary/20 to-primary/5 rounded-3xl mx-auto border border-primary/20 flex items-center justify-center">
              <div className="w-20 h-32 bg-gradient-to-b from-muted to-card rounded-2xl border border-border/50 flex flex-col items-center justify-center gap-2">
                <div className="w-8 h-1 bg-muted-foreground/30 rounded-full" />
                <div className="flex-1 w-full px-2 py-1">
                  <div className="w-full h-full bg-primary/10 rounded-lg" />
                </div>
                <div className="w-4 h-1 bg-muted-foreground/20 rounded-full mb-1" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">PhoneStore</p>
          </div>
        </div>
      );
    }

    return <Phone3D />;
  }
}

export default WebGLErrorBoundary;
