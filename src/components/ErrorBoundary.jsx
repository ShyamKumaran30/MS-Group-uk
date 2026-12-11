import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex items-center justify-center h-full min-h-[260px] rounded-2xl border border-flame-200 bg-blush-50 p-6 text-center">
            <div>
              <p className="font-serif text-lg text-flame-600 font-semibold">Interactive 3D Stage Fallback</p>
              <p className="mt-1 text-xs text-plum-700">
                Display switched to lightweight editorial mode for your device.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
