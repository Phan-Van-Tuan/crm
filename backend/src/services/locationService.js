import mongoose from 'mongoose'
import MasterLocation from '../models/MasterLocation.js'
import AddressMapping from '../models/AddressMapping.js'

export const getProvinces = async (version = 'V2') => {
  return MasterLocation.find({ type: 'PROVINCE', version }).sort({ name: 1 })
}

export const getDistricts = async (provinceId) => {
  // Return for V1 backwards compatibility if needed
  return MasterLocation.find({ type: 'DISTRICT', parent_id: provinceId }).sort({ name: 1 })
}

export const getWards = async (parentId) => {
  // In V2, parentId is a provinceId. In V1, it's a districtId.
  return MasterLocation.find({ type: 'WARD', parent_id: parentId }).sort({ name: 1 })
}

export const convertOldWardToNewWard = async (oldWardCode) => {
  const mapping = await AddressMapping.findOne({ old_ward_code: oldWardCode }).populate('new_ward_id')
  return mapping ? mapping.new_ward_id : null
}
