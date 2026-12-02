# CropGuard — Project Overview

## Introduction
**CropGuard** is a client-side intelligent crop health monitoring and agricultural decision support web application. Designed for reliability and accessibility, all image processing, TensorFlow.js inference, agronomic calculations, analytics, and PDF report generation execute entirely within the user's browser.

## Core Design Principles
1. **Zero Backend & Zero Paid APIs**: Eliminates server hosting costs, database administration, and network latency for decision support.
2. **Scientific & AI Transparency**:
   - AI vision modules use TensorFlow.js MobileNetV2 inference and never fabricate or randomize predictions.
   - Soil, irrigation, fertilizer, and growth simulation modules explicitly use transparent, rule-based agronomic formulas and clearly state their assumptions.
3. **Privacy-First Local Data**: Leaf images never leave the user's device; observations and analysis logs are stored in `localStorage` with graceful fallback.
4. **Botanical Light UI**: High-readability light theme (`#FFFFFF`, `#F6F8F2`, `#F3F5EA`, `#E4EFE3`, `#24845B`, `#204C35`) tailored for outdoor/field legibility.
