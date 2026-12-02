import {
  LayoutDashboard,
  ScanSearch,
  HeartPulse,
  BookOpen,
  FlaskConical,
  Droplets,
  Sprout,
  TrendingUp,
  Camera,
  BarChart3,
  FileText,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, group: 'Core' },
  { path: '/disease-detection', label: 'AI Disease Detection', icon: ScanSearch, group: 'AI Vision' },
  { path: '/plant-health', label: 'Plant Health', icon: HeartPulse, group: 'AI Vision' },
  { path: '/crops', label: 'Crop Information', icon: BookOpen, group: 'Agronomy' },
  { path: '/soil-analyzer', label: 'Soil Analyzer', icon: FlaskConical, group: 'Agronomy' },
  { path: '/irrigation', label: 'Irrigation Calculator', icon: Droplets, group: 'Agronomy' },
  { path: '/fertilizer', label: 'Fertilizer Guidance', icon: Sprout, group: 'Agronomy' },
  { path: '/growth-simulator', label: 'Growth Simulator', icon: TrendingUp, group: 'Planning' },
  { path: '/monitoring', label: 'Crop Monitoring', icon: Camera, group: 'Planning' },
  { path: '/analytics', label: 'Farm Analytics', icon: BarChart3, group: 'Insights' },
  { path: '/reports', label: 'Reports', icon: FileText, group: 'Insights' },
  { path: '/settings', label: 'Settings', icon: Settings, group: 'System' },
];
