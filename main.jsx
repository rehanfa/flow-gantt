import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './gantt-app.jsx';

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('App error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{padding: 24, fontFamily: 'monospace', background: '#1a1a2e', color: '#ef4444', minHeight: '100vh'}}>
          <h2>Something went wrong</h2>
          <pre style={{overflow: 'auto', fontSize: 12}}>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
