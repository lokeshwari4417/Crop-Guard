import { analyzeLeafPixelData, classifyLeafCharacteristics } from '../utils/leafImageAnalysis';

const ANALYSIS_SIZE = 224;

class LocalImageAnalysisService {
  constructor() {
    this.isAnalyzing = false;
  }

  getStatus() {
    return {
      status: 'ready',
      mode: 'Local HTML5 Canvas Rule-Based Analysis',
    };
  }

  async analyzeLeafImage(imageElement) {
    if (!imageElement) {
      throw new Error('No image element provided for local analysis.');
    }
    if (this.isAnalyzing) {
      throw new Error('An image analysis is already in progress. Please wait.');
    }

    this.isAnalyzing = true;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = ANALYSIS_SIZE;
      canvas.height = ANALYSIS_SIZE;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        throw new Error('Browser Canvas 2D context is unavailable.');
      }

      ctx.drawImage(imageElement, 0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
      const imageData = ctx.getImageData(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
      const metrics = analyzeLeafPixelData(imageData.data, ANALYSIS_SIZE, ANALYSIS_SIZE);
      return classifyLeafCharacteristics(metrics);
    } finally {
      this.isAnalyzing = false;
    }
  }
}

export const aiService = new LocalImageAnalysisService();
