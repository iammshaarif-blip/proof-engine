"use client";

import { Component, type ReactNode } from "react";
import { Button } from "./Button";

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-surface-base">
          <div className="bg-surface-elevated border border-border-light rounded-xl p-8 max-w-md text-center">
            <div className="text-3xl mb-3 opacity-40">⚠</div>
            <h2 className="text-lg font-semibold mb-1">Something went wrong</h2>
            <p className="text-sm text-text-secondary mb-4">
              {this.state.error.message.includes("relation") || this.state.error.message.includes("does not exist")
                ? "The database tables haven't been set up yet. Run the SQL migrations in Supabase first."
                : this.state.error.message}
            </p>
            <Button variant="primary" size="sm" onClick={() => {
              this.setState({ error: null });
              window.location.href = "/dashboard";
            }}>
              Try again
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
