import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GHANA_REGIONS } from "@/lib/mock-data";

interface LocationSelectorProps {
  onLocationChange: (location: { region: string; town: string; district: string }) => void;
  errors?: {
    region?: string;
    town?: string;
    district?: string;
  };
}

export function LocationSelector({ onLocationChange, errors }: LocationSelectorProps) {
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedTown, setSelectedTown] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");

  const handleRegionChange = (region: string) => {
    setSelectedRegion(region);
    setSelectedTown("");
    setSelectedDistrict("");
    onLocationChange({ region, town: "", district: "" });
  };

  const handleTownChange = (town: string) => {
    setSelectedTown(town);
    setSelectedDistrict("");
    onLocationChange({ region: selectedRegion, town, district: "" });
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    onLocationChange({ region: selectedRegion, town: selectedTown, district });
  };

  const towns = selectedRegion ? Object.keys(GHANA_REGIONS[selectedRegion as keyof typeof GHANA_REGIONS] || {}) : [];
  const districts = selectedRegion && selectedTown 
    ? GHANA_REGIONS[selectedRegion as keyof typeof GHANA_REGIONS]?.[selectedTown] || []
    : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div>
        <Label htmlFor="region">Region</Label>
        <Select onValueChange={handleRegionChange}>
          <SelectTrigger className="focus:ring-ghana-red focus:border-ghana-red">
            <SelectValue placeholder="Select Region" />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(GHANA_REGIONS).map((region) => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors?.region && (
          <p className="mt-1 text-sm text-red-600">{errors.region}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="town">Town</Label>
        <Select onValueChange={handleTownChange} disabled={!selectedRegion}>
          <SelectTrigger className="focus:ring-ghana-red focus:border-ghana-red">
            <SelectValue placeholder="Select Town" />
          </SelectTrigger>
          <SelectContent>
            {towns.map((town) => (
              <SelectItem key={town} value={town}>
                {town}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors?.town && (
          <p className="mt-1 text-sm text-red-600">{errors.town}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="district">District</Label>
        <Select onValueChange={handleDistrictChange} disabled={!selectedTown}>
          <SelectTrigger className="focus:ring-ghana-red focus:border-ghana-red">
            <SelectValue placeholder="Select District" />
          </SelectTrigger>
          <SelectContent>
            {districts.map((district) => (
              <SelectItem key={district} value={district}>
                {district}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors?.district && (
          <p className="mt-1 text-sm text-red-600">{errors.district}</p>
        )}
      </div>
    </div>
  );
}
