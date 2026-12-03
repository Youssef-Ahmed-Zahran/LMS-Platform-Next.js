"use client";

import { Component, type ReactNode } from "react";

interface ConstellationErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ConstellationErrorBoundaryState {
  hasError: boolean;
}

export class ConstellationErrorBoundary extends Component<
  ConstellationErrorBoundaryProps,
  ConstellationErrorBoundaryState
> {
  state: ConstellationErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ConstellationErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
