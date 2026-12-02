import React, { useMemo, useState } from 'react';
import {
  Search,
  Sprout,
  Thermometer,
  Droplets,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  Info,
  AlertCircle,
} from 'lucide-react';
import { CROP_CATEGORIES, CROPS_DATA } from '../data/crops';

export default function CropInformation() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState(CROPS_DATA[0].id);

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CROPS_DATA.filter((crop) => {
      const matchesCat = category === 'All' || crop.category === category;
      const matchesQuery =
        !q ||
        crop.name.toLowerCase().includes(q) ||
        crop.scientificName.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, category]);

  const selectedIndex = filteredCrops.findIndex((c) => c.id === selectedId);
  const activeCrop = selectedIndex >= 0 ? filteredCrops[selectedIndex] : filteredCrops[0] || null;

  const handleStep = (delta) => {
    if (!filteredCrops.length || !activeCrop) return;
    const idx = filteredCrops.findIndex((c) => c.id === activeCrop.id);
    const nextIdx = (idx + delta + filteredCrops.length) % filteredCrops.length;
    setSelectedId(filteredCrops[nextIdx].id);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="cg-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="cg-section-title">Crop Information Center</h1>
            <p className="text-[15px] sm:text-base text-[#68756B] mt-1">
              Offline agronomic reference library for 12 major crops. All information is provided as general guidance.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#68756B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crops or scientific names..."
              aria-label="Search crops"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F8F2] border border-[#E6EBE3] text-[15px] text-[#1E2C23] focus:bg-white focus:border-[#24845B] outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CROP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#24845B] text-white shadow-xs'
                  : 'bg-[#F3F5EA] text-[#68756B] border border-[#E6EBE3] hover:bg-[#E4EFE3] hover:text-[#204C35]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredCrops.length === 0 ? (
        <div className="cg-card p-12 text-center space-y-2">
          <p className="text-lg font-bold text-[#204C35]">No matching crops found</p>
          <p className="text-[15px] text-[#68756B]">Try clearing your search query or selecting All categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Crop List */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 self-start">
            {filteredCrops.map((crop) => {
              const isSelected = activeCrop?.id === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedId(crop.id)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#E4EFE3] border-[#24845B] shadow-sm'
                      : 'bg-white border-[#E6EBE3] hover:bg-[#F3F5EA]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: crop.accentColor === '#14532D' ? '#204C35' : '#24845B' }}
                    >
                      <Sprout className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-[#1E2C23] truncate">{crop.name}</p>
                      <p className="text-[13px] text-[#68756B] italic truncate">{crop.scientificName}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-white border border-[#E6EBE3] text-[13px] font-semibold text-[#204C35] shrink-0">
                    {crop.category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Crop Detail Panel */}
          {activeCrop && (
            <div className="lg:col-span-8 cg-card p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6EBE3]">
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: activeCrop.accentColor === '#14532D' ? '#204C35' : '#24845B' }}
                  >
                    <Sprout className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="inline-block px-3 py-0.5 rounded-full bg-[#E4EFE3] text-[#204C35] text-[13px] font-semibold mb-1.5">
                      {activeCrop.category}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#204C35]">{activeCrop.name}</h2>
                    <p className="text-sm text-[#68756B] italic">{activeCrop.scientificName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    className="p-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] hover:bg-[#E4EFE3] text-[#1E2C23] cursor-pointer"
                    aria-label="Previous crop"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    className="p-2.5 rounded-xl border border-[#E6EBE3] bg-[#F6F8F2] hover:bg-[#E4EFE3] text-[#1E2C23] cursor-pointer"
                    aria-label="Next crop"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <p className="text-[13px] font-semibold text-[#68756B] flex items-center gap-1.5 mb-1">
                    <Thermometer className="w-4 h-4 text-[#24845B]" /> Ideal Climate &amp; Temperature
                  </p>
                  <p className="text-base font-bold text-[#1E2C23]">{activeCrop.temperatureRange}</p>
                  <p className="text-sm text-[#68756B] mt-0.5">{activeCrop.idealClimate}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <p className="text-[13px] font-semibold text-[#68756B] flex items-center gap-1.5 mb-1">
                    <Layers className="w-4 h-4 text-[#24845B]" /> Soil Type &amp; Suitable pH
                  </p>
                  <p className="text-base font-bold text-[#1E2C23]">pH {activeCrop.suitablePh}</p>
                  <p className="text-sm text-[#68756B] mt-0.5">{activeCrop.soilType}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <p className="text-[13px] font-semibold text-[#68756B] flex items-center gap-1.5 mb-1">
                    <Droplets className="w-4 h-4 text-[#24845B]" /> Water Requirements
                  </p>
                  <p className="text-base font-bold text-[#1E2C23]">{activeCrop.waterRequirement}</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F8F2] border border-[#E6EBE3]">
                  <p className="text-[13px] font-semibold text-[#68756B] flex items-center gap-1.5 mb-1">
                    <Clock className="w-4 h-4 text-[#24845B]" /> Growing Duration
                  </p>
                  <p className="text-base font-bold text-[#1E2C23]">{activeCrop.growingDuration}</p>
                </div>
              </div>

              <div>
                <h4 className="text-base font-bold text-[#204C35] mb-1.5">General Cultivation Information</h4>
                <p className="text-[15px] text-[#68756B] leading-relaxed">{activeCrop.cultivationInfo}</p>
              </div>

              <div>
                <h4 className="text-base font-bold text-[#204C35] mb-2.5">Common Diseases to Monitor</h4>
                <div className="flex flex-wrap gap-2">
                  {activeCrop.commonDiseases.map((disease) => (
                    <span
                      key={disease}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F3F5EA] border border-[#D4A85F]/50 text-[#204C35] text-sm font-medium"
                    >
                      <AlertCircle className="w-4 h-4 text-[#D4A85F]" />
                      {disease}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#E4EFE3] border border-[#A7C4A0]/50">
                <h4 className="text-base font-bold text-[#204C35] mb-2.5">Basic Care Instructions</h4>
                <ul className="space-y-2 text-sm text-[#1E2C23] list-disc pl-4">
                  {activeCrop.careInstructions.map((inst) => (
                    <li key={inst}>{inst}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-start gap-2.5 text-sm text-[#68756B]">
                <Info className="w-4 h-4 text-[#24845B] shrink-0 mt-1" />
                <span>
                  Agricultural data shown here is general educational guidance. Adapt sowing dates and varieties to local
                  agro-climatic recommendations.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
