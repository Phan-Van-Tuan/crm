/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useCallback } from 'react'
import { Label } from "@/components/ui/label"
import { SearchableSelect } from "@/components/ui/searchable-select"
import apiClient from '@/lib/apiClient'

export default function AddressSelector({ 
  value = {}, 
  onChange, 
  errors = {},
  version = 'V2' 
}) {
  const [provinces, setProvinces] = useState([])
  const [districts, setDistricts] = useState([])
  const [wards, setWards] = useState([])

  const { province_id, district_id, ward_id } = value

  const fetchProvinces = useCallback(async () => {
    try {
      const { data } = await apiClient.get(`/locations/provinces?version=${version}`)
      setProvinces(data.data)
    } catch (err) {
      console.error('Error fetching provinces:', err)
    }
  }, [version])

  const fetchDistricts = useCallback(async (pId) => {
    try {
      const { data } = await apiClient.get(`/locations/districts/${pId}`)
      setDistricts(data.data)
    } catch (err) {
      console.error('Error fetching districts:', err)
    }
  }, [])

  const fetchWards = useCallback(async (dId) => {
    try {
      const { data } = await apiClient.get(`/locations/wards/${dId}`)
      setWards(data.data)
    } catch (err) {
      console.error('Error fetching wards:', err)
    }
  }, [])

  useEffect(() => {
    fetchProvinces()
  }, [fetchProvinces])

  useEffect(() => {
    if (province_id) {
      if (version === 'V1') {
        fetchDistricts(province_id)
      } else {
        // V2: Wards are fetched directly from province
        fetchWards(province_id)
      }
      // Reset district and ward if province changes
    } else {
      setDistricts([])
      setWards([])
    }
  }, [province_id, version, fetchDistricts, fetchWards])

  useEffect(() => {
    if (version === 'V1') {
      if (district_id) {
        fetchWards(district_id)
      } else {
        setWards([])
      }
    }
  }, [district_id, version, fetchWards])

  const handleProvinceChange = (pId) => {
    onChange({ province_id: pId, district_id: '', ward_id: '' })
  }

  const handleDistrictChange = (dId) => {
    onChange({ ...value, district_id: dId, ward_id: '' })
  }

  const handleWardChange = (wId) => {
    onChange({ ...value, ward_id: wId })
  }

  return (
    <div className={`grid grid-cols-1 ${version === 'V1' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
      <div className="space-y-2">
        <Label>Tỉnh/Thành phố</Label>
        <SearchableSelect 
          value={province_id} 
          onValueChange={handleProvinceChange}
          options={provinces.map(p => ({ label: p.name, value: p._id }))}
          placeholder="Chọn Tỉnh/Thành"
          className="bg-background/50 h-10"
        />
        {errors.province_id && <p className="text-destructive text-[10px]">{errors.province_id.message}</p>}
      </div>

      {version === 'V1' && (
        <div className="space-y-2">
          <Label>Quận/Huyện</Label>
          <SearchableSelect 
            value={district_id} 
            onValueChange={handleDistrictChange}
            disabled={!province_id}
            options={districts.map(d => ({ label: d.name, value: d._id }))}
            placeholder="Chọn Quận/Huyện"
            className="bg-background/50 h-10"
          />
          {errors.district_id && <p className="text-destructive text-[10px]">{errors.district_id.message}</p>}
        </div>
      )}

      <div className="space-y-2">
        <Label>Phường/Xã</Label>
        <SearchableSelect 
          value={ward_id} 
          onValueChange={handleWardChange}
          disabled={version === 'V1' ? !district_id : !province_id}
          options={wards.map(w => ({ label: w.name, value: w._id }))}
          placeholder="Chọn Phường/Xã"
          className="bg-background/50 h-10"
        />
        {errors.ward_id && <p className="text-destructive text-[10px]">{errors.ward_id.message}</p>}
      </div>
    </div>
  )
}
