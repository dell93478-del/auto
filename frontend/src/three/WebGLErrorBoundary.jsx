import { Component } from 'react';

// Checked once per visit. Browsers only allow a few graphics contexts at a time and drop the oldest
// when there are too many, so this one is released straight away.
let gpu;
function readGpu() {
  if (gpu) return gpu;
  gpu = { ok: false, name: '' };
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      gpu.ok = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      gpu.name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    // No 3D support: photos are shown instead.
  }
  return gpu;
}

export const isWebGLAvailable = () => readGpu().ok;

// Phones, and computers drawing 3D without a graphics chip.
export const isSoftwareOrMobileGPU = () =>
  window.innerWidth < 768 || !readGpu().ok || /swiftshader|llvmpipe|software|basic render/i.test(readGpu().name);

// Laptops whose graphics are built into the processor.
export const isIntegratedGPU = () => /intel|iris|uhd|radeon\(tm\) graphics|vega \d|adreno|mali/i.test(readGpu().name) && !/\barc\b/i.test(readGpu().name);

export class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}
